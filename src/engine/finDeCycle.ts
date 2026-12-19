/**
 * La fin d'un cycle (`regles-fin-de-cycle.md`, lot 1 VALIDÉ le 19 décembre).
 * Pur : aucun React, aucune base.
 *
 * Deux choses :
 * - QUAND un cycle peut se clore (§1) : à la dernière séance du programme, ou
 *   par le bouton quand le calendrier est arrivé au bout ;
 * - CE QUE DIT l'écran « Cycle terminé » (§4) : trois chiffres, puis, pour
 *   POWER, l'avant · après et l'axe d'amélioration — lus dans le bilan de la
 *   semaine 12 (`engine/bilanS12.ts`), jamais recalculés ici.
 */

import {
  PART_DE_LA_BARRE,
  PART_MINIMALE_DES_SEANCES,
  PROGRAMMES_A_COMBINE_FINAL,
  TEXTES_FIN_DE_CYCLE as T,
} from '../data/finDeCycle';
import { CIBLES_S12, TEXTES_BILAN_S12, UN_RM_S12 } from '../data/bilanS12';
import type { DayIndex } from '../data/types';
import type { StructureProgramme } from '../programmes/types';
import { valeur, type BilanS12, type LigneBilanS12, type VerdictS12 } from './bilanS12';
import { humanDateShort, locateToday, type PauseCalendrier } from './calendar';
import { fr } from './format';
import { tonnage, type SerieProgres, type UniteParDefaut } from './progres';
import { regularite, tousLesRecords } from './progresCommun';

/**
 * LADIES n'a pas de dates : son cycle se clôt seul, quand plus aucune séance
 * n'attend ET que ses 80 % y sont (§8.4).
 */
export const PROGRAMME_LADIES = 'femmes8';

// ------------------------------------------------------------ §1 la clôture --

/** La dernière séance du programme : dernière semaine, dernier jour. */
export function derniereSeance(prog: StructureProgramme): { week: number; day: DayIndex } | null {
  const semaines = [...prog.semaines].sort((a, b) => b - a);
  for (const week of semaines) {
    const jours = prog.joursDeLaSemaine(week);
    if (jours.length > 0) return { week, day: Math.max(...jours) as DayIndex };
  }
  return null;
}

export function estLaDerniereSeance(prog: StructureProgramme, week: number, day: number): boolean {
  const d = derniereSeance(prog);
  return d !== null && d.week === week && d.day === day;
}

/** Le calendrier est arrivé au bout : la date de sa dernière séance est passée. */
export function calendrierFini(
  startDate: string,
  todayIso: string,
  prog: StructureProgramme,
  pauses?: readonly PauseCalendrier[],
): boolean {
  return locateToday(startDate, todayIso, prog, pauses)?.kind === 'finished';
}

/** Ce que la clôture lit d'un cycle. */
export interface CycleAClore {
  programmeId: string;
  statut: string;
  startDate: string;
  pauses?: readonly PauseCalendrier[];
}

/**
 * Les cycles qui se closent PAR UN GESTE (dernière séance, carte « Clore ce
 * cycle ») : en cours, et jamais LADIES, qui se clôt seule (§8.4).
 */
export function seClot(cycle: Pick<CycleAClore, 'programmeId' | 'statut'>): boolean {
  return cycle.statut === 'en-cours' && cycle.programmeId !== PROGRAMME_LADIES;
}

/**
 * §1.2, cas 2 — le cycle est ARRIVÉ AU BOUT : encore en cours, et soit la date
 * de sa dernière séance est passée, soit cette dernière séance est faite.
 * C'est ce qui fait paraître la carte (§2) ; ce qu'elle propose dépend des
 * conditions (`conditionsDeFin`).
 */
export function arriveAuBout(
  cycle: CycleAClore,
  todayIso: string,
  prog: StructureProgramme,
  seances: readonly SeanceDuCycle[],
): boolean {
  if (!seClot(cycle)) return false;
  if (calendrierFini(cycle.startDate, todayIso, prog, cycle.pauses)) return true;
  const d = derniereSeance(prog);
  return (
    d !== null && seances.some((s) => s.status === 'done' && s.week === d.week && s.day === d.day)
  );
}

// ------------------------------------------- §1.1 les conditions pour terminer --

/** Ce que les conditions lisent d'une séance du cycle. */
export interface SeanceDuCycle {
  week: number;
  day?: number;
  status: string;
}

/** Faites / prévues, comme le Progrès : jamais plus de faites que de prévues. */
function seancesDuProgramme(
  prog: StructureProgramme,
  seances: readonly SeanceDuCycle[],
): { faites: number; prevues: number } {
  const r = regularite(
    prog.semaines.map((week) => ({ week, prevues: prog.joursDeLaSemaine(week).length })),
    seances.filter((s) => s.status === 'done'),
  );
  return { faites: r.faites, prevues: r.prevues };
}

/** Le minimum de séances : 80 % des prévues, arrondi VERS LE HAUT. */
export function minimumDeSeances(prevues: number): number {
  return Math.ceil((prevues * PART_MINIMALE_DES_SEANCES) / 100);
}

/** Les mouvements principaux du combine final : les cinq 1RM de la semaine 12. */
export function testsPrincipaux(programmeId: string): { id: string; libelle: string }[] {
  if (!PROGRAMMES_A_COMBINE_FINAL.includes(programmeId)) return [];
  return UN_RM_S12.map((id) => ({
    id,
    libelle: CIBLES_S12.find((c) => c.id === id)?.libelle ?? id,
  }));
}

export interface ConditionsDeFin {
  faites: number;
  prevues: number;
  /** Le nombre de séances faites qu'il faut au moins. */
  minimum: number;
  seancesOk: boolean;
  /** Les 1RM du combine final sans mesure, par leur nom ; vide sans combine final. */
  testsManquants: string[];
  /** Les DEUX conditions sont remplies : le cycle peut se terminer. */
  remplies: boolean;
}

/** §1.1 — les deux conditions, lues sur les séances et le combine final du cycle. */
export function conditionsDeFin(entree: {
  prog: StructureProgramme;
  programmeId: string;
  seances: readonly SeanceDuCycle[];
  /** Les mesures de la semaine 12 ; `null` si rien n'est saisi. */
  combineFinal: Record<string, number | null> | null;
}): ConditionsDeFin {
  const { faites, prevues } = seancesDuProgramme(entree.prog, entree.seances);
  const minimum = minimumDeSeances(prevues);
  const seancesOk = faites >= minimum;
  const testsManquants = testsPrincipaux(entree.programmeId)
    .filter((t) => valeur(entree.combineFinal, t.id) === null)
    .map((t) => t.libelle);
  return {
    faites,
    prevues,
    minimum,
    seancesOk,
    testsManquants,
    remplies: seancesOk && testsManquants.length === 0,
  };
}

/**
 * §8.4 — LADIES : 24 séances « faites » sur 30 (« non faite » ne compte pas),
 * pas de combine. `faites` et `total` sont ceux de son avancement.
 */
export function conditionsLadies(av: { faites: number; total: number }): ConditionsDeFin {
  const minimum = minimumDeSeances(av.total);
  const seancesOk = av.faites >= minimum;
  return {
    faites: av.faites,
    prevues: av.total,
    minimum,
    seancesOk,
    testsManquants: [],
    remplies: seancesOk,
  };
}

/** « 41 séances faites sur 65 : il en faut 52. » */
export function phraseSeancesManquantes(c: ConditionsDeFin): string {
  return `${c.faites} ${c.faites > 1 ? T.seancesFaitesSur : T.seanceFaiteSur} ${c.prevues} : ${T.ilEnFaut} ${c.minimum}.`;
}

/** « Combine final à mesurer : Deadlift 1RM, Push Press 1RM. » */
export function phraseTestsManquants(c: ConditionsDeFin): string {
  return `${T.combineAMesurer} ${c.testsManquants.join(', ')}.`;
}

/** §3 — l'écran « Cycle terminé » existe : cycle TERMINÉ, hors LADIES (lot 2). */
export function aUnBilanDeFin(cycle: Pick<CycleAClore, 'statut'>): boolean {
  return cycle.statut === 'termine';
}

// ------------------------------------------------------------ §4.1 féliciter --

/** « 12 semaines bouclées. » — la durée du programme. */
export function dureeBouclee(semaines: number): string {
  return semaines === 1 ? `1 ${T.semaineBouclee}` : `${semaines} ${T.semainesBouclees}`;
}

/** « Du 28 septembre au 20 décembre. » — `null` sans l'une des deux dates. */
export function phraseDates(debut: string, fin: string): string | null {
  if (debut === '' || fin === '') return null;
  return `Du ${humanDateShort(debut)} au ${humanDateShort(fin)}.`;
}

// ------------------------------------------------------- §4.2 les chiffres --

export interface ChiffresDuCycle {
  faites: number;
  prevues: number;
  records: number;
  /** Tonnage en kilos ; 0 = aucune série chargée. */
  tonnageKg: number;
}

export function chiffresDuCycle(entree: {
  prog: StructureProgramme;
  cycleId: number;
  /** Les séances du cycle. */
  seances: readonly { week: number; status: string }[];
  /** Les séries du cycle. */
  series: readonly SerieProgres[];
  /** Toutes les séries du téléphone : un record se juge sur tout l'historique. */
  toutes: readonly SerieProgres[];
  uniteParDefaut?: UniteParDefaut;
}): ChiffresDuCycle {
  const r = seancesDuProgramme(entree.prog, entree.seances);
  return {
    faites: r.faites,
    prevues: r.prevues,
    records: tousLesRecords(entree.toutes, entree.uniteParDefaut).filter(
      (x) => x.serie.cycleId === entree.cycleId,
    ).length,
    tonnageKg: tonnage(entree.series),
  };
}

/**
 * Le tonnage tel qu'il s'écrit : en tonnes (une décimale sous 10 t, entier
 * au-delà), en kilos sous une tonne. `null` sans série chargée : jamais « 0 ».
 */
export function tonnageEcrit(kg: number): { valeur: string; unite: 'kg' | 't' } | null {
  if (!(kg > 0)) return null;
  if (kg < 1000) return { valeur: String(Math.round(kg)), unite: 'kg' };
  const t = kg / 1000;
  return { valeur: t < 10 ? fr(Math.round(t * 10) / 10) : String(Math.round(t)), unite: 't' };
}

// ------------------------------------------------ §4.3 l'avant · après POWER --

export interface LigneAvantApres {
  id: string;
  libelle: string;
  /** « +10 % » ; `null` sans les deux mesures. */
  ecart: string | null;
  /** « 100 kg → 110 kg », ou « non mesuré S0 ». */
  mesures: string;
  verdict: VerdictS12 | null;
  /** Le verdict en mots, sinon ce que dit le bilan (« non mesuré », « pas de cible »…). */
  etiquette: string;
  sens: 'progres' | 'recul' | 'egal' | null;
  /** En % de la largeur : la part de la plus petite mesure, puis le segment d'écart. */
  barre: { base: number; ecart: number } | null;
}

/** Au sprint, un chiffre plus petit est un progrès. */
const plusCourtEstMieux = (id: string) => id.startsWith('test-sprint');

function ligneAvantApres(l: LigneBilanS12): LigneAvantApres {
  const deux = l.depart !== null && l.arrivee !== null;
  let sens: LigneAvantApres['sens'] = null;
  let barre: LigneAvantApres['barre'] = null;
  if (deux) {
    const d = l.depart as number;
    const a = l.arrivee as number;
    const mieux = plusCourtEstMieux(l.id) ? a < d : a > d;
    sens = a === d ? 'egal' : mieux ? 'progres' : 'recul';
    const base = (Math.min(d, a) / Math.max(d, a)) * PART_DE_LA_BARRE;
    barre = { base, ecart: PART_DE_LA_BARRE - base };
  }
  return {
    id: l.id,
    libelle: l.libelle,
    ecart: l.ecart,
    mesures: l.mesures,
    verdict: l.verdict,
    etiquette: l.verdict !== null ? TEXTES_BILAN_S12.verdicts[l.verdict] : (l.note ?? ''),
    sens,
    barre,
  };
}

/**
 * Les lignes de l'avant · après : chaque test qui a AU MOINS une mesure, dans
 * l'ordre du tableau des qualités, puis les sprints. Les tests sans aucune
 * mesure sont NOMMÉS à part, jamais retirés en silence.
 */
export function avantApres(b: BilanS12): { lignes: LigneAvantApres[]; nonMesures: string[] } {
  const toutes = [...b.qualites.flatMap((q) => q.lignes), ...b.indicateurs];
  const mesuree = (l: LigneBilanS12) => l.depart !== null || l.arrivee !== null;
  return {
    lignes: toutes.filter(mesuree).map(ligneAvantApres),
    nonMesures: toutes.filter((l) => !mesuree(l)).map((l) => l.libelle),
  };
}

// --------------------------------------------- §4.4 l'axe d'amélioration --

export interface AxeAmelioration {
  qualite: string;
  /** « Broad Jump : +3,3 %, sous la cible (+5 à 8 %). » */
  tests: string[];
}

/** Les qualités « À travailler » du bilan, dans l'ordre de son tableau. */
export function axesAmelioration(b: BilanS12): AxeAmelioration[] {
  return b.qualites
    .filter((q) => q.enRetard)
    .map((q) => ({
      qualite: q.nom,
      tests: q.lignes
        .filter((l) => l.verdict === 'sous')
        .map((l) => `${l.libelle} : ${l.ecart ?? ''}, ${T.sousLaCible} (${l.cible ?? ''}).`),
    }));
}
