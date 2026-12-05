/**
 * L'écran Progrès commun à tous les programmes (`regles-progres.md` §4,
 * VALIDÉ le 4 décembre — lot 2).
 *
 * Quatre blocs : ma régularité, mes records, un exercice, le tonnage par
 * semaine. Fonctions pures, lecture seule, sur les séries RÉELLEMENT
 * validées — mêmes interdits que le lot 1 (`progres.ts`) : aucune formule,
 * aucune fusion d'exercices, aucun jugement.
 */

import {
  recordsDeLaSeance,
  tonnage,
  typeDeSerie,
  type RecordSeance,
  type SerieProgres,
  type TypeProgres,
  type UniteParDefaut,
} from './progres';

// ------------------------------------------------------- 1. ma régularité --

export interface SemaineReguliere {
  week: number;
  faites: number;
  prevues: number;
}

export interface Regularite {
  semaines: SemaineReguliere[];
  faites: number;
  prevues: number;
}

/**
 * §4.1 — séances faites / prévues, semaine par semaine, pour UN cycle.
 *
 * Pas de série de jours d'affilée (§6, point 5) : elle pousse à s'entraîner
 * fatigué. Une semaine sans séance prévue n'a pas de barre. Les faites ne
 * dépassent jamais les prévues à l'écran (une séance rejouée ne fait pas
 * « 6 sur 5 »).
 */
export function regularite(
  prevuesParSemaine: readonly { week: number; prevues: number }[],
  faites: readonly { week: number }[],
): Regularite {
  const semaines = prevuesParSemaine
    .filter((s) => s.prevues > 0)
    .map((s) => ({
      week: s.week,
      prevues: s.prevues,
      faites: Math.min(s.prevues, faites.filter((f) => f.week === s.week).length),
    }));
  return {
    semaines,
    faites: semaines.reduce((n, s) => n + s.faites, 0),
    prevues: semaines.reduce((n, s) => n + s.prevues, 0),
  };
}

// ---------------------------------------------------------- 2. mes records --

function parExercice(toutes: readonly SerieProgres[]): Map<string, SerieProgres[]> {
  const out = new Map<string, SerieProgres[]>();
  for (const s of toutes) {
    const l = out.get(s.exerciseId);
    if (l) l.push(s);
    else out.set(s.exerciseId, [s]);
  }
  return out;
}

/**
 * §4.2 — TOUS les records de l'historique, du plus récent au plus ancien.
 *
 * La définition est celle du lot 1, séance par séance (`recordsDeLaSeance`) :
 * ce que l'écran liste est exactement ce que les séances ont annoncé.
 */
export function tousLesRecords(
  toutes: readonly SerieProgres[],
  uniteParDefaut?: UniteParDefaut,
): RecordSeance[] {
  const out: RecordSeance[] = [];
  for (const series of parExercice(toutes).values()) {
    for (const sessionId of new Set(series.map((s) => s.sessionId))) {
      out.push(...recordsDeLaSeance(series, sessionId, uniteParDefaut));
    }
  }
  return out.sort((a, b) => b.serie.doneAt - a.serie.doneAt);
}

/** §4.2 — « Voir tout » : la liste complète, rangée par exercice. */
export function recordsParExercice(
  records: readonly RecordSeance[],
): { exerciseId: string; records: RecordSeance[] }[] {
  const out = new Map<string, RecordSeance[]>();
  for (const r of records) {
    const l = out.get(r.exerciseId);
    if (l) l.push(r);
    else out.set(r.exerciseId, [r]);
  }
  // L'exercice au record le plus récent d'abord (les records arrivent triés).
  return [...out.entries()].map(([exerciseId, l]) => ({ exerciseId, records: l }));
}

// ----------------------------------------------------------- 3. un exercice --

/** Ce que la courbe d'un exercice trace : son unité dit quel chiffre lire. */
export type UniteCourbe = 'kg' | 'reps' | 'cm' | 's';

export interface PointExercice {
  sessionId: number;
  doneAt: number;
  /** Le chiffre tracé, dans l'unité de la courbe. */
  valeur: number;
  /** La meilleure série de la séance, telle qu'elle a été faite. */
  serie: SerieProgres;
}

export interface HistoriqueExercice {
  exerciseId: string;
  unite: UniteCourbe;
  /** Une entrée par séance, de la plus ancienne à la plus récente. */
  points: PointExercice[];
}

const kgDe = (s: SerieProgres) => s.actualKg ?? 0;

function meilleureDe(series: readonly SerieProgres[], type: TypeProgres): SerieProgres {
  return [...series].sort((a, b) => {
    if (type === 'charge') return kgDe(b) - kgDe(a) || (b.actualReps ?? 0) - (a.actualReps ?? 0);
    const d = (b.measureValue as number) - (a.measureValue as number);
    return type === 'saut' ? d : -d;
  })[0] as SerieProgres;
}

/**
 * Le type d'un exercice sur tout son historique : celui de la majorité de ses
 * séries valables. Un exercice n'en change pas en pratique ; on ne mélange
 * jamais deux types dans une courbe.
 */
function typeDeLExercice(
  series: readonly SerieProgres[],
  uniteParDefaut?: UniteParDefaut,
): TypeProgres | null {
  const compte = new Map<TypeProgres, number>();
  for (const s of series) {
    const t = typeDeSerie(s, uniteParDefaut);
    if (t !== null) compte.set(t, (compte.get(t) ?? 0) + 1);
  }
  let meilleur: TypeProgres | null = null;
  for (const [t, n] of compte)
    if (meilleur === null || n > (compte.get(meilleur) ?? 0)) meilleur = t;
  return meilleur;
}

/**
 * §4.3 — la meilleure série de CHAQUE séance d'un exercice.
 *
 * Chargé : la plus lourde (à charge égale, la plus longue), tracée en kilos.
 * Poids du corps (aucune série lestée de tout l'historique) : tracée en
 * répétitions. Saut en cm, sprint en s. `null` si l'exercice n'a aucune série
 * qui compte (porté, tenue, séries ratées).
 */
export function historiqueExercice(
  toutes: readonly SerieProgres[],
  exerciseId: string,
  uniteParDefaut?: UniteParDefaut,
): HistoriqueExercice | null {
  const series = toutes.filter((s) => s.exerciseId === exerciseId);
  const type = typeDeLExercice(series, uniteParDefaut);
  if (type === null) return null;
  const valables = series.filter((s) => typeDeSerie(s, uniteParDefaut) === type);
  const unite: UniteCourbe =
    type === 'saut'
      ? 'cm'
      : type === 'sprint'
        ? 's'
        : valables.some((s) => kgDe(s) > 0)
          ? 'kg'
          : 'reps';
  const points: PointExercice[] = [];
  for (const sessionId of new Set(valables.map((s) => s.sessionId))) {
    const duJour = valables.filter((s) => s.sessionId === sessionId);
    const serie = meilleureDe(duJour, type);
    points.push({
      sessionId,
      doneAt: Math.min(...duJour.map((s) => s.doneAt)),
      valeur:
        unite === 'kg'
          ? kgDe(serie)
          : unite === 'reps'
            ? (serie.actualReps ?? 0)
            : (serie.measureValue as number),
      serie,
    });
  }
  points.sort((a, b) => a.doneAt - b.doneAt);
  return { exerciseId, unite, points };
}

/**
 * L'exercice montré à l'ouverture : celui qui a le plus de séances (c'est lui
 * qui a une courbe à lire), le plus récent en cas d'égalité. Choix de l'appli.
 */
export function exerciceParDefaut(
  suivis: readonly { exerciseId: string; seances: number; dernier: number }[],
): string | null {
  const tri = [...suivis].sort((a, b) => b.seances - a.seances || b.dernier - a.dernier);
  return tri[0]?.exerciseId ?? null;
}

/**
 * §4.3 — les exercices qu'on peut choisir : ceux qui ont au moins une série
 * qui compte, le plus récemment fait d'abord.
 */
export function exercicesSuivis(
  toutes: readonly SerieProgres[],
  uniteParDefaut?: UniteParDefaut,
): { exerciseId: string; seances: number; dernier: number }[] {
  const out: { exerciseId: string; seances: number; dernier: number }[] = [];
  for (const [exerciseId, series] of parExercice(toutes)) {
    const valables = series.filter((s) => typeDeSerie(s, uniteParDefaut) !== null);
    if (valables.length === 0) continue;
    out.push({
      exerciseId,
      seances: new Set(valables.map((s) => s.sessionId)).size,
      dernier: Math.max(...valables.map((s) => s.doneAt)),
    });
  }
  return out.sort((a, b) => b.dernier - a.dernier);
}

// ------------------------------------------------- 4. tonnage par semaine --

/**
 * §4.4 — le tonnage (exercices chargés seulement, règle du lot 1) de chaque
 * semaine d'UN cycle. Une semaine sans série chargée vaut 0 : elle garde sa
 * place, pour qu'un trou se voie.
 */
export function tonnageParSemaine(
  semaines: readonly number[],
  series: readonly (SerieProgres & { week: number })[],
): { week: number; kg: number }[] {
  return semaines.map((week) => ({
    week,
    kg: tonnage(series.filter((s) => s.week === week)),
  }));
}
