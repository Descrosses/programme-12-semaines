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

import { PART_DE_LA_BARRE, TEXTES_FIN_DE_CYCLE as T } from '../data/finDeCycle';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import type { DayIndex } from '../data/types';
import type { StructureProgramme } from '../programmes/types';
import type { BilanS12, LigneBilanS12, VerdictS12 } from './bilanS12';
import { humanDateShort, locateToday, type PauseCalendrier } from './calendar';
import { fr } from './format';
import { tonnage, type SerieProgres, type UniteParDefaut } from './progres';
import { regularite, tousLesRecords } from './progresCommun';

/** LADIES se clôt seule, quand plus aucune séance n'attend (§1). */
const PROGRAMME_LADIES = 'femmes8';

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

/** Seul un cycle « en cours » se clôt ; jamais LADIES, qui se clôt seule. */
export function seClot(cycle: Pick<CycleAClore, 'programmeId' | 'statut'>): boolean {
  return cycle.statut === 'en-cours' && cycle.programmeId !== PROGRAMME_LADIES;
}

/** §1, cas 2 — le bouton « Clore » : cycle en cours, calendrier arrivé au bout. */
export function boutonClore(
  cycle: CycleAClore,
  todayIso: string,
  prog: StructureProgramme,
): boolean {
  return seClot(cycle) && calendrierFini(cycle.startDate, todayIso, prog, cycle.pauses);
}

/** §3 — l'écran « Cycle terminé » existe : cycle TERMINÉ, hors LADIES (lot 2). */
export function aUnBilanDeFin(cycle: Pick<CycleAClore, 'programmeId' | 'statut'>): boolean {
  return cycle.statut === 'termine' && cycle.programmeId !== PROGRAMME_LADIES;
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
  const r = regularite(
    entree.prog.semaines.map((week) => ({
      week,
      prevues: entree.prog.joursDeLaSemaine(week).length,
    })),
    entree.seances.filter((s) => s.status === 'done'),
  );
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
