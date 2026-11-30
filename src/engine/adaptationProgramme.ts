/**
 * §5 de `regles-cibles-nutrition.md`, « Changer de programme » (VALIDÉ le 30
 * novembre, « go adaptation cible »). Fonctions pures.
 *
 * La cible est celle de la personne. Quand le programme en cours ne
 * correspond plus à celui du calcul — regard MASS appliqué ou non, jours
 * d'entraînement différents en perte et maintien —, l'appli propose de
 * refaire la RÉPARTITION : les calories de la semaine ne bougent pas.
 */

import type { CiblesNutrition } from '../data/ciblesNutrition';
import { JOUR_DE_REPOS, PROTEINES_G_KG } from '../data/reglesCiblesNutrition';
import { PROTEINES_G_KG_MASS_PRISE, type Regard } from '../data/reglesNutritionMass';
import { poidsDeReference, regardApplique, repartir } from './calculCibles';
import { ciblesPourProfil, moyenneDeLaSemaine, type Cible4 } from './cibleRepos';
import { profilDeCalcul, type ProfilNutrition } from './reajustement';

/** Ce que le programme en cours impose à la répartition. */
export interface ContexteProgramme {
  regard: Regard;
  /** Jours d'entraînement de sa semaine type (0 = lundi). */
  joursEntrainement: readonly number[];
}

export interface AdaptationCible {
  avant: { train: Cible4; rest: Cible4 };
  apres: { train: Cible4; rest: Cible4 };
  /** La moyenne de la semaine, gardée. */
  kcalSemaine: number;
  /** Ce qui a changé de contexte : le regard MASS, les jours, ou les deux. */
  raisons: ReadonlyArray<'mass-entre' | 'mass-sort' | 'jours'>;
  /** Le profil à enregistrer en même temps que la cible adaptée. */
  profil: ProfilNutrition;
}

const memes = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);

/** Les jours ne comptent que là où le jour de repos existe (perte, maintien). */
const joursComptent = (p: ProfilNutrition) => JOUR_DE_REPOS.objectifs.includes(p.objectif);

/** Le contexte, en une chaîne : ce que « Garder ma cible » retient. */
export function signatureContexte(p: ProfilNutrition, c: ContexteProgramme): string {
  const mass = regardApplique(c.regard, p.objectif) ? 'mass' : 'commun';
  const jours = joursComptent(p) ? [...c.joursEntrainement].sort().join(',') : '';
  return `${mass}|${jours}`;
}

function complete(c: CiblesNutrition['train']): Cible4 | null {
  return c.kcal !== null && c.proteinG !== null && c.carbsG !== null && c.fatG !== null
    ? { kcal: c.kcal, proteinG: c.proteinG, carbsG: c.carbsG, fatG: c.fatG }
    : null;
}

const egales = (a: Cible4, b: Cible4) =>
  a.kcal === b.kcal && a.proteinG === b.proteinG && a.carbsG === b.carbsG && a.fatG === b.fatG;

/**
 * La proposition d'adaptation, ou `null` : rien à proposer (pas de profil —
 * fiche de coach —, cible incomplète, même contexte, contexte déjà refusé, ou
 * répartition identique une fois refaite).
 */
export function adaptationAuProgramme(
  profil: ProfilNutrition | null,
  cibles: CiblesNutrition | null,
  contexte: ContexteProgramme,
  /** Moyenne des pesées des 7 derniers jours, sinon la dernière ; `null` : aucune. */
  poidsKg: number | null,
  aujourdhui: string,
): AdaptationCible | null {
  if (profil === null || cibles === null) return null;
  const train = complete(cibles.train);
  const rest = complete(cibles.rest);
  if (train === null || rest === null) return null;

  const massAvant = regardApplique(profil.regard ?? 'commun', profil.objectif);
  const massApres = regardApplique(contexte.regard, profil.objectif);
  const joursAvant = profil.joursEntrainement;
  const joursChangent =
    joursComptent(profil) &&
    joursAvant !== undefined &&
    !memes(joursAvant, contexte.joursEntrainement);
  const raisons: AdaptationCible['raisons'] = [
    ...(massAvant === massApres
      ? []
      : [massApres ? ('mass-entre' as const) : ('mass-sort' as const)]),
    ...(joursChangent ? (['jours'] as const) : []),
  ];
  if (raisons.length === 0) return null;
  if (profil.contexteRefuse === signatureContexte(profil, contexte)) return null;

  // Les calories de la semaine : gardées.
  const kcalSemaine = moyenneDeLaSemaine({ train, rest }, joursAvant?.length ?? 7);
  // Le poids : celui des pesées, sinon celui que suppose la cible actuelle.
  const gKgAvant = massAvant
    ? PROTEINES_G_KG_MASS_PRISE
    : profil.objectif === 'perte'
      ? PROTEINES_G_KG.perte
      : PROTEINES_G_KG.defaut;
  const poids = poidsKg ?? train.proteinG / gKgAvant;
  const calcul = profilDeCalcul(profil, poids, aujourdhui);
  const { proteinG, fatG, carbsG } = repartir(
    kcalSemaine,
    poidsDeReference(calcul),
    profil.objectif,
    contexte.regard,
  );
  const deux = ciblesPourProfil(
    { kcal: kcalSemaine, proteinG, fatG, carbsG },
    calcul,
    contexte.joursEntrainement,
  );
  if (egales(deux.train, train) && egales(deux.rest, rest)) return null;

  const { contexteRefuse: _oublie, regard: _ancien, ...reste } = profil;
  return {
    avant: { train, rest },
    apres: { train: deux.train, rest: deux.rest },
    kcalSemaine,
    raisons,
    profil: {
      ...reste,
      ...(contexte.regard === 'mass' ? { regard: 'mass' as const } : {}),
      joursEntrainement: [...contexte.joursEntrainement],
    },
  };
}
