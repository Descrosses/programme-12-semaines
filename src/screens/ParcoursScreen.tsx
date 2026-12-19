/**
 * Mon parcours — tous les cycles, et ce qu'ils ont donné.
 *
 * ── Ce qu'il montre ────────────────────────────────────────────────────────
 *
 * Trois sections : en cours, terminés, prévus. Pour chaque cycle, ce qui est
 * vrai et vérifiable — le programme, sa version, les dates, le nombre de
 * séances faites. Et pour un cycle terminé, le bilan : ce qui a bougé entre
 * le combine initial et le combine final.
 *
 * ── Ce qu'il ne montre pas ─────────────────────────────────────────────────
 *
 * Aucune statistique inventée, aucune projection, aucune comparaison entre
 * deux cycles. Le brief est explicite : pour la première version, un
 * historique FIABLE vaut mieux qu'une statistique impressionnante. Un cycle
 * qui n'a pas de combine final n'a pas de bilan, et l'écran le dit au lieu de
 * remplir le tableau avec ce qu'il a sous la main.
 *
 * ── Le bilan vient des combinés, pas des séances ───────────────────────────
 *
 * C'est la seule source comparable. Les charges d'entraînement varient avec
 * le bloc, la fatigue et le pourcentage du jour : y lire une progression
 * reviendrait à comparer une semaine de deload à une semaine de pic. Les
 * combinés, eux, sont mesurés dans les mêmes conditions, c'est leur raison
 * d'être.
 */

import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { EnTetePlateforme } from '../components/EnTetePlateforme';
import { Icon } from '../components/Icon';
import { Visuel } from '../components/Visuel';
import { HABILLAGE } from '../data/famillesVisuel';
import { programmeParId } from '../data/catalogue';
import { EXERCISES } from '../data/exercises';
import { COMBINE_METRICS } from '../data/testSessions';
import type { CombineRow, CycleRow } from '../db/db';
import {
  activerCycle,
  combinesDuCycle,
  bilanDuCycle as bilanAEffacer,
  recommencerCycle,
  resumesDesCycles,
  supprimerCycleNonCommence,
  type BilanCycle,
  type FinDuDebut,
  type ResumeCycle,
} from '../db/repo';
import { currentWeek, schedule } from '../engine/calendar';
import { moduleDuCycle } from '../programmes/registre';
import { FEMMES_PROGRAMME_ID, avancementFemmes } from '../db/femmesRepo';
import { WEEKS as WEEKS_FEMMES } from '../data/femmes/types';
import { fr } from '../engine/format';
import { aUnBilanDeFin } from '../engine/finDeCycle';
import { TEXTES_FIN_DE_CYCLE } from '../data/finDeCycle';
import { lowerIsBetter } from '../engine/lastPerformance';
import styles from './Screens.module.css';
import local from './Parcours.module.css';
import plateforme from '../styles/plateforme.module.css';

interface Vue extends ResumeCycle {
  total: number;
  combines: CombineRow[];
  semaine: number | null;
  semaines: number;
  /** Cycle arrêté : la semaine où il l'a été (pas celle d'aujourd'hui). */
  semaineArret: number | null;
}

/** « Recommencer à zéro » ouvert sur un cycle : le choix, puis l'effacement. */
type Recommencement =
  | { cycleId: number; etape: 'choix' }
  | { cycleId: number; etape: 'effacer'; bilan: BilanCycle };

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/**
 * L'annonce du nouveau départ survit au RECHARGEMENT de l'écran : prévenir
 * l'appli (`onDataChanged`) remonte Parcours aussitôt (sa clé change), et un
 * état local se perdrait. Gardée en mémoire, lue au montage, valable quelques
 * secondes seulement — une visite suivante ne la remontre pas.
 */
let departAnnonce: { id: number; fin: FinDuDebut; le: number } | null = null;
const ANNONCE_VALABLE_MS = 10_000;

/*
 * Les mesures qui n'ont PAS de bon sens en soi.
 *
 * Le poids de corps est le seul pour l'instant. Monter de 2 kg est une
 * réussite en prise de masse et un recul en sèche : l'application n'a aucun
 * moyen de trancher, et le colorier en vert parce que le nombre augmente
 * serait un jugement que la donnée ne porte pas. Le chiffre et l'écart
 * s'affichent ; la couleur, non.
 */
const SANS_JUGEMENT = new Set(['test-bodyweight']);

function jour(iso: string): string {
  if (iso === '') return '—';
  return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

export function ParcoursScreen({
  onOuvrirProgramme,
  onDataChanged,
  onFinDeCycle,
}: {
  onOuvrirProgramme: () => void;
  onDataChanged: () => void;
  /** Ouvre l'écran « Cycle terminé » d'un cycle (`regles-fin-de-cycle.md` §3). */
  onFinDeCycle?: (cycleId: number) => void;
}) {
  const [vues, setVues] = useState<Vue[] | null>(null);
  const [bilanOuvert, setBilanOuvert] = useState<number | null>(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState<number | null>(null);
  const [erreurSuppression, setErreurSuppression] = useState('');
  /**
   * Quelle des deux rubriques est ouverte, ou aucune.
   *
   * La maquette les montre fermées : l'écran doit tenir sur une hauteur
   * d'iPhone, et les cycles en cours — la raison pour laquelle on l'ouvre —
   * seraient sinon repoussés sous un historique qu'on consulte rarement.
   */
  const [rubrique, setRubrique] = useState<'bilans' | 'termines' | null>(null);
  /** « Recommencer à zéro » (1er décembre, « go nouveau parcours »). */
  const [recommencement, setRecommencement] = useState<Recommencement | null>(null);
  const [recommenceEnCours, setRecommenceEnCours] = useState(false);
  /** Le cycle neuf qui vient de démarrer, et ce qu'est devenu le début. */
  const [nouveauDepart, setNouveauDepart] = useState<{ id: number; fin: FinDuDebut } | null>(() =>
    departAnnonce !== null && Date.now() - departAnnonce.le < ANNONCE_VALABLE_MS
      ? departAnnonce
      : null,
  );
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vivant = true;
    void (async () => {
      const resumes = await resumesDesCycles();
      const completes = await Promise.all(
        resumes.map(async (r) => {
          /*
           * FEMMES n'a pas de calendrier : son total est son nombre de
           * séances, sa semaine celle de la prochaine séance à faire.
           */
          if (r.cycle.programmeId === FEMMES_PROGRAMME_ID && r.cycle.id !== undefined) {
            const av = await avancementFemmes(r.cycle.id);
            return {
              ...r,
              total: av.total,
              semaine: av.semaine,
              semaines: WEEKS_FEMMES.length,
              combines: [],
              semaineArret: r.cycle.statut === 'arrete' ? av.semaine : null,
            };
          }
          return {
            ...r,
            total:
              r.cycle.startDate === ''
                ? 0
                : schedule(r.cycle.startDate, moduleDuCycle(r.cycle), r.cycle.pauses).length,
            /*
             * La semaine où en est ce cycle, et le nombre qu'il en compte.
             * Calculés AVEC son propre programme : quatre semaines pour MASS 4,
             * douze pour POWER 12.
             */
            semaine:
              r.cycle.startDate === ''
                ? null
                : currentWeek(
                    r.cycle.startDate,
                    new Date().toISOString().slice(0, 10),
                    moduleDuCycle(r.cycle),
                    r.cycle.pauses,
                  ),
            semaines: moduleDuCycle(r.cycle).dureeSemaines,
            combines: r.cycle.id === undefined ? [] : await combinesDuCycle(r.cycle.id),
            semaineArret:
              r.cycle.statut === 'arrete' && r.cycle.startDate !== '' && r.cycle.endedAt !== ''
                ? currentWeek(
                    r.cycle.startDate,
                    r.cycle.endedAt,
                    moduleDuCycle(r.cycle),
                    r.cycle.pauses,
                  )
                : null,
          };
        }),
      );
      if (vivant) setVues(completes);
    })();
    return () => {
      vivant = false;
    };
  }, [version]);

  const enCours = (vues ?? []).filter((v) => v.cycle.statut === 'en-cours');
  // L'historique : les cycles terminés, et les débuts ARRÊTÉS (« Recommencer à zéro »).
  const termines = (vues ?? []).filter(
    (v) => v.cycle.statut === 'termine' || v.cycle.statut === 'arrete',
  );
  const avecArretes = termines.some((v) => v.cycle.statut === 'arrete');
  const prevus = (vues ?? []).filter((v) => v.cycle.statut === 'prevu');
  /** Les cycles qui ont de quoi faire un bilan : au moins une mesure relevée. */
  const avecBilan = (vues ?? []).filter((v) => lignesDeBilan(v).length > 0);
  const totalFaites = (vues ?? []).reduce((n, v) => n + v.faites, 0);
  /*
   * « Progression du cycle » est celle du PREMIER cycle en cours, pas une
   * moyenne des cycles : une moyenne entre un cycle à 54 % et un cycle à 0 %
   * ne décrit aucun des deux.
   */
  const actif = enCours[0];
  const pourcentActif =
    actif === undefined || actif.total === 0 ? 0 : Math.round((actif.faites / actif.total) * 100);

  async function ouvrir(cycle: CycleRow) {
    if (cycle.id === undefined) return;
    await activerCycle(cycle.id);
    onDataChanged();
    onOuvrirProgramme();
  }

  /** « Effacer ce début » : la seconde confirmation chiffre ce qui part. */
  async function versEffacer(cycleId: number) {
    setRecommencement({ cycleId, etape: 'effacer', bilan: await bilanAEffacer(cycleId) });
  }

  async function recommencer(cycle: CycleRow, fin: FinDuDebut) {
    if (cycle.id === undefined || recommenceEnCours) return;
    setRecommenceEnCours(true);
    try {
      const neuf = await recommencerCycle(
        cycle.id,
        fin,
        programmeParId(cycle.programmeId)?.version,
      );
      setRecommencement(null);
      if (neuf?.id !== undefined) {
        departAnnonce = { id: neuf.id, fin, le: Date.now() };
        setNouveauDepart({ id: neuf.id, fin });
      }
      setVersion((n) => n + 1);
      onDataChanged();
    } finally {
      setRecommenceEnCours(false);
    }
  }

  async function supprimer(cycle: CycleRow) {
    if (cycle.id === undefined || suppressionEnCours !== null) return;
    const nom = programmeParId(cycle.programmeId)?.nom ?? cycle.programmeId;
    if (
      !window.confirm(
        `Supprimer « ${nom} » ?\\n\\nCette action est définitive. La suppression est refusée si des données sont enregistrées.`,
      )
    )
      return;
    setSuppressionEnCours(cycle.id);
    setErreurSuppression('');
    try {
      const supprime = await supprimerCycleNonCommence(cycle.id);
      if (!supprime) {
        setErreurSuppression(
          'Suppression refusée : ce programme contient des données ou ne peut pas être retiré sans perdre le cycle actif.',
        );
        return;
      }
      setVues((prev) => prev?.filter((v) => v.cycle.id !== cycle.id) ?? null);
      onDataChanged();
    } catch {
      setErreurSuppression('Impossible de supprimer ce programme. Réessaie plus tard.');
    } finally {
      setSuppressionEnCours(null);
    }
  }

  return (
    <div className={`${styles.screen} ${plateforme.fumee}`}>
      <EnTetePlateforme />

      <div className={local.titreEcran}>
        <h1 className={local.grandTitre}>
          <span className={local.barreTitre} aria-hidden="true" />
          Mon parcours
        </h1>
        <p className={local.sousTitreEcran}>Mes cycles, mes bilans, ma progression</p>
      </div>

      {vues === null && <p className={styles.hint}>Lecture de tes cycles…</p>}

      {vues !== null && vues.length === 0 && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Rien à montrer pour l’instant</h2>
          <p className={styles.cardSub}>
            Ton parcours se remplit tout seul : chaque programme commencé y laisse sa trace, et
            aucun n’en disparaît jamais.
          </p>
        </section>
      )}

      {vues !== null && vues.length > 0 && (
        <>
          {/* ------------------------------------------ cycles en cours -- */}
          <div className={local.enteteSection}>
            <h2 className={local.titreSection}>
              <span className={local.barreTitre} aria-hidden="true" />
              Cycles en cours
            </h2>
            <span className={local.compte}>
              {enCours.length} cycle{enCours.length > 1 ? 's' : ''}
            </span>
          </div>

          {enCours.length === 0 && <p className={styles.hint}>Aucun programme en cours.</p>}

          {enCours.map((v) => {
            const programme = programmeParId(v.cycle.programmeId);
            const habillage = programme === null ? null : HABILLAGE[programme.familleId];
            const pourcent = v.total === 0 ? 0 : Math.round((v.faites / v.total) * 100);
            return (
              <Fragment key={v.cycle.id}>
                <div className={local.cycleAvecAction}>
                  <button
                    type="button"
                    className={local.carteCycle}
                    style={{ '--teinte': habillage?.teinte ?? 'var(--accent)' } as CSSProperties}
                    onClick={() => void ouvrir(v.cycle)}
                  >
                    {habillage?.photo !== undefined && (
                      <span className={local.cyclePhoto} aria-hidden="true">
                        <Visuel nom={habillage.photo} sizes="100vw" />
                      </span>
                    )}
                    <span className={local.cycleVoile} aria-hidden="true" />
                    <span className={local.cycleCorps}>
                      <span className={local.cycleNom}>
                        {programme?.nom ?? v.cycle.programmeId}
                      </span>
                      <span className={local.cycleSemaine}>
                        Semaine <b>{v.semaine ?? 0}</b> / {v.semaines}
                      </span>
                      <span className={local.jauge} aria-hidden="true">
                        <i style={{ width: `${pourcent}%` }} />
                      </span>
                      <span className={local.cycleChiffres}>
                        {v.total === 0
                          ? 'Date de début à poser.'
                          : `${v.faites} séance${v.faites > 1 ? 's' : ''} sur ${v.total} · ${pourcent} %`}
                      </span>
                    </span>
                    <span className={local.cycleChevron} aria-hidden="true">
                      <Icon name="arrow-right" size="18px" />
                    </span>
                  </button>
                  {v.vierge && v.cycle.id !== undefined && (
                    <button
                      type="button"
                      className={local.supprimerDansCarte}
                      aria-label={`Supprimer le programme ${programme?.nom ?? v.cycle.programmeId}`}
                      disabled={suppressionEnCours !== null}
                      onClick={() => void supprimer(v.cycle)}
                    >
                      {suppressionEnCours === v.cycle.id ? 'Suppression…' : 'Supprimer'}
                    </button>
                  )}
                  {/*
                  « RECOMMENCER À ZÉRO » (Guillaume, 1er décembre, maquettes
                  validées, « go nouveau parcours ») : un cycle qui porte déjà
                  quelque chose. Un cycle vierge a « Supprimer », c'est assez.
                */}
                  {!v.vierge &&
                    v.cycle.id !== undefined &&
                    recommencement?.cycleId !== v.cycle.id && (
                      <button
                        type="button"
                        className={local.recommencer}
                        data-recommencer
                        onClick={() => setRecommencement({ cycleId: v.cycle.id!, etape: 'choix' })}
                      >
                        <Icon name="repeat" size="18px" />
                        Recommencer à zéro
                      </button>
                    )}
                  {recommencement !== null && recommencement.cycleId === v.cycle.id && (
                    <PanneauRecommencer
                      vue={v}
                      nom={programme?.nom ?? v.cycle.programmeId}
                      recommencement={recommencement}
                      occupe={recommenceEnCours}
                      onGarder={() => void recommencer(v.cycle, 'garder')}
                      onVersEffacer={() => void versEffacer(v.cycle.id!)}
                      onEffacer={() => void recommencer(v.cycle, 'effacer')}
                      onAnnuler={() => setRecommencement(null)}
                    />
                  )}
                </div>
                {nouveauDepart !== null && nouveauDepart.id === v.cycle.id && (
                  <p
                    className={`${local.nouveauDepart} ${local.horsCarte}`}
                    role="status"
                    data-nouveau-depart
                  >
                    ✓ Nouveau départ :{' '}
                    {v.cycle.programmeId === FEMMES_PROGRAMME_ID
                      ? 'ton niveau t’est redemandé à l’ouverture du programme.'
                      : 'pose ta date de début dans Réglages.'}
                    {nouveauDepart.fin === 'garder' &&
                      ' Ton début est gardé dans « Mes cycles terminés et arrêtés ».'}
                  </p>
                )}
              </Fragment>
            );
          })}

          {/* ------------------------------------------ les deux accès --- */}
          <button
            type="button"
            className={local.rubrique}
            onClick={() => setRubrique(rubrique === 'bilans' ? null : 'bilans')}
            aria-expanded={rubrique === 'bilans'}
          >
            <span className={local.rubriqueIcone} aria-hidden="true">
              <Icon name="chart" size="20px" />
            </span>
            <span className={local.rubriqueTexte}>
              <b>Mes bilans</b>
              <span>Mes résultats et mes évolutions</span>
            </span>
            <span className={local.rubriqueChevron} aria-hidden="true">
              <Icon name={rubrique === 'bilans' ? 'chevron-up' : 'arrow-right'} size="17px" />
            </span>
          </button>

          {rubrique === 'bilans' && (
            <div className={local.rubriqueCorps}>
              {avecBilan.length === 0 && (
                <p className={styles.hint}>
                  Aucun bilan pour l’instant : il se construit à partir des combinés, et aucun cycle
                  n’en a deux de renseignés.
                </p>
              )}
              {avecBilan.map((v) => bilanDuCycle(v, bilanOuvert, setBilanOuvert))}
            </div>
          )}

          <button
            type="button"
            className={local.rubrique}
            onClick={() => setRubrique(rubrique === 'termines' ? null : 'termines')}
            aria-expanded={rubrique === 'termines'}
          >
            <span className={local.rubriqueIcone} aria-hidden="true">
              <Icon name="calendar" size="20px" />
            </span>
            <span className={local.rubriqueTexte}>
              <b>{avecArretes ? 'Mes cycles terminés et arrêtés' : 'Mes cycles terminés'}</b>
              <span>Historique de mes programmes</span>
            </span>
            <span className={local.rubriqueChevron} aria-hidden="true">
              <Icon name={rubrique === 'termines' ? 'chevron-up' : 'arrow-right'} size="17px" />
            </span>
          </button>

          {rubrique === 'termines' && (
            <div className={local.rubriqueCorps}>
              {termines.length === 0 && (
                <p className={styles.hint}>Aucun programme terminé pour l’instant.</p>
              )}
              {termines.map((v) => {
                const programme = programmeParId(v.cycle.programmeId);
                const pourcent = v.total === 0 ? 0 : Math.round((v.faites / v.total) * 100);
                return (
                  <article key={v.cycle.id} className={styles.card}>
                    <div className={local.entete}>
                      <h3 className={local.nom}>
                        {programme?.nom ?? v.cycle.programmeId}
                        {v.cycle.statut === 'arrete' && (
                          <span className={local.pastilleArrete} data-arrete>
                            Arrêté
                          </span>
                        )}
                      </h3>
                      <span className={local.version}>révision {v.cycle.programmeVersion}</span>
                    </div>
                    <p className={styles.cardSub}>
                      {jour(v.cycle.startDate)}
                      {v.cycle.endedAt !== '' && ` → ${jour(v.cycle.endedAt)}`}
                      {v.cycle.statut === 'arrete' &&
                        v.semaineArret !== null &&
                        ` · arrêté en semaine ${v.semaineArret}`}{' '}
                      · {v.faites} séance
                      {v.faites > 1 ? 's' : ''} sur {v.total} · {pourcent} %
                    </p>
                    {/* « Cycle terminé » (`regles-fin-de-cycle.md` §3) : jamais
                        sous un cycle arrêté ; LADIES comprise depuis le lot 2. */}
                    {aUnBilanDeFin(v.cycle) && v.cycle.id !== undefined && onFinDeCycle && (
                      <button
                        type="button"
                        className={local.ouvrir}
                        data-voir-bilan
                        onClick={() => onFinDeCycle(v.cycle.id!)}
                      >
                        {TEXTES_FIN_DE_CYCLE.voirMonBilan}
                      </button>
                    )}
                  </article>
                );
              })}
              {erreurSuppression && (
                <p role="alert" className={styles.hint}>
                  {erreurSuppression}
                </p>
              )}
              {prevus.length > 0 && (
                <>
                  <h3 className={styles.sectionTitle}>Prévus</h3>
                  {prevus.map((v) => (
                    <article key={v.cycle.id} className={styles.card}>
                      <div className={local.entete}>
                        <h3 className={local.nom}>
                          {programmeParId(v.cycle.programmeId)?.nom ?? v.cycle.programmeId}
                        </h3>
                      </div>
                      <p className={styles.cardSub}>Départ prévu le {jour(v.cycle.startDate)}</p>
                      <button
                        type="button"
                        className={local.ouvrir}
                        onClick={() => void ouvrir(v.cycle)}
                      >
                        Ouvrir ce cycle
                      </button>
                      {v.vierge && (
                        <button
                          type="button"
                          className={local.supprimerCycle}
                          disabled={suppressionEnCours !== null}
                          onClick={() => void supprimer(v.cycle)}
                        >
                          {suppressionEnCours === v.cycle.id
                            ? 'Suppression…'
                            : 'Supprimer ce programme'}
                        </button>
                      )}
                    </article>
                  ))}
                </>
              )}
            </div>
          )}

          {/* ---------------------------------------------- progression -- */}
          <div className={local.enteteSection}>
            <h2 className={local.titreSection}>
              <span className={local.barreTitre} aria-hidden="true" />
              Ma progression
            </h2>
          </div>

          {/*
            Trois chiffres, tous lus dans les données réelles. Aucun n'est une
            projection : « progression du cycle » est le pourcentage du cycle
            actif, pas une estimation de forme.
          */}
          <div className={local.tuiles}>
            <div className={local.tuile}>
              <span className={local.tuileIcone} aria-hidden="true">
                <Icon name="check" size="22px" />
              </span>
              <span className={local.tuileValeur}>{totalFaites}</span>
              <span className={local.tuileLibelle}>
                Séances
                <br />
                réalisées
              </span>
            </div>
            <div className={local.tuile}>
              <span className={local.tuileIcone} aria-hidden="true">
                <Icon name="chart" size="22px" />
              </span>
              <span className={local.tuileValeur}>{pourcentActif} %</span>
              <span className={local.tuileLibelle}>
                Progression
                <br />
                du cycle
              </span>
            </div>
            <div className={local.tuile}>
              <span className={local.tuileIcone} aria-hidden="true">
                <Icon name="repeat" size="22px" />
              </span>
              <span className={local.tuileValeur}>{enCours.length}</span>
              <span className={local.tuileLibelle}>
                Cycles
                <br />
                en cours
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Les mesures comparables d'un cycle : celles qui ont au moins un relevé. */
function lignesDeBilan(v: Vue): Array<{ id: string; i?: number | null; f?: number | null }> {
  const initial = v.combines.find((c) => c.phase === 'initial')?.metrics ?? {};
  const final = v.combines.find((c) => c.phase === 'final')?.metrics ?? {};
  return COMBINE_METRICS.map((id) => ({ id, i: initial[id], f: final[id] })).filter(
    (l) => typeof l.i === 'number' || typeof l.f === 'number',
  );
}

/**
 * Le bilan d'un cycle : le tableau initial / final / écart.
 *
 * Sorti du composant parce qu'il est désormais rendu depuis la rubrique
 * « Mes bilans » et non plus au fil des sections. La logique n'a pas changé —
 * mêmes mesures, même règle de couleur, même traitement du poids de corps.
 */
function bilanDuCycle(v: Vue, ouvertId: number | null, setOuvert: (id: number | null) => void) {
  const programme = programmeParId(v.cycle.programmeId);
  const ouvert = ouvertId === v.cycle.id;
  const lignes = lignesDeBilan(v);

  return (
    <article key={v.cycle.id} className={styles.card}>
      <div className={local.entete}>
        <h3 className={local.nom}>{programme?.nom ?? v.cycle.programmeId}</h3>
        <span className={local.version}>révision {v.cycle.programmeVersion}</span>
      </div>
      <p className={styles.cardSub}>
        {jour(v.cycle.startDate)}
        {v.cycle.endedAt !== '' && ` → ${jour(v.cycle.endedAt)}`}
      </p>

      <button
        type="button"
        className={local.secondaire}
        onClick={() => setOuvert(ouvert ? null : (v.cycle.id ?? null))}
        aria-expanded={ouvert}
      >
        {ouvert ? 'Masquer le bilan' : 'Voir le bilan'}
      </button>

      {ouvert && (
        <table className={local.bilan}>
          <thead>
            <tr>
              <th scope="col">Mouvement</th>
              <th scope="col">Initial</th>
              <th scope="col">Final</th>
              <th scope="col">Écart</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map(({ id, i, f }) => {
              const chiffre = typeof i === 'number' && typeof f === 'number';
              const mieux =
                chiffre && !SANS_JUGEMENT.has(id) ? (lowerIsBetter(id) ? f! < i! : f! > i!) : null;
              /*
               * L'écart garde le SIGNE du nombre, pas celui du jugement : un
               * sprint qui passe de 1,86 à 1,80 s'écrit −3 %, et c'est la
               * couleur qui dit que c'est une progression.
               */
              const ecart = chiffre && i !== 0 ? Math.round(((f! - i!) / i!) * 1000) / 10 : null;
              return (
                <tr key={id}>
                  <td>{EXERCISES[id]?.name ?? id}</td>
                  <td>{typeof i === 'number' ? fr(i) : '—'}</td>
                  <td>{typeof f === 'number' ? fr(f) : '—'}</td>
                  <td className={mieux === null ? '' : mieux ? local.mieux : local.moins}>
                    {ecart === null ? '—' : `${ecart > 0 ? '+' : ''}${fr(ecart)} %`}
                    {mieux !== null && (
                      <span className="visually-hidden">
                        {mieux ? ' — progression' : ' — recul'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </article>
  );
}

/**
 * « Recommencer à zéro » — le panneau sous le cycle en cours (maquettes du
 * 1er décembre). D'abord le choix : garder le début dans le parcours, ou
 * l'effacer ; « Effacer » passe par une SECONDE confirmation qui chiffre ce
 * qui part. Rien n'est fait avant le dernier bouton.
 */
function PanneauRecommencer({
  vue,
  nom,
  recommencement,
  occupe,
  onGarder,
  onVersEffacer,
  onEffacer,
  onAnnuler,
}: {
  vue: Vue;
  nom: string;
  recommencement: Recommencement;
  occupe: boolean;
  onGarder: () => void;
  onVersEffacer: () => void;
  onEffacer: () => void;
  onAnnuler: () => void;
}) {
  const femmes = vue.cycle.programmeId === FEMMES_PROGRAMME_ID;
  if (recommencement.etape === 'effacer') {
    const { bilan } = recommencement;
    return (
      <section
        className={`${local.panneauRecommencer} ${local.panneauEffacer}`}
        role="alertdialog"
        aria-label="Effacer ce début"
        data-recommencer-etape="effacer"
      >
        <h3 className={local.panneauTitre}>Effacer ce début ?</h3>
        <p className={local.panneauTexte}>Voici ce qui sera supprimé, définitivement :</p>
        <ul className={local.bilanEffacer}>
          <li>
            Séances faites <b className="tnum">{bilan.seances}</b>
          </li>
          <li>
            Séries enregistrées <b className="tnum">{bilan.series}</b>
          </li>
          {bilan.medias > 0 && (
            <li>
              Photos et vidéos <b className="tnum">{bilan.medias}</b>
            </li>
          )}
        </ul>
        <p className={local.panneauNote}>
          Cette action ne peut pas être annulée. Tes 1RM, ta nutrition et ta pesée sont gardés.
        </p>
        <button type="button" className={local.boutonEffacer} disabled={occupe} onClick={onEffacer}>
          {occupe ? 'Effacement…' : 'Effacer et recommencer'}
        </button>
        <button type="button" className={local.annuler} onClick={onAnnuler}>
          Annuler
        </button>
      </section>
    );
  }
  const semaine = vue.semaine ?? 0;
  return (
    <section
      className={local.panneauRecommencer}
      role="dialog"
      aria-label={`Recommencer ${nom}`}
      data-recommencer-etape="choix"
    >
      <h3 className={local.panneauTitre}>Recommencer {nom} ?</h3>
      <p className={local.panneauTexte}>
        {vue.faites > 0 ? (
          <>
            Tu as fait <b>{pluriel(vue.faites, 'séance')}</b>. Que fait-on de ce début ?
          </>
        ) : (
          'Aucune séance terminée, mais ce cycle porte déjà des saisies. Que fait-on de ce début ?'
        )}
      </p>
      <button type="button" className={local.choix} disabled={occupe} onClick={onGarder}>
        <b>Garder ce début dans mon parcours</b>
        <span>
          Il reste visible, « arrêté{femmes || semaine === 0 ? '' : ` en semaine ${semaine}`} »,
          avec ses séances et ses séries. Il n’ouvre aucune étape suivante.
        </span>
      </button>
      <button
        type="button"
        className={`${local.choix} ${local.choixEffacer}`}
        disabled={occupe}
        onClick={onVersEffacer}
      >
        <b>Effacer ce début</b>
        <span>
          Ses séances, ses séries et ses photos sont supprimées. Une seconde confirmation te dira
          exactement quoi.
        </span>
      </button>
      <p className={local.panneauNote}>
        Dans les deux cas, un {nom} neuf démarre :{' '}
        {femmes
          ? 'ton niveau t’est redemandé, et tu reprends à la première séance.'
          : 'tu choisis sa date de début dans Réglages.'}{' '}
        Tes 1RM, ta nutrition et ta pesée ne bougent pas.
      </p>
      <button type="button" className={local.annuler} onClick={onAnnuler}>
        Annuler
      </button>
    </section>
  );
}
