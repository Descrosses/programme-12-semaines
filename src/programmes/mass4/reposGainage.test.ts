/**
 * Retour de Guillaume du 14 décembre (iPhone, MASS CONGESTION lundi) : « Pas
 * de chrono entre les séries de gainage. On part sur 1 min. » Le document ne
 * donnait aucun repos au gainage debout ; l'appli mettait 0 s, et un repos de
 * 0 s ne lance aucun chrono.
 */
import { describe, expect, it } from 'vitest';
import { EMPTY_CONTEXT } from '../../engine/types';
import { MASS4 } from './module';
import { SEANCES_MASS4 } from './seances';

describe('MASS CONGESTION — repos entre les séries', () => {
  it('le gainage debout : 1 min entre les séries, toutes les semaines', () => {
    for (const w of MASS4.semaines) {
      const s = MASS4.getSession(w, 0, EMPTY_CONTEXT)!;
      const g = s.exercises.find((e) => e.id === 'gainage-debout-valise');
      expect(g?.restSec, `S${w}`).toBe(60);
    }
  });

  it('hors superset, aucune ligne n’est laissée sans repos (donc sans chrono)', () => {
    for (const seance of SEANCES_MASS4)
      for (const l of seance.lignes)
        if (l.superset === undefined)
          expect(l.reposSec, `${seance.titre} — ${l.exerciceId}`).not.toBeNull();
  });
});
