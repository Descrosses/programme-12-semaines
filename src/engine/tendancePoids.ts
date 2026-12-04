/**
 * La tendance du poids, jugée sur l'objectif DE LA PERSONNE. Fonctions pures.
 *
 * L'écran du plan historique jugeait la pesée sur une fourchette fixe — celle
 * de l'auteur en prise de masse (+0,15 à +0,30 kg par semaine, « viser 80-81
 * kg plutôt que forcer jusqu'à 84 »). Retirée le 30 novembre (Guillaume :
 * « c'était un choix lorsque POWER était mon programme »).
 *
 * L'objectif vient de la cible acceptée (`profilNutrition.objectif`) : c'est
 * elle qu'on mange. Sans elle : la tendance s'affiche, sans verdict. (Le
 * bilan sportif long, second recours jusqu'au 4 décembre, est retiré.)
 *
 * La fourchette est celle des règles VALIDÉES du point des deux semaines
 * (`REAJUSTEMENT`, §7 de `regles-cibles-nutrition.md`), en % du poids moyen
 * par semaine : aucun chiffre nouveau.
 */

import { REAJUSTEMENT, type Objectif } from '../data/reglesCiblesNutrition';

export function objectifDuPoids(
  profil: { objectif: Objectif } | null,
): { objectif: Objectif } | null {
  return profil === null ? null : { objectif: profil.objectif };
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
  objectif: { objectif: Objectif } | null,
): { texte: string; dansLaFourchette: boolean } | null {
  if (objectif === null) return null;
  const f = fourchetteHebdo(objectif.objectif, poidsMoyenKg);
  const dedans = deltaKg >= f.min && deltaKg <= f.max;
  const origine = 'ta cible';
  const fourchette = `${kgSigne(f.min)} à ${kgSigne(f.max)} kg par semaine`;
  return {
    dansLaFourchette: dedans,
    texte: dedans
      ? `Dans la fourchette visée pour ton objectif (${LIBELLE[objectif.objectif]}, d’après ${origine}) : ${fourchette}.`
      : `Fourchette visée pour ton objectif (${LIBELLE[objectif.objectif]}, d’après ${origine}) : ${fourchette}. Une semaine seule ne décide rien : c’est la tendance sur deux qui compte.`,
  };
}
