/**
 * « Emploi du temps alimentaire » (§1 de `regles-repas-automatiques.md`,
 * VALIDÉ le 30 novembre). Fonctions pures, heures en MINUTES depuis minuit.
 *
 * La personne pose cinq repères (lever, petit-déjeuner, déjeuner, dîner,
 * coucher) ; l'appli place les collations, et leur nombre donne le nombre de
 * repas de la semaine (4, 5 ou 6).
 */

import { HORAIRES, type NombreRepas } from '../data/reglesRepasAutomatiques';
import type { RepasId } from '../data/planPerso';

export type Collation = 'collation1' | 'collation2' | 'collation3';

/** Les cinq repères posés par la personne. */
export interface Reperes {
  lever: number;
  pdej: number;
  dejeuner: number;
  diner: number;
  coucher: number;
}

/** Ce qui s'enregistre : les repères, et les collations telles qu'elles sont gardées. */
export interface EmploiDuTemps extends Reperes {
  collations: Partial<Record<Collation, number>>;
}

const arrondir = (m: number) => Math.round(m / HORAIRES.pas) * HORAIRES.pas;

/** « 07 h 30 ». */
export function heureFr(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')} h ${String(m % 60).padStart(2, '0')}`;
}

/** Les repères dans l'ordre de la journée, chacun après le précédent. */
export function reperesValides(r: Reperes): boolean {
  return (
    r.lever <= r.pdej &&
    r.pdej + HORAIRES.ecartMinimal <= r.dejeuner &&
    r.dejeuner + HORAIRES.ecartMinimal <= r.diner &&
    r.diner < r.coucher
  );
}

/** La collation de l'après-midi : 2 h 30 après le déjeuner, à 1 h 30 du dîner au plus près. */
function collationApresMidi(r: Reperes): number {
  const ideal = r.dejeuner + HORAIRES.collationApres;
  if (ideal <= r.diner - HORAIRES.collationAvantRepas) return ideal;
  return arrondir((r.dejeuner + r.diner) / 2);
}

/** Les collations proposées par l'appli. */
export function collationsProposees(r: Reperes): Partial<Record<Collation, number>> {
  const out: Partial<Record<Collation, number>> = { collation2: collationApresMidi(r) };
  if (r.dejeuner - r.pdej >= HORAIRES.trouPourCollation) {
    out.collation1 = r.pdej + HORAIRES.collationApres;
    // Le soir est le 6e repas des tableaux : il ne vient qu'avec le matin.
    if (r.coucher - r.diner >= HORAIRES.trouPourCollation) {
      out.collation3 = Math.min(
        r.diner + HORAIRES.collationApres,
        r.coucher - HORAIRES.collationAvantCoucher,
      );
    }
  }
  return out;
}

/** L'emploi du temps proposé, plafonné au nombre de repas que la cible tient. */
export function proposerEmploiDuTemps(r: Reperes, nombreMax: NombreRepas = 6): EmploiDuTemps {
  return plafonner({ ...r, collations: collationsProposees(r) }, nombreMax);
}

/** Retire les collations au-delà du nombre de repas admis (le soir d'abord, puis le matin). */
export function plafonner(e: EmploiDuTemps, nombreMax: NombreRepas): EmploiDuTemps {
  const c = { ...e.collations };
  if (nombreMax < 6) delete c.collation3;
  if (nombreMax < 5) delete c.collation1;
  return { ...e, collations: c };
}

/** Le nombre de repas d'un emploi du temps. */
export function nombreDeRepasDe(e: EmploiDuTemps): NombreRepas {
  const c = e.collations;
  if (c.collation1 !== undefined && c.collation3 !== undefined) return 6;
  if (c.collation1 !== undefined) return 5;
  return 4;
}

/** Retire une collation (jamais l'après-midi : 4 repas au moins ; le matin emporte le soir). */
export function retirerCollation(e: EmploiDuTemps, quelle: Collation): EmploiDuTemps {
  if (quelle === 'collation2') return e;
  const c = { ...e.collations };
  delete c[quelle];
  if (quelle === 'collation1') delete c.collation3;
  return { ...e, collations: c };
}

/** L'heure de chaque repas, dans l'ordre de la journée. */
export function heuresDesRepas(e: EmploiDuTemps): Partial<Record<RepasId, number>> {
  return {
    pdej: e.pdej,
    ...(e.collations.collation1 === undefined ? {} : { collation1: e.collations.collation1 }),
    dejeuner: e.dejeuner,
    ...(e.collations.collation2 === undefined ? {} : { collation2: e.collations.collation2 }),
    diner: e.diner,
    ...(e.collations.collation3 === undefined ? {} : { collation3: e.collations.collation3 }),
  };
}

/** Déplace un repas d'un pas, sans passer à moins de 1 h 30 de ses voisins. */
export function deplacer(e: EmploiDuTemps, repas: RepasId, sens: 1 | -1): EmploiDuTemps {
  const heures = heuresDesRepas(e);
  const ordre = (Object.entries(heures) as [RepasId, number][]).sort((a, b) => a[1] - b[1]);
  const i = ordre.findIndex(([id]) => id === repas);
  if (i < 0) return e;
  const voulu = ordre[i]![1] + sens * HORAIRES.pas;
  const avant = i > 0 ? ordre[i - 1]![1] + HORAIRES.ecartMinimal : e.lever;
  const apres = i < ordre.length - 1 ? ordre[i + 1]![1] - HORAIRES.ecartMinimal : e.coucher;
  if (voulu < avant || voulu > apres) return e;
  if (repas === 'pdej' || repas === 'dejeuner' || repas === 'diner')
    return { ...e, [repas]: voulu };
  return { ...e, collations: { ...e.collations, [repas]: voulu } };
}

/** Les trous de plus de 5 h entre deux repas (signalés, rien d'imposé). */
export function longsTrous(e: EmploiDuTemps): { de: RepasId; a: RepasId; minutes: number }[] {
  const ordre = (Object.entries(heuresDesRepas(e)) as [RepasId, number][]).sort(
    (a, b) => a[1] - b[1],
  );
  const out: { de: RepasId; a: RepasId; minutes: number }[] = [];
  for (let i = 1; i < ordre.length; i++) {
    const m = ordre[i]![1] - ordre[i - 1]![1];
    if (m > HORAIRES.trouSignale) out.push({ de: ordre[i - 1]![0], a: ordre[i]![0], minutes: m });
  }
  return out;
}

/** Le prochain repas après `maintenant` (minutes), ou `null` si la journée est finie. */
export function prochainRepas(
  e: EmploiDuTemps,
  maintenant: number,
): { repas: RepasId; heure: number } | null {
  const ordre = (Object.entries(heuresDesRepas(e)) as [RepasId, number][]).sort(
    (a, b) => a[1] - b[1],
  );
  const p = ordre.find(([, h]) => h >= maintenant);
  return p === undefined ? null : { repas: p[0], heure: p[1] };
}
