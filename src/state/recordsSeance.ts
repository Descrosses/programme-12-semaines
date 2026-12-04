/**
 * Les records de la séance ouverte, pour la ligne « Record » sous une série
 * validée (`regles-progres.md` §2.2).
 *
 * Un contexte plutôt qu'une propriété de plus : la série validée s'affiche au
 * fond de trois composants (carte, superset, tour), et aucun d'eux n'a à
 * savoir ce qu'est un record. Vide par défaut : hors d'une séance, ou pour un
 * programme qui ne le fournit pas, aucune ligne ne s'affiche.
 */
import { createContext } from 'react';
import { EXERCISES } from '../data/exercises';
import type { SetRow } from '../db/db';
import { libelleRecord, recordsDeLaSeance } from '../engine/progres';

/** Identifiant de la série (ligne `sets`) → phrase du record. */
export const RecordsSeanceContext = createContext<ReadonlyMap<number, string>>(new Map());

/** L'unité d'un mouvement quand une ligne ancienne ne la porte pas. */
export const uniteParDefaut = (exerciseId: string): string | null =>
  EXERCISES[exerciseId]?.measure ?? null;

/** Un essai de 1RM du combine : sa phrase dit « 1RM », pas « × 1 ». */
export const estTest1RM = (exerciseId: string): boolean =>
  EXERCISES[exerciseId]?.role === 'test' && EXERCISES[exerciseId]?.measure === 'kg';

const VIDE: ReadonlyMap<number, string> = new Map();

export function recordsParSerie(
  toutes: readonly SetRow[],
  sessionId: number | undefined,
): ReadonlyMap<number, string> {
  if (sessionId === undefined) return VIDE;
  const out = new Map<number, string>();
  for (const r of recordsDeLaSeance(toutes, sessionId, uniteParDefaut)) {
    const id = (r.serie as SetRow).id;
    if (id !== undefined) out.set(id, libelleRecord(r, { test1RM: estTest1RM(r.exerciseId) }));
  }
  return out;
}
