/**
 * La fin d'un cycle en base (`regles-fin-de-cycle.md` §1 à §3, lot 1 VALIDÉ
 * le 19 décembre).
 *
 * Sous POWER, MASS et les programmes importés, rien ne faisait jamais passer
 * un cycle à « terminé » : seule LADIES appelait `terminerCycle`. Les gestes
 * d'ici le font, dans les deux cas du §1 et eux seuls. Chaque geste RELIT la
 * base avant d'écrire : un cycle déjà terminé, arrêté ou prévu n'est jamais
 * réécrit (sa date de fin ne bouge pas).
 */

import { db, type CombineRow, type CycleRow, type SessionRow, type SetRow } from './db';
import { cycleActif, tousLesCycles } from './repo';
import { aUnBilanDeFin, boutonClore, estLaDerniereSeance, seClot } from '../engine/finDeCycle';
import { moduleDuCycle } from '../programmes/registre';

const aujourdhui = () => new Date().toISOString().slice(0, 10);

/**
 * Clôt un cycle EN COURS : « terminé », date de fin = le jour de la clôture.
 * Rien n'est effacé, le programme affiché ne change pas. `true` s'il vient de
 * se clore ; `false` s'il n'y avait rien à clore (introuvable, déjà terminé,
 * arrêté, prévu, LADIES).
 */
export async function cloreCycle(id: number, dateFin?: string): Promise<boolean> {
  return db.transaction('rw', db.cycles, async () => {
    const cycle = await db.cycles.get(id);
    if (!cycle || !seClot(cycle)) return false;
    await db.cycles.update(id, { statut: 'termine', endedAt: dateFin ?? aujourdhui() });
    return true;
  });
}

/**
 * §1, cas 1 — juste après « Séance terminée » : si c'était la DERNIÈRE séance
 * du programme affiché, son cycle se clôt. Rend le numéro du cycle qui vient
 * de se clore, sinon `null`.
 */
export async function cloreApresSeance(week: number, day: number): Promise<number | null> {
  const cycle = await cycleActif();
  if (!cycle || cycle.id === undefined || !seClot(cycle)) return null;
  if (!estLaDerniereSeance(moduleDuCycle(cycle), week, day)) return null;
  return (await cloreCycle(cycle.id)) ? cycle.id : null;
}

/**
 * §2 — les cycles qui proposent « Clore » : en cours, calendrier arrivé au
 * bout, programme affiché ou non. Lecture seule.
 */
export async function cyclesAClore(todayIso: string = aujourdhui()): Promise<CycleRow[]> {
  const tous = await tousLesCycles();
  return tous.filter((c) => c.id !== undefined && boutonClore(c, todayIso, moduleDuCycle(c)));
}

/** Un cycle par son numéro, affiché ou non. Lecture seule. */
export async function cycleParId(id: number): Promise<CycleRow | null> {
  return (await db.cycles.get(id)) ?? null;
}

/** Ce que l'écran « Cycle terminé » lit, pour UN cycle, affiché ou non. */
export interface DonneesFinDeCycle {
  cycle: CycleRow;
  /** Ce cycle est le programme affiché. */
  actif: boolean;
  seances: SessionRow[];
  series: SetRow[];
  /** Toutes les séries du téléphone : un record se juge sur tout l'historique. */
  toutes: SetRow[];
  combines: CombineRow[];
}

/** `null` : cycle introuvable, ou sans écran « Cycle terminé » (§3). Lecture seule. */
export async function lireFinDeCycle(id: number): Promise<DonneesFinDeCycle | null> {
  const cycle = await db.cycles.get(id);
  if (!cycle || !aUnBilanDeFin(cycle)) return null;
  const [actif, seances, series, toutes, combines] = await Promise.all([
    cycleActif(),
    db.sessions.where('cycleId').equals(id).toArray(),
    db.sets.where('cycleId').equals(id).toArray(),
    db.sets.toArray(),
    db.combines.where('cycleId').equals(id).toArray(),
  ]);
  return { cycle, actif: actif?.id === id, seances, series, toutes, combines };
}
