/**
 * Le progrès : records personnels et bilan de fin de séance
 * (`regles-progres.md`, VALIDÉ le 4 décembre — lot 1).
 *
 * Fonctions pures, lecture seule, sur les séries RÉELLEMENT validées.
 *
 * Ce qu'on ne fait jamais ici (§0 et §5 du .md) :
 * - aucune formule : pas de 1RM estimé, pas de score ;
 * - aucune fusion d'exercices : un identifiant = un historique ;
 * - aucun jugement sur un recul (« −5 kg » est dit tel quel).
 */

import { fr } from './format';
import { lowerIsBetter } from './lastPerformance';

/** Ce que le moteur lit d'une série validée (sous-ensemble de `SetRow`). */
export interface SerieProgres {
  sessionId: number;
  exerciseId: string;
  doneAt: number;
  actualKg: number | null;
  actualReps: number | null;
  measureValue: number | null;
  measureUnit?: string | null;
  failed: boolean;
  secondReps?: number | null;
  secondKg?: number | null;
  /** Le cycle de la série (`SetRow.cycleId`) : dit si la comparaison remonte à un autre cycle. */
  cycleId?: number;
}

/**
 * §2.1 — ce qui peut porter un record. `charge` couvre le chargé ET le poids
 * du corps : une série sans lest vaut 0 kg, et la même règle s'applique.
 */
export type TypeProgres = 'charge' | 'saut' | 'sprint';

/** L'unité d'un exercice quand la série ne la porte pas (lignes anciennes). */
export type UniteParDefaut = (exerciseId: string) => string | null | undefined;

/**
 * Le type d'une série, ou `null` si elle ne compte pas : série ratée, porté
 * (distance prescrite), tenue (durée prescrite), ligne sans chiffre.
 */
export function typeDeSerie(s: SerieProgres, uniteParDefaut?: UniteParDefaut): TypeProgres | null {
  if (s.failed) return null;
  if (s.measureValue !== null) {
    if (!(s.measureValue > 0)) return null;
    const unite = s.measureUnit ?? uniteParDefaut?.(s.exerciseId) ?? null;
    if (unite === 'cm') return 'saut';
    // Seuls les chronos de sprint : une tenue se note aussi en secondes.
    if (unite === 's' && lowerIsBetter(s.exerciseId)) return 'sprint';
    return null;
  }
  if (s.actualReps !== null && s.actualReps > 0) return 'charge';
  return null;
}

const kgDe = (s: SerieProgres) => s.actualKg ?? 0;

/** §6.1 — `a` fait-elle au moins autant de kilos ET de reps que `b` ? */
function couvre(a: SerieProgres, b: SerieProgres): boolean {
  return kgDe(a) >= kgDe(b) && (a.actualReps ?? 0) >= (b.actualReps ?? 0);
}

/**
 * Une série est-elle un record face à celles d'AVANT elle (même exercice) ?
 *
 * - §2 : le premier passage n'est jamais un record — il faut une série
 *   valable d'une AUTRE séance, antérieure ;
 * - chargé / poids du corps : aucune série précédente ne fait autant de
 *   kilos ET autant de reps ou plus (les séries d'avant dans la même séance
 *   comptent : quatre séries identiques ne font pas quatre records) ;
 * - saut : plus loin que jamais ; sprint : plus court que jamais.
 */
export function estRecord(
  serie: SerieProgres,
  anterieures: readonly SerieProgres[],
  uniteParDefaut?: UniteParDefaut,
): boolean {
  const type = typeDeSerie(serie, uniteParDefaut);
  if (type === null) return false;
  const memes = anterieures.filter(
    (a) =>
      a.exerciseId === serie.exerciseId &&
      a.doneAt < serie.doneAt &&
      typeDeSerie(a, uniteParDefaut) === type,
  );
  if (!memes.some((a) => a.sessionId !== serie.sessionId)) return false;
  if (type === 'charge') return !memes.some((a) => couvre(a, serie));
  const v = serie.measureValue as number;
  if (type === 'saut') return memes.every((a) => (a.measureValue as number) < v);
  return memes.every((a) => (a.measureValue as number) > v);
}

export interface RecordSeance {
  exerciseId: string;
  type: TypeProgres;
  serie: SerieProgres;
  /** Le meilleur chiffre d'avant, pour l'écart (saut, sprint, test 1RM). */
  avant: number | null;
}

/** Le meilleur chiffre antérieur d'une mesure, ou la plus lourde charge. */
function meilleurAvant(
  serie: SerieProgres,
  type: TypeProgres,
  toutes: readonly SerieProgres[],
  uniteParDefaut?: UniteParDefaut,
): number | null {
  const avant = toutes.filter(
    (a) =>
      a.exerciseId === serie.exerciseId &&
      a.doneAt < serie.doneAt &&
      a.sessionId !== serie.sessionId &&
      typeDeSerie(a, uniteParDefaut) === type,
  );
  if (avant.length === 0) return null;
  if (type === 'charge') return Math.max(...avant.map(kgDe));
  const valeurs = avant.map((a) => a.measureValue as number);
  return type === 'saut' ? Math.max(...valeurs) : Math.min(...valeurs);
}

/**
 * Les records d'UNE séance : au plus le meilleur par exercice et par « sens »
 * (un 100 kg × 5 suivi d'un 102,5 kg × 5 n'annonce que le second).
 */
export function recordsDeLaSeance(
  toutes: readonly SerieProgres[],
  sessionId: number,
  uniteParDefaut?: UniteParDefaut,
): RecordSeance[] {
  const duJour = toutes
    .filter((s) => s.sessionId === sessionId)
    .sort((a, b) => a.doneAt - b.doneAt);
  const bruts: RecordSeance[] = [];
  for (const s of duJour) {
    if (!estRecord(s, toutes, uniteParDefaut)) continue;
    const type = typeDeSerie(s, uniteParDefaut) as TypeProgres;
    bruts.push({
      exerciseId: s.exerciseId,
      type,
      serie: s,
      avant: meilleurAvant(s, type, toutes, uniteParDefaut),
    });
  }
  // Ne garder que ceux qu'un record PLUS TARDIF du même exercice ne couvre pas.
  return bruts.filter(
    (r) =>
      !bruts.some(
        (autre) =>
          autre !== r &&
          autre.exerciseId === r.exerciseId &&
          autre.serie.doneAt > r.serie.doneAt &&
          (r.type === 'charge' ? couvre(autre.serie, r.serie) : true),
      ),
  );
}

/** « +2,5 », « −0,04 » : le signe est écrit, le moins est typographique. */
function signe(n: number): string {
  const a = fr(Math.abs(n));
  return n > 0 ? `+${a}` : n < 0 ? `−${a}` : '=';
}

const pluriel = (n: number, mot: string) => `${fr(n)} ${mot}${Math.abs(n) > 1 ? 's' : ''}`;

/**
 * La phrase d'un record (§2.1), sans le nom de l'exercice.
 * `test1RM` : la série est un essai de 1RM du combine.
 */
export function libelleRecord(r: RecordSeance, options: { test1RM?: boolean } = {}): string {
  const s = r.serie;
  if (r.type === 'saut' || r.type === 'sprint') {
    const unite = r.type === 'saut' ? 'cm' : 's';
    const v = s.measureValue as number;
    return r.avant === null
      ? `${fr(v)} ${unite}`
      : `${fr(v)} ${unite} — ${signe(v - r.avant)} ${unite}`;
  }
  const kg = kgDe(s);
  const reps = s.actualReps ?? 0;
  if (options.test1RM) {
    return r.avant === null ? `1RM ${fr(kg)} kg` : `1RM ${fr(kg)} kg — ${signe(kg - r.avant)} kg`;
  }
  if (kg === 0) return `${pluriel(reps, 'rep')} — ton maximum`;
  return `${fr(kg)} kg × ${fr(reps)} — jamais fait autant à ${pluriel(reps, 'rep')}`;
}

// ----------------------------------------------------- bilan de fin de séance

/** La meilleure série d'un exercice dans une séance. */
export function meilleure(series: readonly SerieProgres[], type: TypeProgres): SerieProgres {
  return [...series].sort((a, b) => {
    if (type === 'charge') return kgDe(b) - kgDe(a) || (b.actualReps ?? 0) - (a.actualReps ?? 0);
    const d = (b.measureValue as number) - (a.measureValue as number);
    return type === 'saut' ? d : -d;
  })[0] as SerieProgres;
}

export interface Comparaison {
  exerciseId: string;
  type: TypeProgres;
  /** « +2,5 kg », « +1 rep », « = », « −5 kg », « +6 cm », « −0,04 s ». */
  ecart: string;
  /** Mieux, pareil ou moins bien qu'à la séance précédente — sans jugement. */
  sens: 'mieux' | 'egal' | 'moins';
  /**
   * La séance comparée appartient à un AUTRE cycle (du même programme) :
   * l'écran le dit (Guillaume, 16 décembre : « le signaler lors de la
   * comparaison »).
   */
  autreCycle: boolean;
}

/**
 * §3 — quelles séries passées peuvent servir de « dernière fois ». Celles du
 * MÊME programme seulement : le Roman side bench de POWER et celui de MASS
 * CONGESTION ont le même identifiant, pas la même prescription.
 */
export type Comparable = (s: SerieProgres) => boolean;

/**
 * §3 — la meilleure série d'aujourd'hui contre la meilleure de la séance
 * PRÉCÉDENTE du même exercice, DANS LE MÊME PROGRAMME (`comparable`). Un
 * exercice jamais fait avant dans ce programme n'a pas de ligne.
 */
export function comparaisonsDeLaSeance(
  toutes: readonly SerieProgres[],
  sessionId: number,
  uniteParDefaut?: UniteParDefaut,
  comparable: Comparable = () => true,
): Comparaison[] {
  const out: Comparaison[] = [];
  const duJour = toutes.filter((s) => s.sessionId === sessionId);
  const exercices = [
    ...new Set(duJour.sort((a, b) => a.doneAt - b.doneAt).map((s) => s.exerciseId)),
  ];
  for (const exerciseId of exercices) {
    const miennes = duJour.filter(
      (s) => s.exerciseId === exerciseId && typeDeSerie(s, uniteParDefaut) !== null,
    );
    if (miennes.length === 0) continue;
    const type = typeDeSerie(miennes[0] as SerieProgres, uniteParDefaut) as TypeProgres;
    const debut = Math.min(...miennes.map((s) => s.doneAt));
    const avant = toutes.filter(
      (s) =>
        s.exerciseId === exerciseId &&
        s.sessionId !== sessionId &&
        s.doneAt < debut &&
        comparable(s) &&
        typeDeSerie(s, uniteParDefaut) === type,
    );
    if (avant.length === 0) continue;
    const derniere = avant.reduce((a, b) => (b.doneAt > a.doneAt ? b : a)).sessionId;
    const a = meilleure(
      miennes.filter((s) => typeDeSerie(s, uniteParDefaut) === type),
      type,
    );
    const b = meilleure(
      avant.filter((s) => s.sessionId === derniere),
      type,
    );
    const autreCycle =
      a.cycleId !== undefined && b.cycleId !== undefined && a.cycleId !== b.cycleId;
    out.push({ exerciseId, type, ...ecartEntre(a, b, type), autreCycle });
  }
  return out;
}

/**
 * L'écart de la série `a` par rapport à la série `b`, tel qu'il s'écrit : les
 * kilos s'ils diffèrent, sinon les répétitions, sinon « = » ; un saut en cm,
 * un sprint en s (plus court = mieux). UNE écriture pour le bilan de séance
 * et pour « Ta progression » de la fin de cycle.
 */
export function ecartEntre(
  a: SerieProgres,
  b: SerieProgres,
  type: TypeProgres,
): Pick<Comparaison, 'ecart' | 'sens'> {
  if (type === 'charge') {
    const dKg = kgDe(a) - kgDe(b);
    const dReps = (a.actualReps ?? 0) - (b.actualReps ?? 0);
    const ecart =
      dKg !== 0
        ? `${signe(dKg)} kg`
        : dReps !== 0
          ? `${signe(dReps)} rep${Math.abs(dReps) > 1 ? 's' : ''}`
          : '=';
    const d = dKg !== 0 ? dKg : dReps;
    return { ecart, sens: d > 0 ? 'mieux' : d < 0 ? 'moins' : 'egal' };
  }
  const d = (a.measureValue as number) - (b.measureValue as number);
  const unite = type === 'saut' ? 'cm' : 's';
  const mieux = type === 'saut' ? d > 0 : d < 0;
  return {
    ecart: d === 0 ? '=' : `${signe(d)} ${unite}`,
    sens: d === 0 ? 'egal' : mieux ? 'mieux' : 'moins',
  };
}

/**
 * §3 — tonnage : somme de kg × reps des séries CHARGÉES validées, deuxième
 * partie d'une série comprise (dégressive : sa charge ; échec après pause :
 * la même). Le poids du corps n'y entre pas.
 */
export function tonnage(series: readonly SerieProgres[]): number {
  let total = 0;
  for (const s of series) {
    const kg = s.actualKg ?? 0;
    if (kg <= 0) continue;
    if (s.actualReps !== null && s.actualReps > 0) total += kg * s.actualReps;
    if (s.secondReps != null && s.secondReps > 0) total += (s.secondKg ?? kg) * s.secondReps;
  }
  return Math.round(total);
}

export interface BilanSeance {
  /** Minutes entre la 1re ouverture et « Séance terminée » ; `null` si inconnue. */
  dureeMin: number | null;
  seriesValidees: number;
  /** `null` : le programme ne dit pas combien de séries étaient prévues. */
  seriesPrevues: number | null;
  tonnageKg: number;
  records: RecordSeance[];
  comparaisons: Comparaison[];
}

export function bilanDeSeance(
  toutes: readonly SerieProgres[],
  seance: { id: number; startedAt?: number; finishedAt?: number; seriesPrevues: number | null },
  uniteParDefaut?: UniteParDefaut,
  comparable?: Comparable,
): BilanSeance {
  const duJour = toutes.filter((s) => s.sessionId === seance.id);
  const duree =
    seance.startedAt !== undefined &&
    seance.finishedAt !== undefined &&
    seance.finishedAt > seance.startedAt
      ? Math.round((seance.finishedAt - seance.startedAt) / 60000)
      : null;
  return {
    dureeMin: duree,
    seriesValidees: duJour.length,
    seriesPrevues: seance.seriesPrevues,
    tonnageKg: tonnage(duJour),
    records: recordsDeLaSeance(toutes, seance.id, uniteParDefaut),
    comparaisons: comparaisonsDeLaSeance(toutes, seance.id, uniteParDefaut, comparable),
  };
}
