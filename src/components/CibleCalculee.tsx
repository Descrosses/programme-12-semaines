/**
 * « Ta cible » — la cible calculée, proposée à la fin du questionnaire
 * alimentaire (lot 1 de la nutrition automatique ; règles :
 * `regles-cibles-nutrition.md`, moteur : `engine/cibleProposee.ts`).
 *
 * Décisions d'ergonomie (Guillaume, 26 novembre : « je compte sur toi ») :
 * - le chiffre d'abord, le détail du calcul REPLIÉ (« Comment on l'a
 *   calculée ») : on le lit si on veut, il ne barre pas la route ;
 * - UN bouton, « Utiliser cette cible ». La modifier se fait ensuite dans la
 *   carte « Mes cibles nutritionnelles », que l'écran nomme (§0 : la
 *   personne l'accepte ou la modifie) ;
 * - cas du §6 : « Ta cible sera posée par Guillaume », SANS aucun chiffre ni
 *   la raison détaillée (une réponse sur la relation à la nourriture ne se
 *   renvoie pas à l'écran) ;
 * - une cible déjà posée est annoncée avant d'être remplacée ; si le plan
 *   historique est affiché, l'écran dit qu'il sera masqué (même règle que
 *   l'import d'une fiche : rien n'est effacé).
 *
 * Rien n'est écrit en base avant le bouton.
 */

import { planHistoriqueAffiche } from '../engine/planHistorique';
import { useEffect, useState } from 'react';
import { programmeParId, type FamilleId } from '../data/catalogue';
import type { CiblesNutrition, MacrosCompletes } from '../data/ciblesNutrition';
import { cycleActif, getSettingsRow, saveSettings } from '../db/repo';
import { macrosDe, proposerCible, type PropositionCible } from '../engine/cibleProposee';
import { FOOD_LIBRARY } from '../data/foodLibrary';
import { EXCLUSIONS, type ExclusionId } from '../data/exclusionsRepas';
import {
  alimentsExclus,
  lireAllergies,
  nomExclusion,
  type LectureAllergies,
} from '../engine/exclusionsRepas';
import { profilAGarder } from '../engine/reajustement';
import { ciblesPourProfil, type CiblesDeLaSemaine } from '../engine/cibleRepos';
import { joursDuProgramme } from '../programmes/contexteNutrition';
import { EmploiDuTempsCarte } from './EmploiDuTemps';
import { nombreDeRepasDe, type EmploiDuTemps } from '../engine/emploiDuTemps';
import { composerSemaine, nombreAdmis, repasParDefaut } from '../engine/semaineRepas';
import {
  alimentsPourMonPlan,
  type EtatQuestionnaire,
} from '../engine/questionnairePlanAlimentaire';
import styles from './CibleCalculee.module.css';

const kcalFr = (n: number) => n.toLocaleString('fr-FR');

/** La cible enregistrée est-elle exactement celle-ci, les deux jours ? */
export function dejaEnregistree(
  actuelle: CiblesNutrition | null,
  m: MacrosCompletes,
  /** §5 — la cible des jours de repos, si elle diffère. */
  repos: MacrosCompletes = m,
): boolean {
  if (actuelle === null) return false;
  return (['train', 'rest'] as const).every((k) => {
    const j = actuelle[k];
    const v = k === 'train' ? m : repos;
    return (
      j.kcal === v.kcal && j.proteinG === v.proteinG && j.carbsG === v.carbsG && j.fatG === v.fatG
    );
  });
}

/** La phrase sous les macros : les deux jours, ou pourquoi la cible est la même. */
function phraseDesJours(s: CiblesDeLaSemaine | null): string {
  if (s === null || s.memeCible === 'prise')
    return 'Une estimation à partir de tes réponses, pas une mesure. Même cible les jours d’entraînement et de repos.';
  if (s.memeCible === null)
    return `Une estimation à partir de tes réponses, pas une mesure. Jours d’entraînement : ${kcalFr(s.train.kcal)} kcal (${s.train.carbsG} g de glucides). Jours de repos : ${kcalFr(s.rest.kcal)} kcal (${s.rest.carbsG} g de glucides) — 15 % de moins, pris sur les glucides. La moyenne de la semaine reste celle du dessus.`;
  if (s.memeCible === 'plancher')
    return 'Une estimation à partir de tes réponses, pas une mesure. Même cible les jours de repos : 15 % de moins te feraient passer sous le plancher de l’appli.';
  if (s.memeCible === 'glucides')
    return 'Une estimation à partir de tes réponses, pas une mesure. Même cible les jours de repos : 15 % de moins te feraient passer sous 2 g de glucides par kg.';
  return 'Une estimation à partir de tes réponses, pas une mesure. Même cible tous les jours.';
}

export function CibleCalculee({
  proposition,
  actuelle,
  planHistoriqueAffiche,
  semaineExiste = false,
  suiviActif = true,
  onSuivre,
  onUtiliser,
  allergies,
  joursEntrainement,
  bloque,
}: {
  /**
   * Pourquoi « Utiliser cette cible » est fermé (emploi du temps pas encore
   * validé). Absent : ouvert.
   */
  bloque?: string;
  /**
   * §5 — les jours d'entraînement de la semaine type (0 = lundi). Absent :
   * même cible les deux jours (écran d'avant le 30 novembre).
   */
  joursEntrainement?: readonly number[];
  /**
   * Les allergies écrites, lues (`regles-repas-automatiques.md` §4) : ce
   * qu'elles écarteront de la semaine, et ce qui n'est pas reconnu — dit
   * AVANT le bouton, mot pour mot.
   */
  allergies?: LectureAllergies;
  proposition: PropositionCible;
  actuelle: CiblesNutrition | null;
  planHistoriqueAffiche: boolean;
  /** Une semaine de repas existe déjà (lot 2) : elle n'est pas recomposée ici. */
  semaineExiste?: boolean;
  /**
   * Le profil du calcul est-il gardé (lot 4 : point des deux semaines) ?
   * Faux seulement pour une cible acceptée AVANT le lot 4 : l'écran propose
   * alors d'activer le suivi (`onSuivre`).
   */
  suiviActif?: boolean;
  onSuivre?: () => void;
  onUtiliser: (m: MacrosCompletes, repos: MacrosCompletes) => void;
}) {
  if (proposition.cas === 'sans-objet') return null;

  if (proposition.cas === 'incomplet') {
    return (
      <section className={styles.carte} aria-label="Ta cible" data-cible="incomplet">
        <h2 className={styles.titre}>Ta cible</h2>
        <p className={styles.texte}>
          Le calcul n’est pas possible : il manque {proposition.manquants.join(', ')}. Complète tes
          réponses, ou envoie ton résumé à Guillaume.
        </p>
      </section>
    );
  }

  if (proposition.cas === 'coach') {
    return (
      <section className={styles.carte} aria-label="Ta cible" data-cible="coach">
        <h2 className={styles.titre}>Ta cible sera posée par Guillaume</h2>
        <p className={styles.texte}>
          Certaines de tes réponses demandent un avis personnel plutôt qu’un calcul automatique.
          Envoie-lui ton résumé ci-dessous : il te répondra avec ta cible.
        </p>
      </section>
    );
  }

  const r = proposition.resultat;
  const semaine =
    joursEntrainement === undefined
      ? null
      : ciblesPourProfil(macrosDe(r), proposition.profil, joursEntrainement);
  const m = semaine?.train ?? macrosDe(r);
  const repos = semaine?.rest ?? m;
  const enregistree = dejaEnregistree(actuelle, m, repos);
  const ancienneKcal = actuelle?.train.kcal ?? actuelle?.rest.kcal ?? null;

  return (
    <section className={styles.carte} aria-label="Ta cible" data-cible="proposee">
      <p className={styles.badge}>Calculée pour toi</p>
      <p className={styles.kcal}>
        <b className="tnum">{kcalFr(r.kcal)}</b> kcal / jour
        {semaine?.memeCible === null ? ' en moyenne' : ''}
      </p>
      <div className={styles.macros}>
        <p>
          <span>Protéines</span>
          <b className="tnum">{r.proteinG} g</b>
        </p>
        <p>
          <span>Glucides</span>
          <b className="tnum">{r.carbsG} g</b>
        </p>
        <p>
          <span>Lipides</span>
          <b className="tnum">{r.fatG} g</b>
        </p>
      </div>
      <p className={styles.texte}>{phraseDesJours(semaine)}</p>

      <details className={styles.detail}>
        <summary>Comment on l’a calculée</summary>
        <table className={styles.etapes}>
          <tbody>
            {r.etapes.map((e) => (
              <tr key={e.libelle}>
                <th scope="row">
                  {e.libelle}
                  <span>{e.calcul}</span>
                </th>
                <td className="tnum">{e.resultat}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.alertes.map((a) => (
          <p key={a} className={styles.alerte}>
            {a}
          </p>
        ))}
      </details>

      {enregistree ? (
        <p className={styles.fait} role="status">
          ✓ Ta cible est enregistrée : l’onglet Nutrition s’en sert
          {semaineExiste ? ', et ta semaine de repas t’y attend' : ''}. Tu peux la modifier quand tu
          veux dans la carte « Mes cibles nutritionnelles ».
        </p>
      ) : (
        <></>
      )}
      {enregistree && suiviActif && (
        <p className={styles.note}>
          Toutes les 2 semaines, MAJK fait le point sur tes pesées et te propose d’ajuster ta cible
          si besoin.
        </p>
      )}
      {enregistree && !suiviActif && onSuivre && (
        <>
          <p className={styles.texte}>
            Nouveau : toutes les 2 semaines, MAJK peut faire le point sur tes pesées et te proposer
            d’ajuster ta cible de 100 kcal. Rien n’est changé sans ton accord.
          </p>
          <button type="button" className={styles.bouton} onClick={onSuivre}>
            Activer le point des 2 semaines
          </button>
        </>
      )}
      {enregistree ? null : (
        <>
          {ancienneKcal !== null && (
            <p className={styles.texte}>
              Elle remplacera ta cible actuelle ({kcalFr(ancienneKcal)} kcal).
            </p>
          )}
          {planHistoriqueAffiche && (
            <p className={styles.texte}>
              <b>Ton plan nutritionnel sera masqué</b> : c’est cette cible qui pilotera l’onglet
              Nutrition. Rien n’est effacé, tu peux rallumer le plan dans tes réglages.
            </p>
          )}
          {!semaineExiste && (
            <p className={styles.texte}>
              MAJK composera aussi ta semaine de repas sur cette cible, dans l’onglet Nutrition.
            </p>
          )}
          {allergies && allergies.exclusions.length > 0 && (
            <p className={styles.texte} data-allergies="reconnues">
              D’après tes allergies, les repas avec{' '}
              <b>{allergies.exclusions.map(nomExclusion).join(', ').toLowerCase()}</b> seront
              écartés de ta semaine. Tu pourras le changer dans Nutrition, « Je ne mange pas ».
            </p>
          )}
          {allergies && allergies.nonReconnus.length > 0 && (
            <p className={styles.alerte} data-allergies="non-reconnues">
              Non reconnu dans tes allergies :{' '}
              {allergies.nonReconnus.map((m) => `« ${m} »`).join(', ')}. MAJK ne sait pas les
              écarter : vérifie la composition de chaque repas.
            </p>
          )}
          <p className={styles.texte}>
            Ensuite, toutes les 2 semaines, MAJK fait le point sur tes pesées et te propose
            d’ajuster ta cible si besoin.
          </p>
          {bloque !== undefined && <p className={styles.alerte}>{bloque}</p>}
          <button
            type="button"
            className={styles.bouton}
            disabled={bloque !== undefined}
            onClick={() => onUtiliser(m, repos)}
          >
            Utiliser cette cible
          </button>
          <p className={styles.note}>
            Tu pourras la modifier quand tu veux dans la carte « Mes cibles nutritionnelles ».
          </p>
        </>
      )}
      <p className={styles.note}>
        Un repère calculé à partir de règles générales, pas un avis médical.
      </p>
    </section>
  );
}

/** La carte branchée : lit la famille du cycle et les cibles, enregistre au bouton. */
export function CibleDuQuestionnaire({
  etat,
  onCas,
}: {
  etat: EtatQuestionnaire;
  /**
   * Prévient l'écran de fin du cas de la cible : calculée par l'appli
   * (`proposee`) ou non. L'envoi du résumé n'est proposé qu'en dehors du
   * premier (Guillaume, 30 novembre, « go résumé »).
   */
  onCas?: (cas: PropositionCible['cas']) => void;
}) {
  const [lu, setLu] = useState<{
    famille: FamilleId | null;
    programmeId: string | null;
    actuelle: CiblesNutrition | null;
    planHistorique: boolean;
    semaine: boolean;
    preferes: string[] | null;
    suivi: boolean;
    exclusions: ExclusionId[] | null;
    emploi: EmploiDuTemps | null;
  } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vivant = true;
    void (async () => {
      const [cycle, row] = await Promise.all([cycleActif(), getSettingsRow()]);
      const famille =
        cycle === null ? null : (programmeParId(cycle.programmeId)?.familleId ?? null);
      if (!vivant) return;
      setLu({
        famille,
        programmeId: cycle?.programmeId ?? null,
        actuelle: row.ciblesNutrition,
        // LADIES et MASS n'affichent jamais le plan historique
        // (`sansPlanHistorique`) : il n'y a rien à masquer chez elles.
        planHistorique: famille !== 'femmes' && famille !== 'mass' && planHistoriqueAffiche(row),
        semaine: row.semaineRepas !== null,
        preferes: row.alimentsPreferes,
        suivi: row.profilNutrition !== null,
        exclusions: row.exclusionsRepas,
        emploi: row.emploiDuTemps ?? null,
      });
    })();
    return () => {
      vivant = false;
    };
  }, [version]);

  const cas = lu === null ? null : proposerCible(etat, lu.famille).cas;
  useEffect(() => {
    if (cas !== null) onCas?.(cas);
  }, [cas, onCas]);

  if (lu === null) return null;
  const proposition = proposerCible(etat, lu.famille);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  /*
   * §5 — les jours d'entraînement de la semaine type : ceux du programme
   * suivi, sinon (LADIES, aucun programme) le nombre de séances déclaré.
   */
  const joursEntrainement =
    proposition.cas === 'proposee'
      ? joursDuProgramme(lu.famille, lu.programmeId, proposition.profil.seances)
      : [];
  // Lot 4 : le profil du calcul, gardé pour le point des deux semaines.
  const profil =
    proposition.cas === 'proposee'
      ? {
          ...profilAGarder(proposition.profil, aujourdhui, proposition.regard),
          joursEntrainement,
        }
      : null;
  // §4 — les allergies écrites pré-cochent ce qu'elles nomment ; ce que la
  // personne avait déjà écarté reste écarté (jamais retiré ici).
  const allergies = lireAllergies(etat.profile.allergies);
  const exclusions = EXCLUSIONS.filter(
    (e) => (lu.exclusions ?? []).includes(e.id) || allergies.exclusions.includes(e.id),
  ).map((e) => e.id);
  // L'emploi du temps (OBLIGATOIRE) : le nombre de repas que la cible tient.
  const kcalMin =
    proposition.cas === 'proposee'
      ? Math.min(
          ...(() => {
            const d = ciblesPourProfil(
              macrosDe(proposition.resultat),
              proposition.profil,
              joursEntrainement,
            );
            return [d.train.kcal, d.rest.kcal];
          })(),
        )
      : 0;
  const emploi = lu.emploi;
  return (
    <>
      {proposition.cas === 'proposee' && (
        <EmploiDuTempsCarte
          initial={emploi}
          nombreMax={nombreAdmis(6, kcalMin)}
          enregistre={emploi !== null}
          onValider={(e) =>
            void (async () => {
              await saveSettings({ emploiDuTemps: e });
              setVersion((v) => v + 1);
            })()
          }
        />
      )}
      <CibleCalculee
        {...(emploi === null
          ? {
              bloque:
                'Valide d’abord ton emploi du temps, juste au-dessus : ta semaine se compose sur tes heures.',
            }
          : {})}
        proposition={proposition}
        allergies={allergies}
        suiviActif={lu.suivi}
        onSuivre={() =>
          void (async () => {
            if (profil !== null) await saveSettings({ profilNutrition: profil });
            setVersion((v) => v + 1);
          })()
        }
        actuelle={lu.actuelle}
        planHistoriqueAffiche={lu.planHistorique}
        semaineExiste={lu.semaine}
        joursEntrainement={joursEntrainement}
        onUtiliser={(m, repos) =>
          void (async () => {
            // Les aliments du questionnaire : repris seulement s'il n'y a pas
            // déjà une liste (la remplacer s'annonce, avec son propre bouton).
            const aliments = alimentsPourMonPlan(etat);
            const sansListe = (lu.preferes ?? []).length === 0 && aliments.length > 0;
            await saveSettings({
              ciblesNutrition: { train: { ...m }, rest: { ...repos } },
              ...(profil !== null ? { profilNutrition: profil } : {}),
              exclusionsRepas: exclusions,
              ...(lu.planHistorique ? { legacyNutritionPlan: false } : {}),
              // Lot 2 : la semaine se compose UNE fois, à l'acceptation ; une
              // semaine existante n'est jamais écrasée ici.
              ...(lu.semaine
                ? {}
                : {
                    semaineRepas: composerSemaine(
                      { kcal: m.kcal, proteinG: m.proteinG },
                      aliments,
                      FOOD_LIBRARY,
                      aujourdhui,
                      alimentsExclus(exclusions),
                      // MASS en prise de masse : son nombre de repas par défaut
                      // (`regles-nutrition-mass.md`, §6), jamais au-delà de ce
                      // que la cible tient.
                      // Le nombre de repas de SON emploi du temps (§1), jamais
                      // au-delà de ce que la cible tient.
                      nombreAdmis(
                        emploi === null
                          ? repasParDefaut(lu.programmeId, profil)
                          : nombreDeRepasDe(emploi),
                        Math.min(m.kcal, repos.kcal),
                      ),
                      undefined,
                      repos.kcal === m.kcal
                        ? undefined
                        : {
                            cible: { kcal: repos.kcal, proteinG: repos.proteinG },
                            joursEntrainement,
                          },
                    ),
                  }),
              ...(sansListe ? { alimentsPreferes: aliments } : {}),
            });
            setVersion((v) => v + 1);
          })()
        }
      />
    </>
  );
}
