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
import type { SerieProgres } from '../progres';
import type { ExerciseRecord } from './types';

/** Ce que l'adaptateur lit d'une séance LADIES enregistrée. */
export interface SeanceFemmesLue {
  id?: number;
  semaine: number;
  date: string;
  exercices: readonly ExerciseRecord[];
}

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
): (SerieProgres & { week: number })[] {
  const out: (SerieProgres & { week: number })[] = [];
  for (const seance of seances) {
    if (seance.id === undefined) continue;
    const base = Date.parse(`${seance.date}T12:00:00`);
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
        });
      });
    });
  }
  return out;
}
