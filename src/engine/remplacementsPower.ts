/**
 * Remplacements de fin de cycle — POWER. Fonctions pures, sans React ni base.
 *
 * Source de vérité : `regles-remplacements.md` (VALIDÉ), transcrit dans
 * `data/remplacementsPower.ts`. Un remplacement de fin de cycle n'est PAS le
 * remplacement « pour cette séance seulement » (`customExercise.ts`), qui ne
 * change pas : celui-ci vaut pour le prochain cycle, jusqu'à ce que la
 * personne revienne dessus.
 *
 * Lot 1 : les règles et leur lecture. Rien n'est encore appliqué en séance.
 */

import {
  JAMAIS_REMPLACABLES,
  REMPLACEMENTS_POWER,
  type LigneRemplacable,
  type Remplacant,
} from '../data/remplacementsPower';
import { freeId } from './customExercise';

/**
 * Les choix d'une personne : exercice du programme → identifiant du
 * remplaçant retenu (`idRemplacant`). Un exercice absent = on garde
 * l'original.
 */
export type ChoixRemplacements = Readonly<Record<string, string>>;

const PAR_ORIGINAL = new Map<string, LigneRemplacable>(
  REMPLACEMENTS_POWER.map((l) => [l.original, l]),
);

/**
 * L'identifiant sous lequel le remplaçant est enregistré : celui du panneau
 * « Remplacer » pour le même nom, donc un seul historique de charges.
 */
export function idRemplacant(r: Remplacant): string {
  return freeId(r.exercice);
}

/** L'exercice peut-il être remplacé d'un cycle à l'autre ? */
export function estRemplacable(exerciceId: string): boolean {
  return PAR_ORIGINAL.has(exerciceId);
}

/** Jamais remplaçable (§2) : lift du §9, explosif, test, conditioning. */
export function estJamaisRemplacable(exerciceId: string): boolean {
  return (
    JAMAIS_REMPLACABLES.some((j) => j.id === exerciceId) ||
    exerciceId.startsWith('test-') ||
    exerciceId === 'conditioning'
  );
}

/** Les remplaçants proposés pour un exercice, dans l'ordre du .md (vide sinon). */
export function remplacantsDe(exerciceId: string): readonly Remplacant[] {
  return PAR_ORIGINAL.get(exerciceId)?.remplacants ?? [];
}

/**
 * Le remplaçant retenu pour un exercice, ou `null` (on garde l'original).
 *
 * Un choix qui ne correspond plus à la liste (remplaçant retiré du .md,
 * exercice devenu non remplaçable) est ignoré, jamais « deviné » vers un
 * voisin : l'original revient.
 */
export function remplacantChoisi(exerciceId: string, choix: ChoixRemplacements): Remplacant | null {
  const id = choix[exerciceId];
  if (id === undefined) return null;
  return remplacantsDe(exerciceId).find((r) => idRemplacant(r) === id) ?? null;
}

/** Les seuls choix encore valables, tels quels ; tout le reste est écarté. */
export function choixValides(choix: ChoixRemplacements): ChoixRemplacements {
  const garde: Record<string, string> = {};
  for (const [original, id] of Object.entries(choix)) {
    if (remplacantChoisi(original, { [original]: id }) !== null) garde[original] = id;
  }
  return garde;
}
