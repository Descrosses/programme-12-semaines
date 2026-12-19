/**
 * Le catalogue : les trois familles, et ce qui est réellement jouable.
 *
 * ── La règle d'affichage ───────────────────────────────────────────────────
 *
 * Un programme `a-venir` n'a pas de bouton. Pas un bouton grisé : pas de
 * bouton du tout. Un bouton désactivé invite quand même à appuyer, et laisse
 * croire qu'il suffirait d'attendre un instant. Une mention « à venir » dit la
 * vérité sans rien promettre.
 *
 * ── Où est le bouton (19 décembre, « accès direct ») ───────────────────────
 *
 * SUR LA LIGNE du programme, sans la déplier : « Commencer », « Reprendre »
 * ou « Recommencer ». Avant, il fallait ouvrir la ligne et descendre sous les
 * objectifs, le matériel et les prérequis. Le chevron déplie toujours le
 * détail, pour qui veut le lire.
 *
 * ── Ce que fait le bouton, selon ce qui existe déjà ────────────────────────
 *
 * - un cycle en cours sur ce programme → « Reprendre », qui ouvre la séance ;
 * - aucun cycle → « Commencer », qui en crée un ;
 * - uniquement des cycles terminés → « Recommencer », avec confirmation.
 *
 * Le troisième cas demande confirmation parce qu'il change ce que
 * l'application montre : on sort du cycle regardé pour en ouvrir un neuf, vide.
 * Rien n'est effacé — l'ancien garde tout — mais l'écran change du tout au
 * tout, et une surprise pareille doit être demandée.
 */

import { accesProgramme } from '../engine/acces';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { EnTetePlateforme } from '../components/EnTetePlateforme';
import { Visuel } from '../components/Visuel';
import { HABILLAGE } from '../data/famillesVisuel';
import {
  FAMILLES,
  programmesDeLaFamille,
  type FamilleId,
  type ProgrammeDefinition,
} from '../data/catalogue';
import {
  LIBELLE_LIGNE,
  actionPour,
  cycleOuvert,
  type ActionProgramme,
} from '../engine/accesDirect';
import type { CycleRow } from '../db/db';
import { hydraterProgrammesImportes } from '../db/programmesImportes';
import { activerCycle, demarrerCycle, tousLesCycles } from '../db/repo';
import { DetailsImporte } from '../components/perso/DetailsImporte';
import { ImportProgramme } from '../components/perso/ImportProgramme';
import persoStyles from '../components/perso/Perso.module.css';
import { useProgrammesImportes } from '../state/useProgrammesImportes';
import styles from './Screens.module.css';
import local from './Catalogue.module.css';
import plateforme from '../styles/plateforme.module.css';

/* `actionPour` vit dans `engine/accesDirect.ts` (partagé avec la carte
   retournée de l'Accueil) ; il reste exporté d'ici, d'où on l'a toujours lu. */
export { actionPour };
type Action = ActionProgramme;
const ouvert = cycleOuvert;
const programmesDe = programmesDeLaFamille;

/**
 * La pastille d'une ligne. Un programme qu'on SUIT (cycle en cours ou prévu,
 * celui dont le bouton dit « Reprendre ») dit « En cours » : avant le 19
 * décembre il disait « Disponible », comme celui qu'on n'a jamais commencé.
 *
 * « Disponible » (`dispo`) ne s'AFFICHE plus depuis l'accès direct : la
 * ligne porte le bouton du programme, qui le dit à lui seul. L'écran ne rend
 * que « En cours » (sous le nom) et « À venir ».
 */
export function pastillePour(
  programme: ProgrammeDefinition,
  cycles: CycleRow[],
): { texte: string; ton: 'cours' | 'dispo' | 'venir' } {
  if (programme.statut !== 'disponible') return { texte: 'À venir', ton: 'venir' };
  return actionPour(programme, cycles) === 'reprendre'
    ? { texte: 'En cours', ton: 'cours' }
    : { texte: 'Disponible', ton: 'dispo' };
}

export function CatalogueScreen({
  familleOuverte: familleDemandee,
  onOuvrirProgramme,
  onDataChanged,
}: {
  /** La famille à ouvrir d'emblée — celle de la tuile touchée à l'accueil. */
  familleOuverte?: FamilleId;
  onOuvrirProgramme: () => void;
  onDataChanged: () => void;
}) {
  const [cycles, setCycles] = useState<CycleRow[]>([]);
  /* La mémoire des programmes importés : l'écran se redessine à chaque import,
     archivage ou suppression. */
  const memoire = useProgrammesImportes();
  const [deplie, setDeplie] = useState<string | null>(null);
  /*
   * La liste du matériel est REPLIÉE par défaut : cinq objets détaillés
   * prenaient tout l'écran et repoussaient le bouton « Commencer » sous le
   * pli. Le titre dit combien il y en a ; un appui les déplie.
   */
  const [materielOuvert, setMaterielOuvert] = useState(false);
  /**
   * La famille dépliée, ou `null`.
   *
   * Une seule à la fois : les trois bannières doivent rester visibles d'un
   * coup d'œil, ce qui est la raison d'être de cet écran. Ouvrir POWER ferme
   * donc MASS.
   */
  const [familleOuverte, setFamilleOuverte] = useState<FamilleId | null>(familleDemandee ?? null);

  /*
   * Arrivé depuis une tuile de l'accueil : la famille est dépliée, et on la
   * fait venir en haut de l'écran — sinon FEMMES, troisième bannière, ouvrait
   * ses cycles sous le pli.
   */
  useEffect(() => {
    if (familleDemandee === undefined) return;
    document
      .getElementById(`famille-${familleDemandee}`)
      ?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, [familleDemandee]);
  const [aConfirmer, setAConfirmer] = useState<ProgrammeDefinition | null>(null);
  const occupe = useRef(false);

  useEffect(() => {
    void tousLesCycles().then(setCycles);
  }, []);

  async function agir(programme: ProgrammeDefinition, action: Action) {
    if (action === 'aucune' || occupe.current) return;

    /*
     * « Recommencer » se confirme, et la confirmation est dans le détail de
     * la ligne : le bouton de la ligne la déplie.
     */
    if (action === 'recommencer' && aConfirmer?.id !== programme.id) {
      setAConfirmer(programme);
      setDeplie(programme.id);
      return;
    }

    /* Un second appui pendant l'écriture ouvrirait deux cycles. */
    occupe.current = true;

    if (action === 'reprendre') {
      const sien = cycles.find((c) => c.programmeId === programme.id && ouvert(c));
      if (sien?.id !== undefined) await activerCycle(sien.id);
      onDataChanged();
      onOuvrirProgramme();
      return;
    }

    /*
     * Un cycle neuf part sans date : c'est l'écran Réglages qui la pose, comme
     * pour le tout premier. Inventer « aujourd'hui » poserait un calendrier
     * que personne n'a choisi.
     */
    await demarrerCycle({
      programmeId: programme.id,
      programmeVersion: programme.version,
      startDate: '',
    });
    setAConfirmer(null);
    onDataChanged();
    onOuvrirProgramme();
  }

  const ligneImportee = (cle: string) => memoire.programmes.find((r) => r.cle === cle) ?? null;

  return (
    <div className={`${styles.screen} ${plateforme.fumee}`}>
      <EnTetePlateforme />

      <div className={local.titreEcran}>
        <h1 className={local.grandTitre}>Choisis ton programme</h1>
        <p className={local.sousTitreEcran}>
          <span className={local.trait} aria-hidden="true" />
          Un programme adapté à ton objectif
        </p>
      </div>

      {/*
        « Trouver mon programme » (`regles-premier-lancement.md` §1) : les sept
        questions du premier lancement, refaites quand on veut.
      */}
      <a className={local.bilan} href="#/bienvenue/questions" data-trouver-programme>
        <span className={local.bilanTexte}>
          <span className={local.bilanTitre}>Pas sûr de ton choix ? Trouve ton programme</span>
          <span className={local.bilanAide}>7 questions, 2 minutes.</span>
        </span>
        <Icon name="arrow-right" size="18px" />
      </a>

      {FAMILLES.map((famille) => {
        const programmes = programmesDe(famille);
        const perso = famille.id === 'perso';
        return (
          <section
            key={famille.id}
            id={`famille-${famille.id}`}
            className={local.famille}
            style={{ '--teinte': HABILLAGE[famille.id].teinte } as CSSProperties}
          >
            {/*
            La bannière est un bouton : elle déplie la famille sur ses
            programmes, qui restent exactement ceux du catalogue. La maquette
            montre un chevron, et c'est bien ce qu'il fait — ouvrir la famille,
            pas naviguer vers un écran de plus.
          */}
            <button
              type="button"
              className={local.banniere}
              onClick={() => setFamilleOuverte(familleOuverte === famille.id ? null : famille.id)}
              aria-expanded={familleOuverte === famille.id}
            >
              {HABILLAGE[famille.id].photo !== undefined && (
                <span className={local.bannierePhoto} aria-hidden="true">
                  <Visuel nom={HABILLAGE[famille.id].photo!} sizes="100vw" />
                </span>
              )}
              <span className={local.banniereVoile} aria-hidden="true" />
              {/* ME, MYSELF & I n'est jamais « à venir » : on y importe dès aujourd'hui. */}
              {!perso && programmes.every((p) => p.statut === 'a-venir') && (
                <span className={local.banniereBadge}>À venir</span>
              )}
              <span className={local.banniereTexte}>
                <span className={local.nomFamille}>{famille.nom}</span>
                {famille.sousTitre && <span className={local.sousTitre}>{famille.sousTitre}</span>}
                <span className={local.barres} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className={local.banniereChevron} aria-hidden="true">
                <Icon
                  name={familleOuverte === famille.id ? 'chevron-up' : 'arrow-right'}
                  size="18px"
                />
              </span>
            </button>

            {familleOuverte === famille.id && (
              <div className={local.corpsFamille}>
                <p className={styles.cardSub}>{famille.resume}</p>

                {perso && (
                  <ImportProgramme
                    onImporte={(cle) => {
                      setDeplie(cle);
                    }}
                  />
                )}

                {perso && memoire.etat === 'erreur' && (
                  <p className={persoStyles.erreurMemoire} role="alert">
                    Tes programmes importés n’ont pas pu être lus.{' '}
                    <button
                      type="button"
                      className={persoStyles.secondaire}
                      onClick={() => void hydraterProgrammesImportes()}
                    >
                      Réessayer
                    </button>
                  </p>
                )}

                {programmes.length === 0 && (
                  <p className={local.rien}>
                    {perso
                      ? 'Aucun programme importé pour l’instant.'
                      : 'Aucun programme pour l’instant.'}
                  </p>
                )}

                {/* L'ordre conseillé se DIT, pour qu'un numéro ne se lise pas
                  comme un verrou : chacun se démarre librement. */}
                {famille.ordreConseille && (
                  <p className={local.ordreConseille}>Ordre conseillé, pas obligatoire</p>
                )}

                <ul className={local.liste}>
                  {programmes.map((p, rang) => {
                    const action = actionPour(p, cycles);
                    const pastille = pastillePour(p, cycles);
                    const ouvert = deplie === p.id;
                    /*
                     * Une famille en PARCOURS (POWER : six étapes sur 52
                     * semaines) numérote ses étapes et montre, sur chaque
                     * ligne, si elle est ouverte ou ce qui la débloque —
                     * comme le schéma de Guillaume. Les autres familles
                     * gardent leur liste simple.
                     */
                    const enParcours = programmes.some((x) => x.deblocage);
                    const numerote = enParcours || famille.ordreConseille === true;
                    const acces = enParcours ? accesProgramme(p, cycles) : null;
                    return (
                      <li key={p.id} className={local.ligne}>
                        {/*
                          Trois voisins, jamais un bouton dans un bouton : le
                          nom (qui déplie), le bouton du programme, le chevron
                          (qui déplie aussi, pour le doigt seulement).
                        */}
                        <div className={local.teteLigne}>
                          <button
                            type="button"
                            className={local.titreLigne}
                            onClick={() => setDeplie(ouvert ? null : p.id)}
                            aria-expanded={ouvert}
                          >
                            {numerote && <span className={local.etape}>{rang + 1}</span>}
                            {/* Dans la famille, son nom est déjà dit : « CYCLE 1 » plutôt
                              que « POWER CYCLE 1 », qui passait sur deux lignes. */}
                            {/* Nom et durée ensemble : si la ligne manque de place,
                              la durée passe dessous au lieu de couper le nom
                              (« TRANSITION / 2 » à 375 px). */}
                            <span className={local.nomDuree}>
                              <span className={local.nom}>
                                {p.nom.startsWith(`${famille.nom} `)
                                  ? p.nom.slice(famille.nom.length + 1)
                                  : p.nom}
                              </span>
                              <span className={local.duree}>{p.dureeSemaines} semaines</span>
                            </span>
                            {/* « À venir » reste une pastille : il n'y a pas de bouton. */}
                            {action === 'aucune' && (
                              <span className={local.etat} data-pastille={pastille.ton}>
                                {pastille.texte}
                              </span>
                            )}
                          </button>
                          {/* Le bouton dit à lui seul que le programme est ouvert :
                            la pastille « Disponible » n'a plus lieu d'être. */}
                          {action !== 'aucune' && (
                            <button
                              type="button"
                              className={local.actionLigne}
                              data-action-ligne={action}
                              onClick={() => void agir(p, action)}
                            >
                              {/* La pastille visible : la même taille pour les
                                  trois mots (Guillaume, 19 décembre). */}
                              <span className={local.pastilleAction}>{LIBELLE_LIGNE[action]}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className={local.chevronLigne}
                            tabIndex={-1}
                            aria-hidden="true"
                            onClick={() => setDeplie(ouvert ? null : p.id)}
                          >
                            <Icon name={ouvert ? 'chevron-up' : 'chevron-down'} size="16px" />
                          </button>
                        </div>
                        {/* Le programme qu'on SUIT le dit, sous son nom. */}
                        {action !== 'aucune' && pastille.ton === 'cours' && (
                          <p
                            className={`${local.sousLigne} ${numerote ? local.sousLigneEtape : ''}`}
                          >
                            <span
                              className={`${local.etat} ${local.enCours}`}
                              data-pastille={pastille.ton}
                            >
                              {pastille.texte}
                            </span>
                          </p>
                        )}
                        {/* « ✓ Disponible » sous un bouton « Commencer » se répétait :
                          le badge ne reste que s'il dit autre chose (ce qui a
                          débloqué l'étape, ou ce qui la débloquera). */}
                        {acces && !(action !== 'aucune' && p.deblocage === undefined) && (
                          <p className={`${local.badge} ${acces.ouvert ? local.badgeOuvert : ''}`}>
                            <span aria-hidden="true">{acces.ouvert ? '✓' : '🔒'}</span>
                            {acces.badge}
                          </p>
                        )}

                        {ouvert && (
                          <div className={local.details}>
                            <p className={local.resume}>{p.resume}</p>

                            {p.objectifs.length > 0 && (
                              <>
                                <h3 className={local.sousSection}>Objectifs</h3>
                                <ul className={local.puces}>
                                  {p.objectifs.map((o) => (
                                    <li key={o}>{o}</li>
                                  ))}
                                </ul>
                              </>
                            )}

                            {p.materiel && p.materiel.length > 0 && (
                              /*
                               * Le matériel à prévoir, AVANT de démarrer : de
                               * quoi acheter une ceinture de lest à temps plutôt
                               * que de la découvrir en semaine 1.
                               */
                              <div className={local.materielBloc}>
                                <button
                                  type="button"
                                  className={local.materielTete}
                                  onClick={() => setMaterielOuvert((v) => !v)}
                                  aria-expanded={materielOuvert}
                                >
                                  <span>Matériel à prévoir</span>
                                  <span className={local.materielCompte}>
                                    {p.materiel.length} objets
                                  </span>
                                  <Icon
                                    name={materielOuvert ? 'chevron-up' : 'chevron-down'}
                                    size="16px"
                                  />
                                </button>
                                {materielOuvert && (
                                  <ul className={local.materiel}>
                                    {p.materiel.map((m) => (
                                      <li key={m.objet}>
                                        <b>{m.objet}</b>
                                        <span>{m.usage}</span>
                                        {m.sinon && (
                                          <span className={local.sinon}>Sinon : {m.sinon}</span>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}

                            {p.prerequis.length > 0 && (
                              <>
                                <h3 className={local.sousSection}>Prérequis</h3>
                                <ul className={local.puces}>
                                  {p.prerequis.map((o) => (
                                    <li key={o}>{o}</li>
                                  ))}
                                </ul>
                              </>
                            )}

                            {aConfirmer?.id === p.id && (
                              <div className={local.confirme}>
                                <p>
                                  Un nouveau cycle s’ouvrira, vide. Ton cycle précédent garde toutes
                                  ses séances et toutes ses charges — il reste consultable.
                                </p>
                                <div className={local.boutons}>
                                  <button
                                    type="button"
                                    className={local.action}
                                    onClick={() => void agir(p, 'recommencer')}
                                  >
                                    Ouvrir un nouveau cycle
                                  </button>
                                  <button
                                    type="button"
                                    className={local.annuler}
                                    onClick={() => setAConfirmer(null)}
                                  >
                                    Annuler
                                  </button>
                                </div>
                              </div>
                            )}

                            {perso && ligneImportee(p.id) !== null && (
                              <DetailsImporte row={ligneImportee(p.id)!} />
                            )}

                            {/* Le combiné d'évaluation : il se fait AVANT le
                              programme, et reste accessible même quand le
                              programme est encore à venir. */}
                            {p.combineAvant && (
                              <>
                                <button
                                  type="button"
                                  className={local.action}
                                  onClick={() => {
                                    window.location.hash = '#/evaluation';
                                  }}
                                >
                                  Combiné d’évaluation
                                </button>
                                <p className={local.resume}>
                                  {p.nom} démarre après ce combiné : développé couché, tirage
                                  vertical, squat, push press.
                                </p>
                              </>
                            )}

                            {action === 'aucune' && p.apercu !== undefined && (
                              /*
                              L'aperçu ouvre les écrans en lecture seule. Il ne
                              crée aucun cycle : c'est pour regarder, pas pour
                              démarrer, et la phrase le dit.
                            */
                              <>
                                <button
                                  type="button"
                                  className={local.action}
                                  onClick={() => {
                                    window.location.hash = p.apercu!;
                                  }}
                                >
                                  Voir l’aperçu
                                </button>
                                <p className={local.rien}>
                                  Aperçu : rien n’est encore enregistré. Ce programme n’est pas
                                  encore jouable dans l’application.
                                </p>
                              </>
                            )}

                            {action === 'aucune' && p.apercu === undefined && (
                              <p className={local.rien}>
                                Ce programme n’est pas encore jouable dans l’application.
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* Les versions archivées : hors de la liste, jamais perdues. */}
                {perso && memoire.programmes.some((r) => r.archive) && (
                  <div className={persoStyles.archives}>
                    <h3 className={local.sousSection}>Archivés</h3>
                    <ul className={local.liste}>
                      {memoire.programmes
                        .filter((r) => r.archive)
                        .map((r) => (
                          <li key={r.cle} className={local.ligne}>
                            <p className={local.nom}>{r.nom}</p>
                            <DetailsImporte row={r} />
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
