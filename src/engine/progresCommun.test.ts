/**
 * L'écran Progrès commun (`regles-progres.md` §4) — le moteur.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SerieProgres } from './progres';
import {
  exercicesSuivis,
  historiqueExercice,
  recordsParExercice,
  regularite,
  tonnageParSemaine,
  tousLesRecords,
} from './progresCommun';

const REGLES = readFileSync('regles-progres.md', 'utf8');

let horloge = 0;
/** Une série validée ; chaque appel avance l'horloge d'une minute. */
function serie(
  sessionId: number,
  exerciseId: string,
  kg: number | null,
  reps: number | null,
  plus: Partial<SerieProgres & { week: number }> = {},
): SerieProgres & { week: number } {
  horloge += 60_000;
  return {
    sessionId,
    exerciseId,
    doneAt: horloge,
    actualKg: kg,
    actualReps: reps,
    measureValue: null,
    failed: false,
    week: 1,
    ...plus,
  };
}

describe('le .md annonce quatre blocs, dans cet ordre', () => {
  it('régularité, records, un exercice, tonnage', () => {
    const p4 = REGLES.slice(REGLES.indexOf('## 4.'), REGLES.indexOf('## 5.'));
    const ordre = [
      '**Ma régularité.**',
      '**Mes records.**',
      '**Un exercice.**',
      '**Tonnage par semaine.**',
    ];
    const places = ordre.map((t) => p4.indexOf(t));
    expect(places.every((i) => i > 0)).toBe(true);
    expect([...places].sort((a, b) => a - b)).toEqual(places);
  });
});

describe('§4.1 — ma régularité', () => {
  const prevues = [
    { week: 1, prevues: 5 },
    { week: 2, prevues: 5 },
    { week: 3, prevues: 0 },
    { week: 4, prevues: 4 },
  ];

  it('séances faites / prévues par semaine, et le chiffre du cycle', () => {
    const r = regularite(prevues, [
      { week: 1 },
      { week: 1 },
      { week: 1 },
      { week: 2 },
      { week: 4 },
    ]);
    expect(r.semaines).toEqual([
      { week: 1, faites: 3, prevues: 5 },
      { week: 2, faites: 1, prevues: 5 },
      { week: 4, faites: 1, prevues: 4 },
    ]);
    expect(r).toMatchObject({ faites: 5, prevues: 14 });
  });

  it('une semaine sans séance prévue n’a pas de barre', () => {
    expect(regularite(prevues, []).semaines.map((s) => s.week)).toEqual([1, 2, 4]);
  });

  it('jamais plus de faites que de prévues', () => {
    const six = Array.from({ length: 6 }, () => ({ week: 1 }));
    expect(regularite(prevues, six).semaines[0]).toEqual({ week: 1, faites: 5, prevues: 5 });
  });

  it('le .md refuse la série de jours d’affilée', () => {
    expect(REGLES).toContain("Pas de série de jours\n   d'affilée");
  });
});

describe('§4.2 — mes records', () => {
  it('ceux que les séances ont annoncés, du plus récent au plus ancien', () => {
    const toutes = [
      serie(1, 'squat', 100, 5),
      serie(1, 'curl', 12, 10),
      serie(2, 'squat', 102.5, 5), // record
      serie(2, 'curl', 12, 10), // identique : pas un record
      serie(3, 'squat', 100, 5), // recul : pas un record
      serie(3, 'curl', 14, 10), // record
      serie(4, 'squat', 105, 5), // record
    ];
    const records = tousLesRecords(toutes);
    expect(records.map((r) => [r.exerciseId, r.serie.actualKg])).toEqual([
      ['squat', 105],
      ['curl', 14],
      ['squat', 102.5],
    ]);
  });

  it('le premier passage sur un exercice n’est jamais un record', () => {
    expect(tousLesRecords([serie(1, 'squat', 100, 5), serie(1, 'squat', 105, 5)])).toEqual([]);
  });

  it('deux identifiants ne fusionnent jamais', () => {
    // Même mouvement, deux programmes : 60 kg sous MASS ne bat pas 100 kg sous POWER…
    const toutes = [
      serie(1, 'power:bench', 100, 5),
      serie(2, 'mass:bench', 60, 8),
      serie(3, 'mass:bench', 62.5, 8), // … mais bat SON historique.
    ];
    expect(tousLesRecords(toutes).map((r) => r.exerciseId)).toEqual(['mass:bench']);
  });

  it('« Voir tout » : rangés par exercice, le plus récemment battu d’abord', () => {
    const toutes = [
      serie(1, 'squat', 100, 5),
      serie(1, 'curl', 12, 10),
      serie(2, 'squat', 105, 5),
      serie(3, 'curl', 14, 10),
      serie(4, 'curl', 16, 10),
    ];
    const groupes = recordsParExercice(tousLesRecords(toutes));
    expect(groupes.map((g) => [g.exerciseId, g.records.length])).toEqual([
      ['curl', 2],
      ['squat', 1],
    ]);
  });
});

describe('§4.3 — un exercice', () => {
  it('la meilleure série de chaque séance, de la plus ancienne à la plus récente', () => {
    const toutes = [
      serie(1, 'squat', 100, 5),
      serie(1, 'squat', 100, 4),
      serie(2, 'squat', 102.5, 3),
      serie(2, 'squat', 95, 8),
      serie(3, 'squat', 102.5, 5),
    ];
    const h = historiqueExercice(toutes, 'squat')!;
    expect(h.unite).toBe('kg');
    expect(h.points.map((p) => [p.sessionId, p.valeur, p.serie.actualReps])).toEqual([
      [1, 100, 5],
      [2, 102.5, 3],
      [3, 102.5, 5],
    ]);
  });

  it('poids du corps : la courbe est en répétitions', () => {
    const h = historiqueExercice(
      [serie(1, 'tractions', null, 8), serie(2, 'tractions', 0, 10)],
      'tractions',
    )!;
    expect(h.unite).toBe('reps');
    expect(h.points.map((p) => p.valeur)).toEqual([8, 10]);
  });

  it('saut en cm (le plus loin), sprint en s (le plus court)', () => {
    const saut = (id: number, cm: number) =>
      serie(id, 'broad-jump', null, null, { measureValue: cm, measureUnit: 'cm' });
    const h = historiqueExercice([saut(1, 240), saut(1, 244), saut(2, 248)], 'broad-jump')!;
    expect(h.unite).toBe('cm');
    expect(h.points.map((p) => p.valeur)).toEqual([244, 248]);
  });

  it('une série ratée ne trace rien ; un exercice sans série qui compte n’a pas de courbe', () => {
    const toutes = [
      serie(1, 'squat', 100, 5),
      serie(2, 'squat', 120, 1, { failed: true }),
      serie(1, 'farmer', 40, null, { measureValue: 20, measureUnit: 'm' }),
    ];
    expect(historiqueExercice(toutes, 'squat')!.points).toHaveLength(1);
    expect(historiqueExercice(toutes, 'farmer')).toBeNull();
    expect(historiqueExercice(toutes, 'inconnu')).toBeNull();
  });

  it('la liste à choisir : les exercices qui comptent, le plus récent d’abord', () => {
    const toutes = [
      serie(1, 'squat', 100, 5),
      serie(1, 'farmer', 40, null, { measureValue: 20, measureUnit: 'm' }),
      serie(2, 'squat', 100, 5),
      serie(2, 'curl', 12, 10),
    ];
    expect(exercicesSuivis(toutes).map((e) => [e.exerciseId, e.seances])).toEqual([
      ['curl', 1],
      ['squat', 2],
    ]);
  });
});

describe('§4.4 — tonnage par semaine', () => {
  it('kg × reps des séries chargées ; le poids du corps n’y entre pas', () => {
    const series = [
      serie(1, 'squat', 100, 5, { week: 1 }),
      serie(1, 'tractions', 0, 10, { week: 1 }),
      serie(2, 'squat', 100, 5, { week: 2 }),
      serie(2, 'squat', 100, 5, { week: 2 }),
    ];
    expect(tonnageParSemaine([1, 2, 3], series)).toEqual([
      { week: 1, kg: 500 },
      { week: 2, kg: 1000 },
      { week: 3, kg: 0 },
    ]);
  });
});
