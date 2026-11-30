/**
 * La tendance du poids, jugée sur l'objectif DE LA PERSONNE. Fonctions pures.
 *
 * L'écran du plan historique jugeait la pesée sur une fourchette fixe — celle
 * de l'auteur en prise de masse (+0,15 à +0,30 kg par semaine, « viser 80-81
 * kg plutôt que forcer jusqu'à 84 »). Retirée le 30 novembre (Guillaume :
 * « c'était un choix lorsque POWER était mon programme »).
 *
 * L'objectif vient, dans l'ordre :
 * 1. de la cible acceptée (`profilNutrition.objectif`) : c'est elle qu'on mange ;
 * 2. sinon du bilan sportif, question 16 « objectif alimentaire principal » ;
 * 3. sinon de rien : la tendance s'affiche, sans verdict.
 *
 * La fourchette est celle des règles VALIDÉES du point des deux semaines
 * (`REAJUSTEMENT`, §7 de `regles-cibles-nutrition.md`), en % du poids moyen
 * par semaine : aucun chiffre nouveau.
 */

import { REAJUSTEMENT, type Objectif } from '../data/reglesCiblesNutrition';

/** Q16 du bilan sportif → objectif. Les autres réponses ne disent pas de sens au poids. */
const DU_BILAN: Readonly<Record<string, Objectif>> = {
  'Perte de graisse': 'perte',
  'Maintien du poids / recomposition': 'maintien',
  'Prise de poids / muscle': 'prise',
};

export type SourceObjectif = 'cible' | 'bilan';

export function objectifDuPoids(
  profil: { objectif: Objectif } | null,
  reponseBilanQ16: unknown,
): { objectif: Objectif; source: SourceObjectif } | null {
  if (profil !== null) return { objectif: profil.objectif, source: 'cible' };
  const o = typeof reponseBilanQ16 === 'string' ? DU_BILAN[reponseBilanQ16] : undefined;
  return o === undefined ? null : { objectif: o, source: 'bilan' };
}

/** Variation hebdomadaire visée, en kg (négatif = perte), pour un poids moyen. */
export function fourchetteHebdo(
  objectif: Objectif,
  poidsMoyenKg: number,
): { min: number; max: number } {
  const kg = (pct: number) => Math.round(poidsMoyenKg * pct * 100) / 100;
  if (objectif === 'perte')
    return { min: -kg(REAJUSTEMENT.perte.max), max: -kg(REAJUSTEMENT.perte.min) };
  if (objectif === 'prise')
    return { min: kg(REAJUSTEMENT.prise.min), max: kg(REAJUSTEMENT.prise.max) };
  return { min: -kg(REAJUSTEMENT.maintienEcart), max: kg(REAJUSTEMENT.maintienEcart) };
}

const LIBELLE: Readonly<Record<Objectif, string>> = {
  perte: 'perte',
  maintien: 'maintien',
  prise: 'prise',
};

const kgSigne = (v: number) =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${String(Math.abs(v)).replace('.', ',')}`;

/**
 * La phrase sous la moyenne de 7 jours. `null` sans objectif connu : la
 * tendance seule, aucun jugement inventé.
 */
export function phraseTendance(
  deltaKg: number,
  poidsMoyenKg: number,
  objectif: { objectif: Objectif; source: SourceObjectif } | null,
): { texte: string; dansLaFourchette: boolean } | null {
  if (objectif === null) return null;
  const f = fourchetteHebdo(objectif.objectif, poidsMoyenKg);
  const dedans = deltaKg >= f.min && deltaKg <= f.max;
  const origine = objectif.source === 'cible' ? 'ta cible' : 'ton bilan sportif';
  const fourchette = `${kgSigne(f.min)} à ${kgSigne(f.max)} kg par semaine`;
  return {
    dansLaFourchette: dedans,
    texte: dedans
      ? `Dans la fourchette visée pour ton objectif (${LIBELLE[objectif.objectif]}, d’après ${origine}) : ${fourchette}.`
      : `Fourchette visée pour ton objectif (${LIBELLE[objectif.objectif]}, d’après ${origine}) : ${fourchette}. Une semaine seule ne décide rien : c’est la tendance sur deux qui compte.`,
  };
}
