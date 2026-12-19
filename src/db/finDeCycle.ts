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

import {
  db,
  type CombineRow,
  type CycleRow,
  type FemmesSeanceRow,
  type SessionRow,
  type SetRow,
} from './db';
import { cycleActif, tousLesCycles } from './repo';
import {
  PROGRAMME_LADIES,
  aUnBilanDeFin,
  arriveAuBout,
  conditionsDeFin,
  conditionsLadies,
  estLaDerniereSeance,
  seClot,
  type ConditionsDeFin,
} from '../engine/finDeCycle';
import { WEEKS as SEMAINES_LADIES } from '../data/femmes/types';
import { avancement } from '../engine/femmes/avancement';
import { moduleDuCycle } from '../programmes/registre';

const aujourdhui = () => new Date().toISOString().slice(0, 10);

const estLadies = (cycle: Pick<CycleRow, 'programmeId'>) => cycle.programmeId === PROGRAMME_LADIES;

/**
 * Les séances et le combine final d'un cycle, tels que la base les porte.
 *
 * LADIES (§8.4) : ses séances vivent dans `femmesSeances` ; 24 « faites » sur
 * 30, pas de combine. `ladiesAuBout` : plus aucune de ses séances n'attend
 * (faites ou « non faites »).
 */
async function lireConditions(cycle: CycleRow): Promise<{
  seances: SessionRow[];
  conditions: ConditionsDeFin;
  ladiesAuBout?: boolean;
}> {
  const id = cycle.id as number;
  if (estLadies(cycle)) {
    const av = avancement(await db.femmesSeances.where('cycleId').equals(id).toArray());
    return { seances: [], conditions: conditionsLadies(av), ladiesAuBout: av.termine };
  }
  const [seances, final] = await Promise.all([
    db.sessions.where('cycleId').equals(id).toArray(),
    db.combines.where('[cycleId+phase]').equals([id, 'final']).first(),
  ]);
  return {
    seances,
    conditions: conditionsDeFin({
      prog: moduleDuCycle(cycle),
      programmeId: cycle.programmeId,
      seances,
      combineFinal: final?.metrics ?? null,
    }),
  };
}

/**
 * Clôt un cycle EN COURS : « terminé », date de fin = le jour de la clôture.
 * Rien n'est effacé, le programme affiché ne change pas. `true` s'il vient de
 * se clore ; `false` s'il n'y avait rien à clore (introuvable, déjà terminé,
 * arrêté, prévu) ou si les DEUX conditions du §1.1 ne sont pas remplies (80 %
 * des séances, combine final) — relues ici, dans la même transaction : aucun
 * écran ne peut clore un cycle qui ne les tient pas.
 *
 * LADIES (§8.4) : en plus de ses 24 séances, plus AUCUNE séance ne doit
 * attendre — c'est ce geste que sa clôture automatique appelle.
 */
export async function cloreCycle(id: number, dateFin?: string): Promise<boolean> {
  const tables = [db.cycles, db.sessions, db.combines, db.femmesSeances];
  return db.transaction('rw', tables, async () => {
    const cycle = await db.cycles.get(id);
    if (!cycle || cycle.statut !== 'en-cours') return false;
    const lu = await lireConditions(cycle);
    if (!lu.conditions.remplies) return false;
    if (estLadies(cycle) && lu.ladiesAuBout !== true) return false;
    await db.cycles.update(id, { statut: 'termine', endedAt: dateFin ?? aujourdhui() });
    return true;
  });
}

/**
 * §1.3 — « Arrêter ce cycle » : un cycle EN COURS passe à « arrêté », date de
 * fin = le jour de l'arrêt. Rien n'est effacé, le programme affiché ne change
 * pas. Jamais « terminé » : un cycle arrêté n'ouvre pas l'étape suivante.
 * `true` s'il vient d'être arrêté. Tous les programmes, LADIES comprise (§8.4).
 */
export async function arreterCycle(id: number, dateFin?: string): Promise<boolean> {
  return db.transaction('rw', db.cycles, async () => {
    const cycle = await db.cycles.get(id);
    if (!cycle || cycle.statut !== 'en-cours') return false;
    await db.cycles.update(id, { statut: 'arrete', endedAt: dateFin ?? aujourdhui() });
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

/** Un cycle arrivé au bout, et ce que disent ses conditions (§1.1). */
export interface CycleAuBout {
  cycle: CycleRow;
  conditions: ConditionsDeFin;
  /** La durée du programme, en semaines (LADIES : la sienne, pas celle d'un module). */
  semaines: number;
}

/**
 * §2 — les cycles ARRIVÉS AU BOUT : en cours, date de la dernière séance
 * passée ou dernière séance faite, programme affiché ou non. Chacun vient
 * avec ses conditions : remplies, la carte propose de clore ; sinon elle dit
 * ce qui manque. Lecture seule.
 *
 * LADIES (§8.4) n'a pas de dates : son cycle est « au bout » quand plus aucune
 * séance n'attend. S'il est encore en cours, c'est que ses 24 séances n'y
 * sont pas — sa clôture, elle, est automatique.
 */
export async function cyclesAuBout(todayIso: string = aujourdhui()): Promise<CycleAuBout[]> {
  const tous = await tousLesCycles();
  const sortie: CycleAuBout[] = [];
  for (const cycle of tous) {
    if (cycle.id === undefined || cycle.statut !== 'en-cours') continue;
    const { seances, conditions, ladiesAuBout } = await lireConditions(cycle);
    if (estLadies(cycle)) {
      if (ladiesAuBout === true) {
        sortie.push({ cycle, conditions, semaines: SEMAINES_LADIES.length });
      }
      continue;
    }
    const module = moduleDuCycle(cycle);
    if (arriveAuBout(cycle, todayIso, module, seances)) {
      sortie.push({ cycle, conditions, semaines: module.dureeSemaines });
    }
  }
  return sortie;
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
  /** Les exercices ajoutés ou remplacés à la main dans ce cycle : leur nom figé. */
  ajoutes: { exerciseId: string; name: string }[];
  /** LADIES seulement : ses séances (`femmesSeances`), du cycle et de tout le téléphone. */
  femmes?: { duCycle: FemmesSeanceRow[]; toutes: FemmesSeanceRow[] };
}

/** `null` : cycle introuvable, ou sans écran « Cycle terminé » (§3). Lecture seule. */
export async function lireFinDeCycle(id: number): Promise<DonneesFinDeCycle | null> {
  const cycle = await db.cycles.get(id);
  if (!cycle || !aUnBilanDeFin(cycle)) return null;
  const [actif, seances, series, toutes, combines, ajoutes] = await Promise.all([
    cycleActif(),
    db.sessions.where('cycleId').equals(id).toArray(),
    db.sets.where('cycleId').equals(id).toArray(),
    db.sets.toArray(),
    db.combines.where('cycleId').equals(id).toArray(),
    db.sessionExercises.where('cycleId').equals(id).toArray(),
  ]);
  const base = { cycle, actif: actif?.id === id, seances, series, toutes, combines, ajoutes };
  if (!estLadies(cycle)) return base;
  const femmes = await db.femmesSeances.toArray();
  return { ...base, femmes: { duCycle: femmes.filter((s) => s.cycleId === id), toutes: femmes } };
}
