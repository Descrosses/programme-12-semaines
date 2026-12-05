/**
 * Le calendrier souple, côté base (`regles-calendrier-souple.md`).
 *
 * Les trois gestes relisent TOUJOURS la base avant d'écrire : ce que l'écran
 * a calculé un instant plus tôt n'est jamais cru sur parole.
 *
 * Les pauses vivent sur la ligne du cycle (`CycleRow.pauses`, non indexé) :
 * elles partent avec lui dans l'export, un cycle recommencé n'en a aucune.
 */
import type { WeekIndex } from '../data/types';
import {
  SANS_PAUSE,
  schedule,
  type PauseCalendrier,
  type ScheduledSession,
} from '../engine/calendar';
import {
  etatDesSeances,
  pauseDeReprise,
  pauseRetirable,
  repriseProposee,
  type EtatDe,
  type Reprise,
} from '../engine/calendrierSouple';
import { FEMMES_SANS_MODULE, modulePourCycle } from '../programmes/registre';
import type { ModuleProgramme } from '../programmes/types';
import { db, type CycleRow } from './db';
import {
  allSessions,
  allSets,
  cycleActif,
  ensureSession,
  realignScheduleDates,
  updateSession,
} from './repo';

export interface CalendrierDuCycle {
  cycle: CycleRow;
  programme: ModuleProgramme;
  pauses: readonly PauseCalendrier[];
  planifiees: ScheduledSession[];
  etat: EtatDe;
}

/**
 * Le calendrier du cycle actif, avec l'état de chaque séance. `null` sans
 * cycle en cours daté : pas de calendrier, donc ni retard ni reprise.
 */
export async function calendrierDuCycle(): Promise<CalendrierDuCycle | null> {
  const cycle = await cycleActif();
  if (!cycle || cycle.statut !== 'en-cours' || cycle.startDate === '') return null;
  // LADIES n'a pas de dates : sa séance du jour est la première non faite.
  if (cycle.programmeId === FEMMES_SANS_MODULE) return null;
  const programme = modulePourCycle(cycle.programmeId);
  const pauses = cycle.pauses ?? SANS_PAUSE;
  const [seances, series] = await Promise.all([allSessions(), allSets()]);
  return {
    cycle,
    programme,
    pauses,
    planifiees: schedule(cycle.startDate, programme, pauses),
    etat: etatDesSeances(seances, series),
  };
}

/** La reprise à proposer aujourd'hui, ou `null` (§3). */
export async function repriseDuJour(todayIso: string): Promise<Reprise | null> {
  const c = await calendrierDuCycle();
  return c === null ? null : repriseProposee(c.planifiees, todayIso, c.etat);
}

/**
 * « Reprendre où j'en étais » : une pause de N semaines entières avant la
 * séance de reprise. Les séances commencées gardent leur date ; les lignes
 * déjà créées après la reprise sont recalées.
 */
export async function reprendreOuJEnEtais(todayIso: string): Promise<PauseCalendrier | null> {
  const c = await calendrierDuCycle();
  if (c === null || c.cycle.id === undefined) return null;
  const reprise = repriseProposee(c.planifiees, todayIso, c.etat);
  if (reprise === null) return null;
  const pause = pauseDeReprise(reprise, todayIso);
  await db.cycles.update(c.cycle.id, { pauses: [...c.pauses, pause] });
  await realignScheduleDates(c.cycle.startDate);
  return pause;
}

/**
 * « Continuer au calendrier » : les séances passées depuis la séance de
 * reprise sont marquées « non faites ». Rien n'est effacé, et le geste se
 * défait séance par séance, comme toujours. Rend leur nombre.
 */
export async function continuerAuCalendrier(todayIso: string): Promise<number> {
  const c = await calendrierDuCycle();
  if (c === null) return 0;
  const reprise = repriseProposee(c.planifiees, todayIso, c.etat);
  if (reprise === null) return 0;
  for (const s of reprise.passees) {
    const row = await ensureSession(s.week as WeekIndex, s.day, s.date);
    if (row.id !== undefined) await updateSession(row.id, { status: 'skipped' });
  }
  return reprise.passees.length;
}

/** La pause qu'on peut encore retirer (§4), ou `null`. */
export async function pauseARetirer(): Promise<PauseCalendrier | null> {
  const c = await calendrierDuCycle();
  return c === null ? null : pauseRetirable(c.pauses, c.etat);
}

/**
 * Retire la DERNIÈRE pause, tant que sa séance de reprise n'est pas
 * commencée. Refusé sinon, sans rien changer.
 */
export async function retirerDernierePause(): Promise<boolean> {
  const c = await calendrierDuCycle();
  if (c === null || c.cycle.id === undefined) return false;
  if (pauseRetirable(c.pauses, c.etat) === null) return false;
  const reste = c.pauses.slice(0, -1);
  await db.cycles.update(c.cycle.id, { pauses: reste.length > 0 ? reste : undefined });
  await realignScheduleDates(c.cycle.startDate);
  return true;
}

/** « Non faite » depuis la liste des séances en retard : le geste de la séance. */
export async function marquerNonFaite(s: ScheduledSession): Promise<void> {
  const row = await ensureSession(s.week as WeekIndex, s.day, s.date);
  if (row.id !== undefined) await updateSession(row.id, { status: 'skipped' });
}
