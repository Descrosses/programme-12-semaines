/**
 * Le bilan de fin de cycle POWER (`regles-bilan-s12.md`, VALIDÉ le 6
 * décembre, lot 1). Pur : aucun React, aucune base.
 *
 * Il LIT les deux combines du cycle (initial et semaine 12) contre les
 * fourchettes du §13 — rien de plus :
 * - trois verdicts, jamais une note, bornes comprises ; l'écart est arrondi
 *   au dixième et c'est ce chiffre-là qui est jugé (le verdict ne contredit
 *   jamais le nombre affiché) ;
 * - une mesure absente : « non mesuré », aucun verdict ;
 * - le sprint n'a jamais de verdict : c'est un indicateur (§13) ;
 * - deux constats seulement, ceux que le §13 écrit ;
 * - les qualités « en retard » sont NOMMÉES dans l'ordre du tableau, jamais
 *   classées par une formule.
 * Rien n'est enregistré : le bilan se recalcule sur les mesures.
 */

import {
  CIBLES_S12,
  QUALITES_S12,
  SAUTS_S12,
  SPRINT_INDICATEUR,
  TEXTES_BILAN_S12,
  UN_RM_S12,
  type CibleS12,
} from '../data/bilanS12';
import { fr } from './format';

export type VerdictS12 = 'sous' | 'dans' | 'au-dessus';

type Mesures = Readonly<Record<string, number | null | undefined>> | null;

export interface LigneBilanS12 {
  id: string;
  libelle: string;
  /** « 100 kg → 110 kg », « non mesuré » s'il manque une des deux mesures. */
  mesures: string;
  /** « +10 % », « +5 cm », « −0,05 s » ; `null` sans les deux mesures. */
  ecart: string | null;
  /** « +7 à 11 % » ; `null` sans cible. */
  cible: string | null;
  /** `null` : non mesuré, sans cible, ou indicateur. */
  verdict: VerdictS12 | null;
  /** Ce qui s'écrit à la place du verdict quand il n'y en a pas. */
  note: string | null;
  /** Les deux mesures en nombres (`null` : absente) — pour la barre de fin de cycle. */
  depart: number | null;
  arrivee: number | null;
}

export interface QualiteS12 {
  nom: string;
  lignes: LigneBilanS12[];
  /** Au moins un test SOUS la cible (§3). */
  enRetard: boolean;
}

export interface BilanS12 {
  qualites: QualiteS12[];
  /** Les sprints : écart dit, jamais de verdict. */
  indicateurs: LigneBilanS12[];
  /** Les noms des qualités en retard, dans l'ordre du tableau du §3. */
  retards: string[];
  /** Au moins un test a un verdict : sinon, rien à lire contre les cibles. */
  aDesVerdicts: boolean;
  /** Les constats du §2 qui s'appliquent (zéro, un ou deux). */
  constats: string[];
}

/** Une mesure utilisable : un nombre fini, strictement positif. */
/** Une mesure réellement saisie : un nombre positif. Sinon `null`, jamais 0. */
export function valeur(m: Mesures, id: string): number | null {
  const v = m?.[id];
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
}

const dixieme = (x: number) => Math.round(x * 10) / 10;
const signe = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '±');

/** L'écart jugé : en % du S0, ou en cm, arrondi au dixième. */
function ecartJuge(c: CibleS12, depart: number, arrivee: number): number {
  return dixieme(c.unite === 'cm' ? arrivee - depart : ((arrivee - depart) / depart) * 100);
}

/** §1 — Le verdict, bornes comprises. */
export function verdictS12(c: CibleS12, depart: number, arrivee: number): VerdictS12 {
  const e = ecartJuge(c, depart, arrivee);
  return e < c.min ? 'sous' : e > c.max ? 'au-dessus' : 'dans';
}

const UNITES: Readonly<Record<string, { unite: string; prefixe: string }>> = {
  'test-squat-1rm': { unite: 'kg', prefixe: '' },
  'test-bench-1rm': { unite: 'kg', prefixe: '' },
  'test-deadlift-1rm': { unite: 'kg', prefixe: '' },
  'test-weighted-pullup-1rm': { unite: 'kg', prefixe: '+' },
  'test-push-press-1rm': { unite: 'kg', prefixe: '' },
  'test-strict-pullup-max': { unite: 'reps', prefixe: '' },
  'test-broad-jump': { unite: 'cm', prefixe: '' },
  'test-vertical-jump': { unite: 'cm', prefixe: '' },
  'test-ab-wheel-max': { unite: 'reps', prefixe: '' },
  'test-leg-raise-max': { unite: 'reps', prefixe: '' },
  'test-sprint-10m': { unite: 's', prefixe: '' },
  'test-sprint-20m': { unite: 's', prefixe: '' },
};

const LIBELLES_SANS_CIBLE: Readonly<Record<string, string>> = {
  'test-leg-raise-max': 'Hanging Leg Raise',
  'test-sprint-20m': 'Sprint 20 m',
  'test-sprint-10m': 'Sprint 10 m',
};

function mesuresTexte(id: string, depart: number | null, arrivee: number | null): string {
  if (depart === null || arrivee === null) {
    const manque = [depart === null ? 'S0' : null, arrivee === null ? 'S12' : null]
      .filter(Boolean)
      .join(' et ');
    return `${TEXTES_BILAN_S12.nonMesure} ${manque}`;
  }
  const u = UNITES[id] ?? { unite: '', prefixe: '' };
  const t = (v: number) => `${u.prefixe}${fr(v)} ${u.unite}`.trim();
  return `${t(depart)} → ${t(arrivee)}`;
}

function ligneAvecCible(c: CibleS12, initial: Mesures, final: Mesures): LigneBilanS12 {
  const depart = valeur(initial, c.id);
  const arrivee = valeur(final, c.id);
  const cible = `+${fr(c.min)} à ${fr(c.max)} ${c.unite === 'cm' ? 'cm' : '%'}`;
  if (depart === null || arrivee === null) {
    return {
      id: c.id,
      libelle: c.libelle,
      mesures: mesuresTexte(c.id, depart, arrivee),
      ecart: null,
      cible,
      verdict: null,
      note: TEXTES_BILAN_S12.nonMesure,
      depart,
      arrivee,
    };
  }
  const e = ecartJuge(c, depart, arrivee);
  return {
    id: c.id,
    libelle: c.libelle,
    mesures: mesuresTexte(c.id, depart, arrivee),
    ecart: `${signe(e)}${fr(Math.abs(e))} ${c.unite === 'cm' ? 'cm' : '%'}`,
    cible,
    verdict: verdictS12(c, depart, arrivee),
    note: null,
    depart,
    arrivee,
  };
}

/** Un test sans cible, ou le sprint : l'écart dans son unité, sans verdict. */
function ligneSansVerdict(
  id: string,
  initial: Mesures,
  final: Mesures,
  note: string,
): LigneBilanS12 {
  const depart = valeur(initial, id);
  const arrivee = valeur(final, id);
  const u = UNITES[id] ?? { unite: '', prefixe: '' };
  const deux = depart !== null && arrivee !== null;
  const brut = deux ? Math.round((arrivee - depart) * 100) / 100 : 0;
  return {
    id,
    libelle: LIBELLES_SANS_CIBLE[id] ?? id,
    mesures: mesuresTexte(id, depart, arrivee),
    ecart: deux ? `${signe(brut)}${fr(Math.abs(brut))} ${u.unite}` : null,
    cible: null,
    verdict: null,
    note: deux ? note : TEXTES_BILAN_S12.nonMesure,
    depart,
    arrivee,
  };
}

/** Au moins une mesure de la semaine 12 : sans elle, il n'y a pas de bilan. */
export function bilanS12Pret(final: Mesures): boolean {
  if (final === null) return false;
  return Object.keys(final).some((id) => id !== 'test-bodyweight' && valeur(final, id) !== null);
}

/**
 * §2 — Les deux constats du §13, et eux seuls.
 *
 * « Les charges ont monté » : chaque 1RM mesuré aux deux combines a
 * progressé, au moins deux. « Les sauts non » : chaque saut mesuré aux deux
 * est SOUS la cible, au moins un. Le transfert : squat, deadlift et au moins
 * un saut, tous en progrès, et un sprint 10 m qui n'est pas plus rapide.
 */
function constats(initial: Mesures, final: Mesures): string[] {
  const paire = (id: string) => {
    const d = valeur(initial, id);
    const a = valeur(final, id);
    return d === null || a === null ? null : { d, a };
  };
  const cible = (id: string) => CIBLES_S12.find((c) => c.id === id)!;
  const sortie: string[] = [];

  const rm = UN_RM_S12.map(paire).filter((p) => p !== null);
  const sauts = SAUTS_S12.map((id) => ({ id, p: paire(id) })).filter((s) => s.p !== null);
  if (
    rm.length >= 2 &&
    rm.every((p) => p.a > p.d) &&
    sauts.length >= 1 &&
    sauts.every((s) => verdictS12(cible(s.id), s.p!.d, s.p!.a) === 'sous')
  ) {
    sortie.push(TEXTES_BILAN_S12.constatForce);
  }

  const squat = paire('test-squat-1rm');
  const deadlift = paire('test-deadlift-1rm');
  const sprint = paire(SPRINT_INDICATEUR);
  if (
    squat !== null &&
    deadlift !== null &&
    squat.a > squat.d &&
    deadlift.a > deadlift.d &&
    sauts.length >= 1 &&
    sauts.every((s) => s.p!.a > s.p!.d) &&
    sprint !== null &&
    sprint.a >= sprint.d
  ) {
    sortie.push(TEXTES_BILAN_S12.constatTransfert);
  }
  return sortie;
}

/** Le bilan, ou `null` tant qu'aucune mesure de la semaine 12 n'existe. */
export function bilanS12(initial: Mesures, final: Mesures): BilanS12 | null {
  if (!bilanS12Pret(final)) return null;
  const qualites: QualiteS12[] = QUALITES_S12.map((q) => {
    const lignes = q.tests.map((id) => {
      const c = CIBLES_S12.find((x) => x.id === id);
      return c
        ? ligneAvecCible(c, initial, final)
        : ligneSansVerdict(id, initial, final, TEXTES_BILAN_S12.sansCible);
    });
    return { nom: q.nom, lignes, enRetard: lignes.some((l) => l.verdict === 'sous') };
  });
  const indicateurs = [SPRINT_INDICATEUR, 'test-sprint-20m'].map((id) =>
    ligneSansVerdict(
      id,
      initial,
      final,
      id === SPRINT_INDICATEUR ? TEXTES_BILAN_S12.indicateur : TEXTES_BILAN_S12.sansCible,
    ),
  );
  return {
    qualites,
    indicateurs,
    retards: qualites.filter((q) => q.enRetard).map((q) => q.nom),
    aDesVerdicts: qualites.some((q) => q.lignes.some((l) => l.verdict !== null)),
    constats: constats(initial, final),
  };
}
