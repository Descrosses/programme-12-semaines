/**
 * §5 de `regles-cibles-nutrition.md` — jour d'entraînement et jour de repos
 * (VALIDÉ le 30 novembre). Fonctions pures.
 *
 * Perte et maintien : le jour de repos perd 15 % des calories, prises sur les
 * glucides seulement ; les jours d'entraînement sont relevés d'autant pour
 * garder la MOYENNE de la semaine sur la cible calculée. Prise : même cible.
 */

import {
  ARRONDI,
  GLUCIDES_ALERTE_G_KG,
  JOUR_DE_REPOS,
  PLANCHERS_KCAL,
  type Objectif,
} from '../data/reglesCiblesNutrition';
import { arrondi, depenseAuRepos, poidsDeReference, type ProfilCalcul } from './calculCibles';

export interface Cible4 {
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/** Pourquoi les deux jours gardent la même cible. */
export type RaisonMemeCible = 'prise' | 'sans-repos' | 'sans-seance' | 'plancher' | 'glucides';

export interface CiblesDeLaSemaine {
  train: Cible4;
  rest: Cible4;
  /** `null` : cibles différentes. Sinon, la raison de la cible unique. */
  memeCible: RaisonMemeCible | null;
}

/** Les jours d'entraînement de la semaine type (0 = lundi). */
export function joursEntrainementTypes(
  joursDuProgramme: readonly number[] | null,
  seances: string,
): number[] {
  if (joursDuProgramme !== null && joursDuProgramme.length > 0) {
    return [...new Set(joursDuProgramme)].sort((a, b) => a - b);
  }
  const n = seances === '6+' ? 6 : Math.min(Number(seances) || 0, 6);
  return [...(JOUR_DE_REPOS.semaineType[n] ?? [])];
}

export function ciblesEntrainementRepos(
  base: Cible4,
  o: {
    objectif: Objectif;
    /** Nombre de jours d'entraînement dans la semaine type. */
    joursEntrainement: number;
    /** §6 : le plancher de la personne (sexe, dépense au repos). */
    plancherKcal: number;
    /** Poids de référence (§5), pour le minimum de glucides. */
    poidsRefKg: number;
  },
): CiblesDeLaSemaine {
  const meme = (raison: RaisonMemeCible): CiblesDeLaSemaine => ({
    train: { ...base },
    rest: { ...base },
    memeCible: raison,
  });
  if (!JOUR_DE_REPOS.objectifs.includes(o.objectif)) return meme('prise');
  const n = o.joursEntrainement;
  if (n <= 0) return meme('sans-seance');
  if (n >= 7) return meme('sans-repos');

  const reposKcal = arrondi(base.kcal * (1 - JOUR_DE_REPOS.baisse), ARRONDI.kcal);
  const ecart = base.kcal - reposKcal;
  const reposGlucides = arrondi(base.carbsG - ecart / 4, ARRONDI.macroG);
  if (reposKcal < o.plancherKcal) return meme('plancher');
  if (reposGlucides < GLUCIDES_ALERTE_G_KG * o.poidsRefKg) return meme('glucides');

  const entrainementKcal = arrondi(
    base.kcal + (ecart * (7 - n)) / n,
    JOUR_DE_REPOS.arrondiEntrainementKcal,
  );
  return {
    train: {
      ...base,
      kcal: entrainementKcal,
      carbsG: arrondi(base.carbsG + (entrainementKcal - base.kcal) / 4, ARRONDI.macroG),
    },
    rest: { ...base, kcal: reposKcal, carbsG: reposGlucides },
    memeCible: null,
  };
}

/** Les deux cibles pour un profil de calcul (plancher et poids de référence du §5-§6). */
export function ciblesPourProfil(
  base: Cible4,
  p: ProfilCalcul,
  joursEntrainement: readonly number[],
): CiblesDeLaSemaine {
  return ciblesEntrainementRepos(base, {
    objectif: p.objectif,
    joursEntrainement: joursEntrainement.length,
    plancherKcal: Math.max(PLANCHERS_KCAL[p.sexe], depenseAuRepos(p)),
    poidsRefKg: poidsDeReference(p),
  });
}

/**
 * La cible de la semaine, moyenne des jours (arrondie comme une cible : 50
 * kcal). C'est elle que juge le point des deux semaines (§7) : la cible
 * d'entraînement seule la surestimerait.
 */
export function moyenneDeLaSemaine(
  cibles: { train: { kcal: number }; rest: { kcal: number } },
  joursEntrainement: number,
): number {
  if (cibles.train.kcal === cibles.rest.kcal) return cibles.train.kcal;
  const n = Math.min(Math.max(joursEntrainement, 0), 7);
  return arrondi((n * cibles.train.kcal + (7 - n) * cibles.rest.kcal) / 7, ARRONDI.kcal);
}
