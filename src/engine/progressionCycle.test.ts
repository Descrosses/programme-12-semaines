/**
 * « Ta progression » de la fin de cycle (`regles-fin-de-cycle.md` §8.1, §8.2,
 * lot 2 VALIDÉ le 19 décembre) : deux séries réellement faites, posées côte
 * à côte — aucune formule, aucune note, aucun classement.
 */
import { describe, expect, it } from 'vitest';
import { LIGNES_VISIBLES } from '../data/finDeCycle';
import {
  boutonDesAutres,
  ligneDeLExercice,
  phraseDuCompte,
  progressionDuCycle,
  serieEcrite,
  type SerieDuCycle,
} from './progressionCycle';

let horloge = 0;
/** Une série chargée (ou au poids du corps : 0 kg). */
function serie(
  exerciseId: string,
  sessionId: number,
  week: number,
  kg: number | null,
  reps: number,
  plus: Partial<SerieDuCycle> = {},
): SerieDuCycle {
  horloge += 1000;
  return {
    sessionId,
    exerciseId,
    week,
    doneAt: sessionId * 1_000_000 + horloge,
    actualKg: kg,
    actualReps: reps,
    measureValue: null,
    failed: false,
    ...plus,
  };
}
const mesure = (
  exerciseId: string,
  sessionId: number,
  week: number,
  valeur: number,
  unite: string,
): SerieDuCycle => ({
  sessionId,
  exerciseId,
  week,
  doneAt: sessionId * 1_000_000,
  actualKg: null,
  actualReps: null,
  measureValue: valeur,
  measureUnit: unite,
  failed: false,
});

describe('§8.1 — la ligne d’un exercice', () => {
  it('la meilleure série de la PREMIÈRE séance contre la meilleure de la DERNIÈRE', () => {
    const series = [
      serie('squat', 1, 1, 80, 8),
      serie('squat', 1, 1, 80, 6),
      // Une séance du milieu, bien meilleure : elle n'entre pas dans la ligne.
      serie('squat', 2, 2, 120, 8),
      serie('squat', 3, 4, 85, 8),
      serie('squat', 3, 4, 90, 8),
    ];
    expect(ligneDeLExercice('squat', series)).toEqual({
      exerciseId: 'squat',
      type: 'charge',
      premiere: '80 kg × 8',
      derniere: '90 kg × 8',
      semaines: 'sem. 1 → sem. 4',
      ecart: '+10 kg',
      sens: 'mieux',
    });
  });

  it('« meilleure » = le plus de kilos, puis le plus de répétitions', () => {
    const series = [
      serie('curl', 1, 1, 20, 12),
      serie('curl', 1, 1, 22.5, 6),
      serie('curl', 2, 3, 22.5, 6),
      serie('curl', 2, 3, 22.5, 9),
    ];
    const l = ligneDeLExercice('curl', series)!;
    expect(l.premiere).toBe('22,5 kg × 6');
    expect(l.derniere).toBe('22,5 kg × 9');
    expect(l.ecart).toBe('+3 reps');
  });

  it('l’écart : les kilos s’ils diffèrent, sinon les répétitions, sinon « = »', () => {
    const cas = (a: [number, number], b: [number, number]) =>
      ligneDeLExercice('x', [serie('x', 1, 1, a[0], a[1]), serie('x', 2, 2, b[0], b[1])])!;
    expect(cas([60, 10], [65, 6])).toMatchObject({ ecart: '+5 kg', sens: 'mieux' });
    expect(cas([60, 10], [57.5, 12])).toMatchObject({ ecart: '−2,5 kg', sens: 'moins' });
    expect(cas([60, 10], [60, 11])).toMatchObject({ ecart: '+1 rep', sens: 'mieux' });
    expect(cas([60, 10], [60, 8])).toMatchObject({ ecart: '−2 reps', sens: 'moins' });
    expect(cas([60, 10], [60, 10])).toMatchObject({ ecart: '=', sens: 'egal' });
  });

  it('la ligne montre les deux séries : « +5 kg » ne cache pas les répétitions en moins', () => {
    const l = ligneDeLExercice('x', [serie('x', 1, 1, 60, 10), serie('x', 2, 4, 65, 6)])!;
    expect(`${l.premiere} → ${l.derniere}`).toBe('60 kg × 10 → 65 kg × 6');
  });

  it('au poids du corps : des répétitions, jamais « 0 kg »', () => {
    const l = ligneDeLExercice('tractions', [
      serie('tractions', 1, 1, null, 8),
      serie('tractions', 2, 4, 0, 10),
    ])!;
    expect(l).toMatchObject({ premiere: '8 reps', derniere: '10 reps', ecart: '+2 reps' });
    expect(serieEcrite(serie('t', 1, 1, null, 1), 'charge')).toBe('1 rep');
  });

  it('il faut une série comparable dans DEUX séances du cycle', () => {
    // Quatre séries, une seule séance.
    expect(ligneDeLExercice('x', [serie('x', 1, 1, 60, 10), serie('x', 1, 1, 60, 9)])).toBeNull();
    // Aucune série.
    expect(ligneDeLExercice('x', [serie('y', 1, 1, 60, 10)])).toBeNull();
  });

  it('une série ratée, une tenue ou un porté ne se comparent jamais', () => {
    // La deuxième séance n'a qu'une série ratée : rien à comparer.
    expect(
      ligneDeLExercice('x', [serie('x', 1, 1, 60, 10), serie('x', 2, 2, 70, 3, { failed: true })]),
    ).toBeNull();
    // Une tenue en secondes (pas un sprint) : jamais.
    expect(
      ligneDeLExercice('gainage', [
        mesure('gainage', 1, 1, 30, 's'),
        mesure('gainage', 2, 2, 45, 's'),
      ]),
    ).toBeNull();
    // Un porté en mètres : jamais.
    expect(
      ligneDeLExercice('farmer', [
        mesure('farmer', 1, 1, 20, 'm'),
        mesure('farmer', 2, 2, 30, 'm'),
      ]),
    ).toBeNull();
  });

  it('une série ratée n’est pas « la meilleure » de sa séance', () => {
    const l = ligneDeLExercice('x', [
      serie('x', 1, 1, 60, 10),
      serie('x', 2, 2, 100, 1, { failed: true }),
      serie('x', 2, 2, 62.5, 10),
    ])!;
    expect(l.derniere).toBe('62,5 kg × 10');
  });

  it('un saut se lit en cm, plus loin = mieux', () => {
    const l = ligneDeLExercice('saut', [
      mesure('saut', 1, 1, 220, 'cm'),
      mesure('saut', 2, 4, 228, 'cm'),
    ])!;
    expect(l).toMatchObject({
      premiere: '220 cm',
      derniere: '228 cm',
      ecart: '+8 cm',
      sens: 'mieux',
    });
  });

  it('deux séances de la même semaine : la semaine n’est écrite qu’une fois', () => {
    const l = ligneDeLExercice('x', [serie('x', 1, 2, 60, 10), serie('x', 2, 2, 60, 11)])!;
    expect(l.semaines).toBe('sem. 2');
  });

  it('un identifiant = un exercice : rien ne fusionne', () => {
    const series = [serie('squat-barre', 1, 1, 80, 8), serie('squat-smith', 2, 2, 90, 8)];
    expect(ligneDeLExercice('squat-barre', series)).toBeNull();
    expect(ligneDeLExercice('squat-smith', series)).toBeNull();
  });
});

describe('§8.2 — le bloc', () => {
  /** Dix exercices du programme ; `a` et `f` ouvrent ses deux séances. */
  const ORDRE = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  const OUVERTURES = ['a', 'f'];
  const deux = (id: string, avant: [number, number], apres: [number, number]) => [
    serie(id, 1, 1, avant[0], avant[1]),
    serie(id, 2, 4, apres[0], apres[1]),
  ];
  const series = [
    ...deux('a', [80, 8], [90, 8]),
    ...deux('b', [20, 10], [20, 10]),
    ...deux('c', [30, 10], [27.5, 10]),
    ...deux('f', [60, 8], [60, 10]),
    ...deux('g', [15, 12], [17.5, 12]),
    // Hors programme : remplacé à la main.
    ...deux('libre:rowing', [40, 10], [45, 10]),
    // Fait une seule fois : pas comparé.
    serie('h', 1, 1, 50, 8),
  ];
  const bloc = progressionDuCycle({ series, ordre: ORDRE, ouvertures: OUVERTURES });

  it('le compte : comparés, en hausse, stables, en baisse', () => {
    expect(bloc.compte).toEqual({ compares: 6, hausse: 4, stables: 1, baisse: 1 });
    expect(phraseDuCompte(bloc.compte)).toBe(
      '6 exercices comparés : 4 en hausse, 1 stable, 1 en baisse.',
    );
  });

  it('visibles : l’exercice qui OUVRE chaque séance, dans l’ordre du programme', () => {
    expect(bloc.cas).toBe('liste');
    expect(bloc.visibles.map((l) => l.exerciseId)).toEqual(['a', 'f']);
  });

  it('le reste est replié : ordre du programme, les exercices hors programme en dernier', () => {
    expect(bloc.autres.map((l) => l.exerciseId)).toEqual(['b', 'c', 'g', 'libre:rowing']);
  });

  it('aucun classement : une baisse garde sa place dans le programme', () => {
    const rang = bloc.autres.map((l) => l.sens);
    expect(rang).toEqual(['egal', 'moins', 'mieux', 'mieux']);
  });

  it('six lignes visibles au plus', () => {
    expect(LIGNES_VISIBLES).toBe(6);
    const ids = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8'];
    const b = progressionDuCycle({
      series: ids.flatMap((id) => deux(id, [50, 8], [55, 8])),
      ordre: ids,
      ouvertures: ids,
    });
    expect(b.visibles).toHaveLength(6);
    expect(b.autres.map((l) => l.exerciseId)).toEqual(['o7', 'o8']);
  });

  it('une ouverture qui n’est pas comparée ne prend pas de place', () => {
    const b = progressionDuCycle({
      series: [...deux('b', [20, 10], [22.5, 10]), ...deux('f', [60, 8], [60, 10])],
      ordre: ORDRE,
      ouvertures: OUVERTURES,
    });
    expect(b.visibles.map((l) => l.exerciseId)).toEqual(['f']);
    expect(b.autres.map((l) => l.exerciseId)).toEqual(['b']);
  });

  it('aucune ouverture comparée : les premières lignes du programme, jamais tout replié', () => {
    const b = progressionDuCycle({
      series: [...deux('b', [20, 10], [22.5, 10]), ...deux('c', [30, 10], [30, 12])],
      ordre: ORDRE,
      ouvertures: OUVERTURES,
    });
    expect(b.visibles.map((l) => l.exerciseId)).toEqual(['b', 'c']);
    expect(b.autres).toEqual([]);
  });

  it('tout est stable : une phrase remplace la liste', () => {
    const b = progressionDuCycle({
      series: [...deux('a', [80, 8], [80, 8]), ...deux('b', [20, 10], [20, 10])],
      ordre: ORDRE,
      ouvertures: OUVERTURES,
    });
    expect(b.cas).toBe('stable');
    expect(b.visibles).toEqual([]);
    expect(phraseDuCompte(b.compte)).toBe('2 exercices comparés : 2 stables.');
  });

  it('rien à comparer : aucun exercice fait dans deux séances', () => {
    const b = progressionDuCycle({
      series: [serie('a', 1, 1, 80, 8), serie('b', 2, 2, 20, 10)],
      ordre: ORDRE,
      ouvertures: OUVERTURES,
    });
    expect(b.cas).toBe('rien');
    expect(b.compte.compares).toBe(0);
  });

  it('un groupe à zéro n’est pas écrit ; un seul exercice : au singulier', () => {
    expect(phraseDuCompte({ compares: 1, hausse: 1, stables: 0, baisse: 0 })).toBe(
      '1 exercice comparé : 1 en hausse.',
    );
    expect(phraseDuCompte({ compares: 29, hausse: 19, stables: 8, baisse: 2 })).toBe(
      '29 exercices comparés : 19 en hausse, 8 stables, 2 en baisse.',
    );
    expect(phraseDuCompte({ compares: 3, hausse: 0, stables: 1, baisse: 2 })).toBe(
      '3 exercices comparés : 1 stable, 2 en baisse.',
    );
  });

  it('le bouton du reste : « les N autres », ou « l’autre »', () => {
    expect(boutonDesAutres(25)).toBe('Voir les 25 autres exercices');
    expect(boutonDesAutres(1)).toBe('Voir l’autre exercice');
  });

  it('chaque exercice comparé est montré UNE fois, visible ou replié', () => {
    const tous = [...bloc.visibles, ...bloc.autres].map((l) => l.exerciseId);
    expect(new Set(tous).size).toBe(tous.length);
    expect(tous).toHaveLength(bloc.compte.compares);
  });
});
