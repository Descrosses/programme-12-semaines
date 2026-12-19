/**
 * L'accueil Dcross-fit — le premier écran de la plateforme.
 *
 * ── Ce qu'il répond ────────────────────────────────────────────────────────
 *
 * Trois questions, dans cet ordre : où j'en suis, qu'est-ce que je fais
 * maintenant, et qu'est-ce qui existe d'autre. Le reste est à un appui.
 *
 * ── Pourquoi il a été refait ───────────────────────────────────────────────
 *
 * Il portait le thème de POWER 12 : bleu nuit, et une photo de stade en tête
 * d'écran. Tant que l'application ÉTAIT POWER 12, c'était cohérent. Avec trois
 * familles au catalogue, l'accueil annonçait l'une d'elles au lieu d'annoncer
 * la plateforme — et habiller le hall d'entrée aux couleurs d'un seul des
 * programmes qu'il héberge revient à en désigner un favori.
 *
 * La structure suit la maquette de Guillaume : logo, bienvenue, programme en
 * cours, prochaine séance, familles, parcours. Les chiffres, eux, viennent du
 * système existant — cycle actif, calendrier du programme, séances faites.
 * Aucun n'est décoratif.
 */

import { fichesBibliotheque } from '../engine/bibliothequeMouvements';
import { useEffect, useState, type CSSProperties } from 'react';
import { EnTetePlateforme } from '../components/EnTetePlateforme';
import { FamilleRetournee, type Rectangle } from '../components/FamilleRetournee';
import { Icon } from '../components/Icon';
import { Visuel } from '../components/Visuel';
import {
  FAMILLES,
  programmeParId,
  type Famille,
  type FamilleId,
  type ProgrammeDefinition,
} from '../data/catalogue';
import { HABILLAGE } from '../data/famillesVisuel';
import type { DayIndex, WeekIndex } from '../data/types';
import { prochaineSeance, schedule } from '../engine/calendar';
import { moduleDuCycle } from '../programmes/registre';
import { FEMMES_PROGRAMME_ID, avancementFemmes } from '../db/femmesRepo';
import { getSession as getSessionFemmes } from '../engine/femmes/getSession';
import { EMPTY_CONTEXT as EMPTY_FEMMES } from '../engine/femmes/types';
import { phaseOf } from '../data/femmes/phases';
import { DAY_OFFSET, WEEKS as WEEKS_FEMMES } from '../data/femmes/types';
import {
  allSessions,
  cycleActif,
  getSettingsRow,
  tousLesCycles,
  uneSeanceEstTerminee,
} from '../db/repo';
import { BienDemarrer } from '../components/BienDemarrer';
import { CloreCycle } from '../components/CloreCycle';
import { TEXTES_FIN_DE_CYCLE } from '../data/finDeCycle';
import { arreterCycle, cloreCycle, cyclesAuBout, type CycleAuBout } from '../db/finDeCycle';
import { aUnBilanDeFin, dureeBouclee } from '../engine/finDeCycle';
import type { IdEtape } from '../data/bienDemarrer';
import { cibleSaisie } from '../data/ciblesNutrition';
import { downloadExport } from '../db/export';
import {
  montrerBienDemarrer,
  sauvegardeFaite,
  type FaitsBienDemarrer,
} from '../engine/bienDemarrer';
import { bienDemarrerTermine, noterBienDemarrerTermine } from '../state/bienDemarrer';
import { lireEtatCloud } from '../state/cloudEtat';
import { lireDernierExport } from '../state/dernierExport';
import type { CycleRow } from '../db/db';
import { EMPTY_CONTEXT } from '../engine/types';
import styles from './Accueil.module.css';

interface Etat {
  cycle: CycleRow | null;
  programme: ProgrammeDefinition | null;
  faites: number;
  total: number;
  semaine: WeekIndex | null;
  semaines: number;
  prochaine: { week: WeekIndex; day: DayIndex; titre: string; date: string; duree: string } | null;
  /**
   * Y a-t-il un calendrier ? Sans date de début, non — et `prochaine` vaut
   * `null` faute de pouvoir dater quoi que ce soit. Avec un calendrier,
   * `prochaine` à `null` veut dire tout autre chose : il ne reste plus rien
   * à faire. Les deux méritent un message différent.
   */
  calendrier: boolean;
}

const VIDE: Etat = {
  cycle: null,
  programme: null,
  faites: 0,
  total: 0,
  semaine: null,
  semaines: 0,
  prochaine: null,
  calendrier: false,
};

export function AccueilScreen({
  onReprendre,
  onCatalogue,
  onFamille,
  onProgramme,
  onFinDeCycle,
  onOuvrirCycle,
  onDonneesChangees,
  onParcours,
  onBibliotheque,
  onQuestionnaire,
  onReglages,
}: {
  onReprendre: () => void;
  onCatalogue: () => void;
  /**
   * Une tuile de famille : elle ouvre le catalogue SUR cette famille, ses
   * cycles déjà dépliés. Avant, elle ouvrait les quatre bannières qu'on
   * venait de voir, et il fallait toucher une seconde fois la même famille.
   */
  onFamille: (famille: FamilleId) => void;
  /**
   * Accès direct (19 décembre) : un bouton de la carte retournée ouvre CE
   * programme — le geste du catalogue (`commencerProgramme`, `App.tsx`).
   */
  onProgramme: (programmeId: string) => void;
  /** Ouvre l'écran « Cycle terminé » d'un cycle (`regles-fin-de-cycle.md` §3). */
  onFinDeCycle?: (cycleId: number) => void;
  /** Ouvre le programme d'UN cycle (il devient le programme affiché). */
  onOuvrirCycle?: (cycleId: number) => void;
  /** Un cycle vient d'être arrêté : l'écran se relit. */
  onDonneesChangees?: () => void;
  onParcours: () => void;
  /** « Bibliothèque des mouvements » (`regles-bibliotheque-mouvements.md`). */
  onBibliotheque: () => void;
  /** Carte « Bien démarrer » : le questionnaire nutrition, et Réglages. */
  onQuestionnaire: () => void;
  onReglages: () => void;
}) {
  const [etat, setEtat] = useState<Etat>(VIDE);
  const [pret, setPret] = useState(false);
  /* Carte « Bien démarrer » (§7) : `null` tant que les faits ne sont pas lus. */
  const [faits, setFaits] = useState<FaitsBienDemarrer | null>(null);
  const [messageDemarrer, setMessageDemarrer] = useState<string | undefined>(undefined);
  /* La famille dont la carte est retournée, et la tuile d'où elle part. */
  const [retournee, setRetournee] = useState<{ famille: Famille; depart: Rectangle } | null>(null);
  /* Tous les cycles : la carte retournée dit lequel se reprend. */
  const [cycles, setCycles] = useState<CycleRow[]>([]);
  /*
   * Les cycles encore « en cours » arrivés au bout (`regles-fin-de-cycle.md`
   * §2), programme affiché ou non : chacun propose de se clore, ou dit ce
   * qui lui manque pour terminer.
   */
  const [auBout, setAuBout] = useState<CycleAuBout[]>([]);

  useEffect(() => {
    let vivant = true;
    void (async () => {
      const [cycle, reglages, seances, tous] = await Promise.all([
        cycleActif(),
        getSettingsRow(),
        allSessions(),
        tousLesCycles(),
      ]);
      if (!vivant) return;
      setCycles(tous);
      const finis = await cyclesAuBout().catch(() => []);
      if (!vivant) return;
      setAuBout(finis);

      // Carte « Bien démarrer » : inutile de lire quoi que ce soit une fois
      // terminée, ou sans programme.
      if (cycle !== null && !bienDemarrerTermine()) {
        const seance = await uneSeanceEstTerminee();
        if (!vivant) return;
        const lus: FaitsBienDemarrer = {
          seance,
          cible:
            cibleSaisie(reglages.ciblesNutrition?.train) !== null ||
            cibleSaisie(reglages.ciblesNutrition?.rest) !== null,
          sauvegarde: sauvegardeFaite({
            dernierExport: lireDernierExport(),
            derniereReussiteEnLigne: lireEtatCloud().derniereReussite,
          }),
        };
        // Les trois sont faites : elle s'efface, et ne reviendra pas.
        if (lus.seance && lus.cible && lus.sauvegarde) noterBienDemarrerTermine();
        setFaits(lus);
      }

      const programme = cycle === null ? null : programmeParId(cycle.programmeId);

      /*
       * FEMMES n'a pas de calendrier : sa prochaine séance est la première
       * non faite, et elle se fait quand on veut — donc « aujourd'hui ».
       */
      if (cycle?.programmeId === FEMMES_PROGRAMME_ID && cycle.id !== undefined) {
        const av = await avancementFemmes(cycle.id);
        if (!vivant) return;
        const p = av.prochaine;
        setEtat({
          cycle,
          programme,
          faites: av.faites,
          total: av.total,
          semaine: av.termine ? null : (av.semaine as WeekIndex),
          semaines: WEEKS_FEMMES.length,
          prochaine:
            p === null
              ? null
              : {
                  week: p.semaine as WeekIndex,
                  // Lundi, mercredi, vendredi, samedi : les jours du programme.
                  day: DAY_OFFSET[p.jour] as DayIndex,
                  titre: getSessionFemmes(p.semaine, p.jour, 'maison', EMPTY_FEMMES).title,
                  date: new Date().toISOString().slice(0, 10),
                  duree: phaseOf(p.semaine).durationLabel,
                },
          calendrier: true,
        });
        setPret(true);
        return;
      }
      // Le calendrier d'un cycle est celui de SON programme : quatre semaines
      // pour MASS 4, treize pour POWER 12.
      const module = moduleDuCycle(cycle);
      const debut = cycle?.startDate ?? reglages.startDate;
      const planifiees = debut === '' ? [] : schedule(debut, module, cycle?.pauses);
      const faites = seances.filter((s) => s.status === 'done').length;

      /*
       * La prochaine séance À FAIRE, et pas la prochaine case du calendrier.
       *
       * Avant, on prenait la séance du jour sans regarder si elle était déjà
       * terminée : finir sa séance du vendredi le jeudi soir faisait proposer,
       * le vendredi, d'ouvrir celle qu'on venait de faire. `prochaineSeance`
       * saute ce qui est fait. On ne l'invente pas non plus : sans date de
       * début, il n'y a pas de calendrier, donc pas de prochaine séance.
       */
      let prochaine: Etat['prochaine'] = null;
      if (debut !== '') {
        const aujourdhui = new Date().toISOString().slice(0, 10);
        // Une séance marquée « non faite » est passée, comme une faite :
        // la prochaine séance est celle d'après.
        const faitesParCase = new Set(
          seances
            .filter((x) => x.status === 'done' || x.status === 'skipped')
            .map((x) => `${x.week}-${x.day}`),
        );
        const cible = prochaineSeance(planifiees, aujourdhui, (c) =>
          faitesParCase.has(`${String(c.week)}-${String(c.day)}`),
        );
        if (cible) {
          const resolue = module.getSession(cible.week, cible.day, EMPTY_CONTEXT);
          prochaine = {
            week: cible.week,
            day: cible.day,
            titre: resolue?.title ?? 'Séance',
            date: cible.date,
            duree: resolue?.durationLabel ?? '',
          };
        }
      }

      setEtat({
        cycle,
        programme,
        faites,
        total: planifiees.length,
        semaine: prochaine?.week ?? null,
        semaines: module.dureeSemaines,
        prochaine,
        calendrier: debut !== '',
      });
      setPret(true);
    })();
    return () => {
      vivant = false;
    };
  }, []);

  /*
   * Toucher une étape de « Bien démarrer ». LADIES n'a pas d'écran
   * Sauvegarde : l'export s'y lance directement (§7).
   */
  const etapeDemarrer = (id: IdEtape) => {
    if (id === 'seance') onReprendre();
    else if (id === 'cible') onQuestionnaire();
    else if (etat.cycle?.programmeId !== FEMMES_PROGRAMME_ID) onReglages();
    else {
      void downloadExport().then(
        () => {
          setFaits((f) => {
            if (f === null) return f;
            const suivants = { ...f, sauvegarde: true };
            if (suivants.seance && suivants.cible) noterBienDemarrerTermine();
            return suivants;
          });
          setMessageDemarrer('Sauvegarde faite. Range le fichier hors du téléphone (mail, cloud).');
        },
        () => setMessageDemarrer('L’export n’a pas pu se faire. Réessaie.'),
      );
    }
  };
  const carteDemarrer =
    faits !== null &&
    (messageDemarrer !== undefined ||
      montrerBienDemarrer({ programmeDemarre: etat.cycle !== null, dejaTerminee: false, faits }));

  const pourcent = etat.total === 0 ? 0 : Math.round((etat.faites / etat.total) * 100);
  const photoDuCycle =
    etat.programme === null ? undefined : HABILLAGE[etat.programme.familleId].photo;
  /* Le programme affiché est TERMINÉ : sa carte mène à son bilan (§3). */
  const termine = etat.cycle !== null && aUnBilanDeFin(etat.cycle);
  const idTermine = termine ? etat.cycle?.id : undefined;
  /* Le programme affiché est ARRÊTÉ : ni jauge, ni prochaine séance (§2). */
  const arrete = etat.cycle?.statut === 'arrete';
  const fini = termine || arrete;

  return (
    <div className={styles.ecran}>
      {/* ------------------------------------------------- en-tête ------- */}
      <EnTetePlateforme prioritaire />

      <div className={styles.corps}>
        <div className={styles.bienvenue}>
          <p className={styles.bonjour}>
            <span className={styles.bonjourLigne}>
              {/*
                Pas de prénom : l'appli n'en connaît aucun (pas de compte, rien
                de demandé à l'accueil). « Bonjour Guillaume » s'affichait à
                tout le monde (Guillaume, 23 novembre).
              */}
              Bonjour <span aria-hidden="true">👋</span>
            </span>
            <span className={styles.sousBienvenue}>Ton espace d’entraînement personnalisé.</span>
          </p>
          {/*
          L'emplacement du profil, tel qu'il figure dans la maquette.
          Ce n'est PAS un bouton : il n'y a pas de comptes utilisateurs dans
          cette application, et le brief interdit d'en inventer. Un rond
          cliquable qui n'ouvre rien serait un piège ; celui-ci garde la place
          du jour où la fonctionnalité existera.
        */}
          <span className={styles.profil} aria-hidden="true">
            <Icon name="profil" size="20px" />
          </span>
        </div>

        {!pret && <p className={styles.attente}>Lecture de tes données…</p>}

        {/* --------------------------------------- programme en cours ------ */}
        {pret && etat.cycle !== null && (
          <button
            type="button"
            className={styles.enCours}
            data-carte-cycle={termine ? 'termine' : 'en-cours'}
            onClick={() =>
              idTermine !== undefined && onFinDeCycle ? onFinDeCycle(idTermine) : onReprendre()
            }
          >
            {photoDuCycle !== undefined && (
              <span className={styles.enCoursPhoto} aria-hidden="true">
                <Visuel nom={photoDuCycle} sizes="420px" prioritaire />
              </span>
            )}
            <span className={styles.enCoursVoile} aria-hidden="true" />
            <span className={styles.enCoursCorps}>
              {termine ? (
                <span className={`${styles.badge} ${styles.badgeTermine}`}>
                  <Icon name="check" size="12px" />
                  {TEXTES_FIN_DE_CYCLE.termine}
                </span>
              ) : arrete ? (
                <span className={styles.badge} data-badge-arrete>
                  {TEXTES_FIN_DE_CYCLE.arrete}
                </span>
              ) : (
                <span className={styles.badge}>En cours</span>
              )}
              <span className={styles.enCoursNom}>
                {etat.programme?.nom ?? etat.cycle.programmeId}
              </span>
              {termine && (
                <>
                  {/* Deux lignes : sur une seule, le nombre de séances
                      débordait du voile et se perdait sur la photo. */}
                  <span className={styles.enCoursChiffres}>
                    {dureeBouclee(etat.semaines).replace(/\.$/, '')}
                  </span>
                  {etat.total > 0 && (
                    <span className={styles.enCoursChiffres}>
                      {etat.faites} séance{etat.faites > 1 ? 's' : ''} sur {etat.total}
                    </span>
                  )}
                  <span className={styles.voirBilan}>{TEXTES_FIN_DE_CYCLE.voirMonBilan}</span>
                </>
              )}
              {!fini && etat.semaine !== null && (
                <span className={styles.enCoursSemaine}>
                  Semaine <b>{etat.semaine}</b> / {etat.semaines}
                </span>
              )}
              {!fini && etat.total > 0 && (
                <>
                  <span className={styles.jauge} aria-hidden="true">
                    <i style={{ width: `${pourcent}%` }} />
                  </span>
                  <span className={styles.enCoursChiffres}>
                    {etat.faites} séance{etat.faites > 1 ? 's' : ''} sur {etat.total} · {pourcent} %
                  </span>
                </>
              )}
            </span>
            {/* Terminé : « Voir mon bilan » dit déjà où mène la carte, et la
                flèche passait sur le nombre de séances. */}
            {!termine && (
              <span className={styles.chevronCarte} aria-hidden="true">
                <Icon name="arrow-right" size="18px" />
              </span>
            )}
          </button>
        )}

        {/*
          Un cycle encore « en cours » arrivé au bout : conditions remplies,
          il propose de se clore et la clôture ouvre son bilan ; sinon la carte
          dit ce qui manque (§1 et §2).
        */}
        {pret &&
          auBout.map(({ cycle: c, conditions, semaines }) => {
            const id = c.id;
            if (id === undefined) return null;
            return (
              <CloreCycle
                key={id}
                nom={programmeParId(c.programmeId)?.nom ?? c.programmeId}
                semaines={semaines}
                conditions={conditions}
                ladies={c.programmeId === FEMMES_PROGRAMME_ID}
                onClore={async () => {
                  // Refusée en base si les conditions ne tiennent plus.
                  if (await cloreCycle(id)) onFinDeCycle?.(id);
                  else onDonneesChangees?.();
                }}
                onArreter={async () => {
                  await arreterCycle(id);
                  onDonneesChangees?.();
                }}
                {...(onOuvrirCycle ? { onOuvrir: () => onOuvrirCycle(id) } : {})}
              />
            );
          })}

        {/* Le programme affiché est terminé ou arrêté : la suite, c'est le catalogue. */}
        {pret && fini && (
          <button
            type="button"
            className={styles.prochaine}
            data-et-maintenant
            onClick={onCatalogue}
          >
            <span className={styles.prochaineIcone} aria-hidden="true">
              <Icon name="book" size="20px" />
            </span>
            <span className={styles.prochaineTexte}>
              <b>{TEXTES_FIN_DE_CYCLE.etMaintenant}</b>
              <span className={styles.prochaineMeta}>{TEXTES_FIN_DE_CYCLE.choisisTonProchain}</span>
            </span>
            <span className={styles.lecture} aria-hidden="true">
              <Icon name="arrow-right" size="18px" />
            </span>
          </button>
        )}

        {/* ------------------------------------------ prochaine séance ----- */}
        {pret && !fini && etat.cycle !== null && etat.prochaine !== null && (
          <button type="button" className={styles.prochaine} onClick={onReprendre}>
            <span className={styles.prochaineIcone} aria-hidden="true">
              <Icon name="calendar" size="20px" />
            </span>
            <span className={styles.prochaineTexte}>
              <span className={styles.prochaineEtiquette}>Prochaine séance</span>
              <b>{etat.prochaine.titre}</b>
              <span className={styles.prochaineMeta}>
                {etat.prochaine.duree !== '' && (
                  <span>
                    <Icon name="stopwatch" size="14px" />
                    {etat.prochaine.duree} ·
                  </span>
                )}
                <span>{jourLong(etat.prochaine.date)}</span>
              </span>
            </span>
            <span className={styles.lecture} aria-hidden="true">
              <Icon name="play" size="18px" />
            </span>
          </button>
        )}

        {/*
          Deux raisons de n'avoir aucune prochaine séance, et deux phrases.
          Dire « pose ta date de début » à quelqu'un qui vient de finir ses
          douze semaines serait absurde, et le renverrait chercher un réglage
          qui n'a aucun rapport.
        */}
        {pret && !fini && etat.cycle !== null && etat.prochaine === null && (
          <button type="button" className={styles.prochaine} onClick={onReprendre}>
            <span className={styles.prochaineIcone} aria-hidden="true">
              <Icon name="calendar" size="20px" />
            </span>
            <span className={styles.prochaineTexte}>
              <b>{etat.calendrier ? 'Toutes tes séances sont faites' : 'Reprendre le programme'}</b>
              <span className={styles.prochaineMeta}>
                {etat.calendrier
                  ? 'Ouvre le programme pour revoir une séance ou corriger une saisie'
                  : 'Pose ta date de début pour voir ton calendrier'}
              </span>
            </span>
            <span className={styles.lecture} aria-hidden="true">
              <Icon name="arrow-right" size="18px" />
            </span>
          </button>
        )}

        {pret && etat.cycle === null && (
          <button type="button" className={styles.prochaine} onClick={onCatalogue}>
            <span className={styles.prochaineIcone} aria-hidden="true">
              <Icon name="book" size="20px" />
            </span>
            <span className={styles.prochaineTexte}>
              <b>Aucun programme en cours</b>
              <span className={styles.prochaineMeta}>Ouvre le catalogue pour en démarrer un</span>
            </span>
            <span className={styles.lecture} aria-hidden="true">
              <Icon name="arrow-right" size="18px" />
            </span>
          </button>
        )}

        {/* ------------------------------------------- bien démarrer ------ */}
        {pret && carteDemarrer && faits !== null && (
          <BienDemarrer faits={faits} onEtape={etapeDemarrer} message={messageDemarrer} />
        )}

        {/* ----------------------------------------------- familles -------- */}
        <div className={styles.sectionTete}>
          <h2 className={styles.sectionTitre}>Mes programmes</h2>
          <button type="button" className={styles.sectionLien} onClick={onCatalogue}>
            Tous les programmes
            <Icon name="arrow-right" size="15px" />
          </button>
        </div>

        {retournee !== null && (
          <FamilleRetournee
            famille={retournee.famille}
            depart={retournee.depart}
            onFermee={() => setRetournee(null)}
            cycles={cycles}
            onVoir={() => onFamille(retournee.famille.id)}
            onProgramme={onProgramme}
          />
        )}

        <div className={styles.familles}>
          {FAMILLES.map((famille) => {
            const habillage = HABILLAGE[famille.id];
            // ME, MYSELF & I n'a jamais de programme écrit d'avance : sa liste
            // vide est son état normal, pas un contenu « à venir ». L'import
            // marche depuis le lot 5.
            const aVenir =
              famille.id !== 'perso' &&
              (famille.programmes.length === 0 ||
                famille.programmes.every((p) => p.statut === 'a-venir'));
            return (
              <button
                key={famille.id}
                type="button"
                className={styles.famille}
                style={{ '--teinte': habillage.teinte } as CSSProperties}
                // La tuile se RETOURNE (26 novembre) ; « Voir les programmes »,
                // au verso, mène au catalogue sur cette famille.
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setRetournee({
                    famille,
                    depart: { top: r.top, left: r.left, width: r.width, height: r.height },
                  });
                }}
              >
                {habillage.photo !== undefined && (
                  <span className={styles.famillePhoto} aria-hidden="true">
                    <Visuel nom={habillage.photo} sizes="220px" />
                  </span>
                )}
                <span className={styles.familleVoile} aria-hidden="true" />
                {aVenir && <span className={styles.familleBadge}>À venir</span>}
                <span className={styles.familleTexte}>
                  {/*
                    « PERSONNALISÉ » ne tient pas sur un tiers d'écran à la
                    taille des trois autres : il sortait de la tuile, coupé à
                    « PERSONNALIS ». Un nom long passe donc au corps réduit
                    plutôt que d'être rogné — la règle vaut pour celui-là
                    comme pour le prochain.
                  */}
                  <span
                    className={`${styles.familleNom} ${
                      famille.nom.length > 8 ? styles.familleNomLong : ''
                    }`}
                  >
                    {famille.nom}
                  </span>
                  {famille.sousTitre && (
                    <span className={styles.familleSous}>{famille.sousTitre}</span>
                  )}
                  <span className={styles.barres} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* ------------------------------------------- bibliothèque -------- */}
        <button
          type="button"
          className={styles.parcours}
          onClick={onBibliotheque}
          data-ouvre-bibliotheque
        >
          <span className={styles.parcoursIcone} aria-hidden="true">
            <Icon name="note" size="20px" />
          </span>
          <span className={styles.prochaineTexte}>
            <b>Bibliothèque des mouvements</b>
            <span className={styles.prochaineMeta}>
              {fichesBibliotheque().length} fiches techniques, classées par muscle
            </span>
          </span>
          <span className={styles.chevron} aria-hidden="true">
            <Icon name="arrow-right" size="17px" />
          </span>
        </button>

        {/* ----------------------------------------------- parcours -------- */}
        <button type="button" className={styles.parcours} onClick={onParcours}>
          <span className={styles.parcoursIcone} aria-hidden="true">
            <Icon name="repeat" size="20px" />
          </span>
          <span className={styles.prochaineTexte}>
            <b>Mon parcours</b>
            <span className={styles.prochaineMeta}>Mes cycles, mes bilans, ma progression</span>
          </span>
          <span className={styles.chevron} aria-hidden="true">
            <Icon name="arrow-right" size="17px" />
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * « Mercredi 4 novembre ».
 *
 * La capitale initiale est posée à la main : `toLocaleDateString` rend le jour
 * en minuscules en français, et la maquette l'écrit en capitale. Une règle CSS
 * `text-transform: capitalize` aurait aussi mis une capitale à « Novembre ».
 */
function jourLong(iso: string): string {
  const texte = new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
