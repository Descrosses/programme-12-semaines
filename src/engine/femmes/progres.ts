/**
 * Les séances LADIES, lues par le moteur du Progrès commun
 * (`regles-progres.md` §4, lot 2).
 *
 * LADIES ne range pas ses séries dans `sets` mais tour par tour, dans
 * `femmesSeances`. Cet adaptateur les TRADUIT, sans rien inventer :
 *
 * - un tour validé = une série (répétitions, charge du tour) ;
 * - seuls les exercices comptés en RÉPÉTITIONS entrent : un gainage (durée
 *   prescrite) et le cardio (minutes) n'ont pas de record (§2.1) ;
 * - la séance n'a pas d'heure par tour : l'ordre vient de sa date, puis de la
 *   place de l'exercice et du tour.
 *
 * Maison et salle sont deux exercices, donc deux historiques : rien ne
 * fusionne.
 */
import { PHASES } from '../../data/femmes/phases';
import {
  bilanDeSeance,
  libelleRecord,
  recordsDeLaSeance,
  type BilanSeance,
  type SerieProgres,
} from '../progres';
import type { ExerciseRecord } from './types';

/** Ce que l'adaptateur lit d'une séance LADIES enregistrée. */
export interface SeanceFemmesLue {
  id?: number;
  semaine: number;
  date: string;
  /**
   * L'heure du premier tour validé, quand la ligne la porte. Elle range dans
   * le bon ordre deux séances du MÊME jour (sans elle, elles tombent à la
   * même heure et aucune n'est « avant » l'autre). Absente : midi de `date`.
   */
  debut?: number;
  exercices: readonly ExerciseRecord[];
}

/** Une série LADIES : un tour validé, avec sa place dans la séance. */
export type SerieFemmes = SerieProgres & { week: number; tour: number };

/** Les exercices LADIES qui se comptent en répétitions, dans TOUTES leurs lignes. */
export function exercicesEnRepetitions(): ReadonlySet<string> {
  const oui = new Set<string>();
  const non = new Set<string>();
  for (const phase of Object.values(PHASES)) {
    for (const ligne of phase.circuit) {
      for (const id of [ligne.maison, ligne.salle]) {
        (ligne.work.kind === 'reps' ? oui : non).add(id);
      }
    }
  }
  return new Set([...oui].filter((id) => !non.has(id)));
}

export function seriesFemmes(
  seances: readonly SeanceFemmesLue[],
  enRepetitions: ReadonlySet<string> = exercicesEnRepetitions(),
): SerieFemmes[] {
  const out: SerieFemmes[] = [];
  for (const seance of seances) {
    if (seance.id === undefined) continue;
    const base = seance.debut ?? Date.parse(`${seance.date}T12:00:00`);
    if (!Number.isFinite(base)) continue;
    seance.exercices.forEach((ex, place) => {
      if (!enRepetitions.has(ex.exerciseId)) return;
      // Le détail tour par tour quand il existe ; sinon la ligne d'avant les
      // tours, qui ne porte qu'un chiffre.
      const tours =
        ex.tours !== undefined
          ? ex.tours
          : ex.actual === null
            ? []
            : [{ reps: ex.actual, kg: ex.kg }];
      tours.forEach((tour, i) => {
        if (tour === null || !(tour.reps > 0)) return;
        out.push({
          sessionId: seance.id as number,
          exerciseId: ex.exerciseId,
          doneAt: base + place * 60_000 + i * 1_000,
          actualKg: tour.kg,
          actualReps: tour.reps,
          measureValue: null,
          failed: false,
          week: seance.semaine,
          tour: i,
        });
      });
    });
  }
  return out;
}

/** La clé d'un tour à l'écran : l'exercice et le rang du tour. */
export const cleTour = (exerciseId: string, tour: number) => `${exerciseId}#${String(tour)}`;

/**
 * La ligne « Record » sous un tour validé (`regles-progres.md` §2.2), pour la
 * séance ouverte : tour → phrase du record. Les mêmes règles que partout —
 * jamais au premier passage, seul le meilleur de la séance par exercice.
 */
export function recordsParTour(
  toutes: readonly SerieFemmes[],
  seanceId: number | undefined,
): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  if (seanceId === undefined) return out;
  for (const r of recordsDeLaSeance(toutes, seanceId)) {
    out.set(cleTour(r.exerciseId, (r.serie as SerieFemmes).tour), libelleRecord(r));
  }
  return out;
}

/**
 * Le bilan de fin d'une séance LADIES (§3). Records, écarts et tonnage ne
 * portent que sur les exercices en répétitions ; les SÉRIES, elles, comptent
 * tous les tours validés, gainage compris — c'est ce que la séance affiche
 * (« 9 / 12 séries »), et le bilan ne doit pas dire un autre chiffre.
 */
export function bilanSeanceFemmes(
  toutes: readonly SerieFemmes[],
  seance: { id: number; debut?: number; fin: number; toursValides: number; toursPrevus: number },
): BilanSeance {
  const bilan = bilanDeSeance(toutes, {
    id: seance.id,
    ...(seance.debut !== undefined ? { startedAt: seance.debut } : {}),
    finishedAt: seance.fin,
    seriesPrevues: seance.toursPrevus > 0 ? seance.toursPrevus : null,
  });
  return { ...bilan, seriesValidees: seance.toursValides };
}
