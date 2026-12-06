/**
 * Lecture des mesures d'usage (`regles-mesures-usage.md`). Lecture seule :
 * rien n'est écrit en base. Tout le téléphone compte, tous les cycles.
 */
import { familleParId, programmeParId } from '../data/catalogue';
import { mesurerUsage, type MesuresUsage } from '../engine/mesuresUsage';
import { lireCompteurs } from '../state/mesuresUsage';
import { db } from './db';
import { cycleActif } from './repo';

/** La famille du cycle actif, jamais le nom d'un programme importé (§7, point 3). */
async function familleSuivie(): Promise<string | null> {
  const cycle = await cycleActif();
  if (cycle === null) return null;
  const def = programmeParId(cycle.programmeId);
  return def === null ? null : (familleParId(def.familleId)?.nom ?? null);
}

export async function lireMesuresUsage(maintenant: number = Date.now()): Promise<MesuresUsage> {
  const [famille, cycles, seances, series, ladies] = await Promise.all([
    familleSuivie(),
    db.cycles.toArray(),
    db.sessions.toArray(),
    db.sets.toArray(),
    db.femmesSeances.toArray(),
  ]);
  const compteurs = lireCompteurs();
  return mesurerUsage({
    famille,
    cycles: cycles
      .filter((c) => c.id !== undefined)
      .map((c) => ({ id: c.id!, statut: c.statut, createdAt: c.createdAt, endedAt: c.endedAt })),
    seances: seances
      .filter((s) => s.id !== undefined)
      .map((s) => ({
        id: s.id!,
        cycleId: s.cycleId,
        date: s.date,
        status: s.status,
        ...(s.startedAt === undefined ? {} : { startedAt: s.startedAt }),
        ...(s.finishedAt === undefined ? {} : { finishedAt: s.finishedAt }),
      })),
    series: series.map((s) => ({ sessionId: s.sessionId, doneAt: s.doneAt })),
    ladies: ladies.map((s) => ({
      cycleId: s.cycleId,
      date: s.date,
      terminee: s.terminee,
      ...(s.sautee === undefined ? {} : { sautee: s.sautee }),
      ...(s.debut === undefined ? {} : { debut: s.debut }),
    })),
    delais: compteurs.delais,
    progresOuverts: compteurs.progres,
    maintenant,
  });
}
