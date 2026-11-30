/**
 * Un test 1RM se note dans UN champ de charge, vide au départ. Il affichait
 * deux champs — « Charge kg : PDC » et « Charge · kg : 0 » —, comme si un
 * squat 1RM se faisait au poids du corps.
 */
import { describe, expect, it } from 'vitest';
import { getSession } from '../engine/getSession';
import { loadEntryFor } from '../engine/loadEntry';
import { EMPTY_CONTEXT } from '../engine/types';
import { measureOf, showsLoadField } from './ExerciseCard';

const tests1RM = [0, 1, 3, 4].flatMap((j) =>
  getSession(0, j as 0 | 1 | 3 | 4, EMPTY_CONTEXT)!.exercises.filter((e) => e.id.endsWith('-1rm')),
);

describe('champ de charge des tests 1RM', () => {
  it('les cinq tests du combine initial : un seul champ, la charge, vide', () => {
    expect(tests1RM.map((e) => e.id).sort()).toEqual([
      'test-bench-1rm',
      'test-deadlift-1rm',
      'test-push-press-1rm',
      'test-squat-1rm',
      'test-weighted-pullup-1rm',
    ]);
    for (const ex of tests1RM) {
      expect(showsLoadField(ex), ex.id).toBe(true);
      expect(measureOf(ex), ex.id).toBeNull();
      const entree = loadEntryFor(ex);
      expect(entree.emptyLabel, ex.id).toBe('—');
      expect(entree.emptyIsValue, ex.id).toBe(false);
    }
  });

  it('un saut reste noté par sa distance, une traction stricte par ses reps', () => {
    const lundi = getSession(0, 0, EMPTY_CONTEXT)!.exercises;
    expect(measureOf(lundi.find((e) => e.id === 'test-broad-jump')!)?.unit).toBe('cm');
    const samedi = getSession(0, 5, EMPTY_CONTEXT)!.exercises;
    expect(measureOf(samedi.find((e) => e.id === 'test-strict-pullup-max')!)?.label).toBe('Reps');
  });
});
