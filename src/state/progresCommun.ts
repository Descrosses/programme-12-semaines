/**
 * Les données de l'écran Progrès commun (`regles-progres.md` §4), lues en
 * base. Lecture seule : rien n'est écrit, rien ne part du téléphone.
 *
 * - régularité et tonnage : le cycle ACTIF, semaine par semaine ;
 * - records et historique d'un exercice : TOUT l'historique du téléphone,
 *   cycles terminés et arrêtés compris (§1).
 */
import { db } from '../db/db';
import { allSessions, allSets, tousLesCycles, toutesLesSeries } from '../db/repo';
import { WEEK_DAYS } from '../data/femmes/programme';
import { WEEKS } from '../data/femmes/types';
import { EXERCISES as EXERCICES_FEMMES } from '../data/femmes/exercises';
import { seriesFemmes } from '../engine/femmes/progres';
import type { RecordSeance, SerieProgres } from '../engine/progres';
import {
  exercicesSuivis,
  regularite,
  tonnageParSemaine,
  tousLesRecords,
  type Regularite,
} from '../engine/progresCommun';
import { nomsDesExercices } from '../programmes/nomsExercices';
import { modulePourCycle } from '../programmes/registre';
import type { ModuleProgramme } from '../programmes/types';
import { uniteParDefaut } from './recordsSeance';

export interface DonneesProgres {
  regularite: Regularite;
  /** Tous les records, du plus récent au plus ancien. */
  records: RecordSeance[];
  /** Les exercices qu'on peut choisir, le plus récemment fait d'abord. */
  suivis: { exerciseId: string; seances: number; dernier: number }[];
  /** Toutes les séries du téléphone (pour l'historique d'un exercice). */
  toutes: readonly SerieProgres[];
  tonnage: { week: number; kg: number }[];
  nom: (exerciseId: string) => string;
}

export async function chargerProgresCommun(programme: ModuleProgramme): Promise<DonneesProgres> {
  const [toutes, duCycle, seances, cycles, ajoutes] = await Promise.all([
    toutesLesSeries(),
    allSets(),
    allSessions(),
    tousLesCycles(),
    db.sessionExercises.toArray(),
  ]);
  const semaines = [...programme.semaines];
  // Les noms : ceux des programmes que le téléphone a suivis, pas d'un seul.
  const modules = [...new Set(cycles.map((c) => c.programmeId))].map((id) => modulePourCycle(id));
  return {
    regularite: regularite(
      semaines.map((week) => ({ week, prevues: programme.joursDeLaSemaine(week).length })),
      seances.filter((s) => s.status === 'done'),
    ),
    records: tousLesRecords(toutes, uniteParDefaut),
    suivis: exercicesSuivis(toutes, uniteParDefaut),
    toutes,
    // Jusqu'à la dernière semaine travaillée : les semaines à venir ne sont
    // pas des trous, elles n'ont pas de barre.
    tonnage: tonnageParSemaine(
      semaines.filter((w) => w <= Math.max(-1, ...duCycle.map((s) => s.week))),
      duCycle,
    ),
    nom: nomsDesExercices(modules, ajoutes),
  };
}

/**
 * LADIES : les mêmes quatre blocs, sur ses séances à elle (`femmesSeances`,
 * traduites par `seriesFemmes`). Régularité et tonnage sur le cycle actif,
 * records et historique sur toutes les séances LADIES du téléphone.
 */
export async function chargerProgresFemmes(cycleId: number): Promise<DonneesProgres> {
  const seances = await db.femmesSeances.toArray();
  const duCycle = seances.filter((s) => s.cycleId === cycleId);
  const toutes = seriesFemmes(seances);
  const seriesDuCycle = seriesFemmes(duCycle);
  const semaines = [...WEEKS];
  return {
    regularite: regularite(
      semaines.map((week) => ({ week, prevues: WEEK_DAYS[week].length })),
      duCycle.filter((s) => s.terminee).map((s) => ({ week: s.semaine })),
    ),
    records: tousLesRecords(toutes),
    suivis: exercicesSuivis(toutes),
    toutes,
    tonnage: tonnageParSemaine(
      semaines.filter((w) => w <= Math.max(-1, ...seriesDuCycle.map((x) => x.week))),
      seriesDuCycle,
    ),
    nom: (id) => EXERCICES_FEMMES[id]?.name ?? id,
  };
}
