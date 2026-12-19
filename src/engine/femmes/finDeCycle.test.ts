/**
 * La fin d'un cycle LADIES (`regles-fin-de-cycle.md` §8.3, lot 2 VALIDÉ le 19
 * décembre) : ses chiffres et « Ta progression », lus dans SES séances.
 */
import { describe, expect, it } from 'vitest';
import { PHASES } from '../../data/femmes/phases';
import type { DayIndex } from '../../data/femmes/types';
import { ORDRE } from './avancement';
import {
  chiffresFemmes,
  ordreFemmes,
  progressionFemmes,
  type SeanceFemmesDuCycle,
} from './finDeCycle';
import { exercicesEnRepetitions } from './progres';
import type { ExerciseRecord } from './types';

const ligne = (exerciseId: string, tours: [number, number | null][]): ExerciseRecord => ({
  exerciseId,
  week: 1,
  day: 0,
  date: '2026-10-05',
  version: 'salle',
  planned: 10,
  actual: Math.min(...tours.map((t) => t[0])),
  kg: tours[tours.length - 1]?.[1] ?? null,
  ressenti: 'ok',
  remarque: null,
  tours: tours.map(([reps, kg]) => ({ reps, kg })),
});

let numero = 0;
function seance(
  rang: number,
  exercices: ExerciseRecord[],
  plus: Partial<SeanceFemmesDuCycle> = {},
): SeanceFemmesDuCycle {
  const c = ORDRE[rang]!;
  numero += 1;
  return {
    id: numero,
    semaine: c.semaine,
    jour: c.jour as DayIndex,
    date: `2026-10-${String(rang + 1).padStart(2, '0')}`,
    terminee: true,
    exercices,
    ...plus,
  };
}

describe('§8.2 — l’ordre de LADIES', () => {
  const { ordre, ouvertures } = ordreFemmes();

  it('visibles : le premier exercice de chacune de ses trois phases, maison et salle', () => {
    const attendu = Object.values(PHASES).flatMap((p) => [
      p.circuit[0]!.maison,
      p.circuit[0]!.salle,
    ]);
    expect(ouvertures).toEqual([...new Set(attendu)]);
    expect(ouvertures.length).toBeLessThanOrEqual(6);
  });

  it('chaque exercice du programme une fois, phase après phase', () => {
    expect(new Set(ordre).size).toBe(ordre.length);
    const tous = Object.values(PHASES).flatMap((p) =>
      p.circuit.flatMap((l) => [l.maison, l.salle]),
    );
    expect([...ordre].sort()).toEqual([...new Set(tous)].sort());
    expect(ordre[0]).toBe(PHASES[1].circuit[0]!.maison);
  });
});

describe('§8.3 — les trois chiffres d’un cycle LADIES', () => {
  it('séances faites / 30 : « non faite » ne compte pas', () => {
    const duCycle = [
      seance(0, []),
      seance(1, []),
      seance(2, [], { terminee: false, sautee: true }),
    ];
    expect(chiffresFemmes(duCycle, duCycle)).toMatchObject({ faites: 2, prevues: 30 });
  });

  it('tonnage : les tours chargés des exercices en répétitions ; tout au poids du corps = 0', () => {
    const chargee = [
      seance(0, [
        ligne('presse-cuisses', [
          [10, 40],
          [10, 40],
          [8, 45],
        ]),
      ]),
    ];
    expect(chiffresFemmes(chargee, chargee).tonnageKg).toBe(10 * 40 + 10 * 40 + 8 * 45);
    const pdc = [
      seance(0, [
        ligne('squat-pdc', [
          [12, null],
          [12, null],
        ]),
      ]),
    ];
    expect(chiffresFemmes(pdc, pdc).tonnageKg).toBe(0);
  });

  it('le gainage n’entre ni dans le tonnage, ni dans les records', () => {
    expect(exercicesEnRepetitions().has('planche-genoux')).toBe(false);
    const s = [
      seance(0, [ligne('planche-genoux', [[20, 5]])]),
      seance(1, [ligne('planche-genoux', [[40, 5]])]),
    ];
    expect(chiffresFemmes(s, s)).toMatchObject({ records: 0, tonnageKg: 0 });
  });

  it('records DU cycle, jugés sur toutes les séances LADIES du téléphone', () => {
    // Un ancien cycle a déjà fait 50 kg × 10 : 45 kg × 10 n'est pas un record.
    const ancienne = seance(0, [ligne('presse-cuisses', [[10, 50]])]);
    const duCycle = [
      seance(1, [ligne('presse-cuisses', [[10, 40]])]),
      seance(2, [ligne('presse-cuisses', [[10, 45]])]),
      seance(3, [ligne('presse-cuisses', [[10, 55]])]),
    ];
    expect(chiffresFemmes(duCycle, [ancienne, ...duCycle]).records).toBe(1);
    // Sans l'ancien cycle, les deux hausses sont des records.
    expect(chiffresFemmes(duCycle, duCycle).records).toBe(2);
    // Les records de l'ancien cycle ne sont pas comptés ici.
    const reprise = [seance(4, [ligne('presse-cuisses', [[10, 30]])])];
    expect(chiffresFemmes(reprise, [...duCycle, ...reprise]).records).toBe(0);
  });
});

describe('§8.1 — « Ta progression » d’un cycle LADIES', () => {
  it('le meilleur tour de la première séance contre celui de la dernière', () => {
    const bloc = progressionFemmes([
      seance(0, [
        ligne('presse-cuisses', [
          [10, 40],
          [10, 40],
        ]),
        ligne('squat-pdc', [[12, null]]),
      ]),
      seance(1, [
        ligne('presse-cuisses', [
          [10, 45],
          [10, 50],
        ]),
        ligne('squat-pdc', [[15, null]]),
      ]),
    ]);
    expect(bloc.cas).toBe('liste');
    const de = (id: string) => [...bloc.visibles, ...bloc.autres].find((l) => l.exerciseId === id)!;
    expect(de('presse-cuisses')).toMatchObject({
      premiere: '40 kg × 10',
      derniere: '50 kg × 10',
      ecart: '+10 kg',
      semaines: 'sem. 1',
    });
    expect(de('squat-pdc')).toMatchObject({
      premiere: '12 reps',
      derniere: '15 reps',
      ecart: '+3 reps',
    });
  });

  it('maison et salle restent deux exercices : passer de l’une à l’autre coupe la comparaison', () => {
    const bloc = progressionFemmes([
      seance(0, [ligne('squat-pdc', [[12, null]])]),
      seance(1, [ligne('presse-cuisses', [[10, 40]])]),
    ]);
    expect(bloc.cas).toBe('rien');
  });

  it('le gainage n’est pas comparé', () => {
    const bloc = progressionFemmes([
      seance(0, [ligne('planche-genoux', [[20, null]])]),
      seance(1, [ligne('planche-genoux', [[40, null]])]),
    ]);
    expect(bloc.cas).toBe('rien');
  });

  it('à la maison, charges fixes : tout stable se dit en une phrase, pas en liste', () => {
    const bloc = progressionFemmes([
      seance(0, [ligne('squat-pdc', [[12, null]])]),
      seance(1, [ligne('squat-pdc', [[12, null]])]),
    ]);
    expect(bloc.cas).toBe('stable');
    expect(bloc.compte).toEqual({ compares: 1, hausse: 0, stables: 1, baisse: 0 });
  });
});
