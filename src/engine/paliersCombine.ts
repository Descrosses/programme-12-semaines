/**
 * Paliers des tests 1RM (§12) : des % du maximum — estimé au combine
 * initial, mesuré au test final —, convertis ici en kilos. Fonctions pures.
 *
 * Le .md les écrit en % : des kilos écrits une fois pour toutes ne valent
 * que pour celui qui les a écrits.
 */

import type { BasePaliers, LiftDuCombine, PalierRelatif, RampStep } from '../data/types';

/** Arrondi au disque le plus proche : 2,5 kg. */
const PAS = 2.5;
/** Une barre vide pèse 20 kg : aucun palier à la barre en dessous. Le lest des tractions part de 0. */
const PLANCHER_BARRE = 20;

const arrondir = (kg: number) => Math.round(kg / PAS) * PAS;

/**
 * Les paliers en kilos pour un maximum (estimé ou mesuré).
 *
 * Trois garde-fous, parce qu'un petit maximum écrase les écarts une fois
 * arrondis au 2,5 kg :
 * - un échauffement n'atteint jamais le maximum, et deux échauffements
 *   identiques n'en font qu'un ;
 * - le premier essai dépasse le maximum d'au moins 2,5 kg (sinon il ne
 *   prouve rien ; sur une estimation, il la vérifie) ;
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
 * Ce que reçoit l'exercice de test : des kilos quand le maximum est connu,
 * sinon les % et la base qu'il faudrait saisir (jamais un kilo inventé).
 */
export function resoudrePaliers(
  paliers: { lift: LiftDuCombine; liste: readonly PalierRelatif[]; base: BasePaliers },
  oneRM: Partial<Record<LiftDuCombine, number>>,
): { ramp: RampStep[] } | { paliersSansMax: readonly PalierRelatif[]; basePaliers: BasePaliers } {
  const max = oneRM[paliers.lift];
  return max !== undefined && max > 0
    ? { ramp: paliersEnKilos(paliers.liste, max) }
    : { paliersSansMax: paliers.liste, basePaliers: paliers.base };
}

/** La phrase sous des paliers restés en % : ce qui manque pour les kilos. */
export function phraseSansMax(base: BasePaliers): string {
  return base === 'estime'
    ? 'de ton max estimé. Donne une estimation dans Réglages, même approximative, pour les voir en kilos.'
    : 'de ton 1RM du combine initial. Saisis-le dans Réglages pour les voir en kilos.';
}
