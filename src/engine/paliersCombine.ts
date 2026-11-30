/**
 * Paliers du test final (semaine 12, §12) : des % du maximum MESURÉ au
 * combine initial, convertis ici en kilos. Fonctions pures.
 *
 * Les paliers étaient écrits en kilos, calés sur les maxima de l'auteur
 * (110 / 115 / 140 / +45) : tout le monde montait son squat à 102,5 kg
 * avant le premier essai. Le .md (§12) les écrit désormais en %.
 */

import type { LiftDuCombine, PalierRelatif, RampStep } from '../data/types';

/** Arrondi au disque le plus proche : 2,5 kg. */
const PAS = 2.5;
/** Une barre vide pèse 20 kg : aucun palier à la barre en dessous. Le lest des tractions part de 0. */
const PLANCHER_BARRE = 20;

const arrondir = (kg: number) => Math.round(kg / PAS) * PAS;

/**
 * Les paliers en kilos pour un maximum mesuré.
 *
 * Trois garde-fous, parce qu'un petit maximum écrase les écarts une fois
 * arrondis au 2,5 kg :
 * - un échauffement n'atteint jamais le maximum, et deux échauffements
 *   identiques n'en font qu'un ;
 * - le premier essai dépasse le maximum d'au moins 2,5 kg (sinon il ne
 *   prouve rien) ;
 * - chaque essai dépasse le précédent d'au moins 2,5 kg.
 */
export function paliersEnKilos(liste: readonly PalierRelatif[], max: number): RampStep[] {
  const out: RampStep[] = [];
  for (const p of liste) {
    const plancher = p.added ? 0 : PLANCHER_BARRE;
    let kg = Math.max(plancher, arrondir((max * p.pct) / 100));
    const precedent = out[out.length - 1];
    if (p.attempt) {
      kg = Math.max(kg, arrondir(max) + PAS, precedent ? precedent.kg + PAS : 0);
    } else {
      if (kg >= max) continue;
      if (precedent && kg <= precedent.kg) continue;
    }
    out.push({
      kg,
      reps: p.reps,
      ...(p.added ? { added: true } : {}),
      ...(p.attempt ? { attempt: true } : {}),
      ...(p.optional ? { optional: true } : {}),
    });
  }
  return out;
}

/** Sans maximum saisi : les paliers restent en %, l'écran le dit. */
export function texteDesPaliers(liste: readonly PalierRelatif[]): string {
  return liste
    .map(
      (p) =>
        `${String(p.pct).replace('.', ',')}\u00a0%${p.reps > 1 ? `×${p.reps}` : ''}${p.optional ? ' ?' : ''}`,
    )
    .join(' / ');
}

/**
 * Ce que reçoit l'exercice de test : des kilos quand le 1RM du combine est
 * connu, sinon les % (jamais un kilo inventé).
 */
export function resoudrePaliers(
  paliers: { lift: LiftDuCombine; liste: readonly PalierRelatif[] },
  oneRM: Partial<Record<LiftDuCombine, number>>,
): { ramp: RampStep[] } | { paliersSansMax: readonly PalierRelatif[] } {
  const max = oneRM[paliers.lift];
  return max !== undefined && max > 0
    ? { ramp: paliersEnKilos(paliers.liste, max) }
    : { paliersSansMax: paliers.liste };
}
