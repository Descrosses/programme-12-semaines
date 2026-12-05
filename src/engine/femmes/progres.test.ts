/**
 * Les séances LADIES lues par le Progrès commun (`regles-progres.md` §4).
 */
import { describe, expect, it } from 'vitest';
import { PHASES } from '../../data/femmes/phases';
import { regularite, tonnageParSemaine, tousLesRecords } from '../progresCommun';
import { exercicesEnRepetitions, seriesFemmes, type SeanceFemmesLue } from './progres';
import type { ExerciseRecord } from './types';

const ex = (exerciseId: string, tours: ([number, number | null] | null)[]): ExerciseRecord => ({
  exerciseId,
  week: 1,
  day: 0,
  date: '2026-12-01',
  version: 'salle',
  planned: 12,
  actual: 12,
  kg: null,
  ressenti: null,
  remarque: null,
  tours: tours.map((t) => (t === null ? null : { reps: t[0], kg: t[1] })),
});
const seance = (id: number, semaine: number, date: string, exercices: ExerciseRecord[]) =>
  ({ id, semaine, date, exercices }) satisfies SeanceFemmesLue;
const REPS = new Set(['squat', 'pompes']);

describe('LADIES — ce qui devient une série', () => {
  it('un tour validé = une série ; un tour pas encore fait n’en est pas une', () => {
    const series = seriesFemmes(
      [seance(1, 1, '2026-12-01', [ex('squat', [[12, 8], [10, 8], null])])],
      REPS,
    );
    expect(series.map((s) => [s.actualReps, s.actualKg, s.week])).toEqual([
      [12, 8, 1],
      [10, 8, 1],
    ]);
    // L'ordre des tours est gardé.
    expect(series[0]!.doneAt).toBeLessThan(series[1]!.doneAt);
  });

  it('un gainage ou du cardio n’entre pas : durée prescrite, pas de record', () => {
    const series = seriesFemmes(
      [seance(1, 1, '2026-12-01', [ex('planche', [[30, null]]), ex('squat', [[12, null]])])],
      REPS,
    );
    expect(series.map((s) => s.exerciseId)).toEqual(['squat']);
  });

  it('une ligne d’avant les tours garde son chiffre', () => {
    const ancienne: ExerciseRecord = { ...ex('squat', []), actual: 15, kg: 6 };
    delete ancienne.tours;
    expect(
      seriesFemmes([seance(1, 1, '2026-12-01', [ancienne])], REPS).map((s) => [
        s.actualReps,
        s.actualKg,
      ]),
    ).toEqual([[15, 6]]);
  });

  it('les vrais circuits : aucun exercice en secondes ou en minutes ne compte', () => {
    const reps = exercicesEnRepetitions();
    expect(reps.size).toBeGreaterThan(5);
    for (const phase of Object.values(PHASES)) {
      for (const ligne of phase.circuit) {
        if (ligne.work.kind !== 'reps') {
          expect(reps.has(ligne.maison), ligne.maison).toBe(false);
          expect(reps.has(ligne.salle), ligne.salle).toBe(false);
        }
      }
    }
  });
});

describe('LADIES — les quatre blocs sur ses séances', () => {
  const seances = [
    seance(1, 1, '2026-12-01', [
      ex('squat', [
        [12, 8],
        [12, 8],
      ]),
      ex('pompes', [[8, null]]),
    ]),
    seance(2, 1, '2026-12-03', [ex('squat', [[12, 10]]), ex('pompes', [[10, null]])]),
    seance(3, 2, '2026-12-08', [ex('squat', [[12, 10]]), ex('pompes', [[9, null]])]),
  ];
  const series = seriesFemmes(seances, REPS);

  it('records : la charge qui monte, les répétitions au poids du corps', () => {
    expect(
      tousLesRecords(series).map((r) => [r.exerciseId, r.serie.actualKg, r.serie.actualReps]),
    ).toEqual([
      ['pompes', null, 10],
      ['squat', 10, 12],
    ]);
  });

  it('tonnage : les charges seulement', () => {
    expect(tonnageParSemaine([1, 2], series)).toEqual([
      { week: 1, kg: 12 * 8 * 2 + 12 * 10 },
      { week: 2, kg: 120 },
    ]);
  });

  it('régularité : séances terminées sur séances prévues', () => {
    const r = regularite(
      [
        { week: 1, prevues: 3 },
        { week: 2, prevues: 3 },
      ],
      seances.map((s) => ({ week: s.semaine })),
    );
    expect(r).toMatchObject({ faites: 3, prevues: 6 });
  });
});
