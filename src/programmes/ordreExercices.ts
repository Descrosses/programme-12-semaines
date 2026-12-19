/**
 * L'ordre des exercices d'un programme, et celui qui OUVRE chacune de ses
 * séances (`regles-fin-de-cycle.md` §8.2) : c'est ce qui range « Ta
 * progression » sans aucun classement.
 *
 * Lu dans les séances du programme, semaine après semaine, jour après jour ;
 * chaque exercice une fois, à sa première place.
 */

import { EMPTY_CONTEXT, type SessionContext } from '../engine/types';
import type { ModuleProgramme } from './types';

export function ordreDuProgramme(
  module: ModuleProgramme,
  /** MASS FORCE : les choix de matériel du cycle (chaque option est un exercice). */
  choixCycle?: Readonly<Record<string, string>>,
): { ordre: string[]; ouvertures: string[] } {
  const ctx: SessionContext =
    choixCycle === undefined ? EMPTY_CONTEXT : { ...EMPTY_CONTEXT, choixCycle };
  const ordre: string[] = [];
  const ouvertures: string[] = [];
  for (const week of module.semaines) {
    for (const day of module.joursDeLaSemaine(week)) {
      const exercices = module.getSession(week, day, ctx)?.exercises ?? [];
      exercices.forEach((ex, i) => {
        if (!ordre.includes(ex.id)) ordre.push(ex.id);
        if (i === 0 && !ouvertures.includes(ex.id)) ouvertures.push(ex.id);
      });
    }
  }
  return { ordre, ouvertures };
}
