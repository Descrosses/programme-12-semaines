/**
 * Remplacements de fin de cycle, lot 2 : le remplaçant en séance POWER.
 * Source : `regles-remplacements.md` (VALIDÉ), §1 et §4.
 */
import { describe, expect, it } from 'vitest';
import { REMPLACEMENTS_POWER } from '../data/remplacementsPower';
import type { DayIndex, WeekIndex } from '../data/types';
import { aideChargeVide, loadEntryFor } from './loadEntry';
import { getSession } from './getSession';
import {
  FORME_DE_CHARGE,
  idRemplacant,
  remplacantsDe,
  type ChoixRemplacements,
} from './remplacementsPower';
import { EMPTY_CONTEXT, type Occurrence, type SessionContext } from './types';

const LUNDI = 0 as DayIndex;
const SAMEDI = 5 as DayIndex;
const DIMANCHE = 6 as DayIndex;

const avec = (
  choix: ChoixRemplacements,
  history: SessionContext['history'] = {},
): SessionContext => ({
  ...EMPTY_CONTEXT,
  history,
  settings: { ...EMPTY_CONTEXT.settings, remplacements: choix },
});
const premier = (original: string) => remplacantsDe(original)[0]!;
const choix1 = (original: string): ChoixRemplacements => ({
  [original]: idRemplacant(premier(original)),
});

describe('sans choix, rien ne bouge', () => {
  it('les douze semaines sont identiques avec un choix vide', () => {
    for (const w of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as WeekIndex[]) {
      for (const d of [0, 2, 4, 5, 6] as DayIndex[]) {
        expect(getSession(w, d, avec({})), `S${w} J${d}`).toEqual(getSession(w, d, EMPTY_CONTEXT));
      }
    }
  });
});

describe('le remplaçant hérite de la ligne de l’original', () => {
  it('Nordic Curl → Leg curl : même place, séries, reps, repos, RPE ; nom du .md ; planche', () => {
    const avant = getSession(1, SAMEDI, EMPTY_CONTEXT)!;
    const apres = getSession(1, SAMEDI, avec(choix1('nordic-curl')))!;
    const i = avant.exercises.findIndex((e) => e.id === 'nordic-curl');
    const o = avant.exercises[i]!;
    const r = apres.exercises[i]!;
    expect(r.id).toBe('libre:leg-curl-allonge');
    expect(r.name).toBe('Leg curl allongé, tempo 4-0-1-0');
    expect([r.sets, r.work, r.restSec, r.targetRPE]).toEqual([
      o.sets,
      o.work,
      o.restSec,
      o.targetRPE,
    ]);
    expect(r.def.fiche).toBe('fiches/power12-leg-curl-allonge.webp');
    expect(apres.exercises.map((e) => e.id)).not.toContain('nordic-curl');
    expect(apres.exercises).toHaveLength(avant.exercises.length);
  });

  it('il dit ce qu’il remplace, sans reprendre les consignes de l’original', () => {
    const r = getSession(1, SAMEDI, avec(choix1('nordic-curl')))!.exercises.find(
      (e) => e.id === 'libre:leg-curl-allonge',
    )!;
    expect(r.adjustments).toEqual([
      expect.objectContaining({ source: 'remplacement', what: 'Remplace Nordic Curl' }),
    ]);
    expect(r.notes).toEqual([]);
    expect(r.def.intent).toBeUndefined();
    expect(r.alignable).toBeUndefined();
  });

  it('charge vide la première fois : l’écran dit de la choisir (machine, pas « PDC »)', () => {
    const r = getSession(1, SAMEDI, avec(choix1('nordic-curl')))!.exercises.find(
      (e) => e.id === 'libre:leg-curl-allonge',
    )!;
    expect(r.load.kg).toBeNull();
    expect(loadEntryFor(r).emptyLabel).toBe('—');
    expect(aideChargeVide(r, null)).toMatch(/^Première fois : choisis une charge/);
  });

  it('au poids du corps, « PDC » ; à l’élastique, aucun kilo', () => {
    const hollow = { 'dead-bug-cable': idRemplacant(remplacantsDe('dead-bug-cable')[1]!) };
    const h = getSession(1, 4 as DayIndex, avec(hollow))!.exercises.find(
      (e) => e.id === 'libre:hollow-hold',
    )!;
    expect(loadEntryFor(h).emptyLabel).toBe('PDC');
    const elastique = {
      'cable-external-rotation': idRemplacant(remplacantsDe('cable-external-rotation')[1]!),
    };
    const e = getSession(1, 2 as DayIndex, avec(elastique))!.exercises.find((x) =>
      x.id.includes('elastique'),
    )!;
    expect(e.load).toMatchObject({ kg: null, shape: 'text', text: 'Élastique' });
  });

  it('sa charge vient de SON historique, jamais de celui de l’original', () => {
    const id = idRemplacant(premier('nordic-curl'));
    const occ = (exerciseId: string, kg: number): Occurrence => ({
      exerciseId,
      week: 1,
      day: SAMEDI,
      kg,
      plannedKg: null,
      rpe: null,
      failed: false,
      targetRPE: null,
      completed: true,
    });
    const r = getSession(
      2,
      SAMEDI,
      avec(choix1('nordic-curl'), { [id]: [occ(id, 35)] }),
    )!.exercises.find((e) => e.id === id)!;
    expect(r.load).toMatchObject({ kg: 35, source: 'historique' });
    const sansLui = getSession(
      2,
      SAMEDI,
      avec(choix1('nordic-curl'), { 'nordic-curl': [occ('nordic-curl', 20)] }),
    )!.exercises.find((e) => e.id === id)!;
    expect(sansLui.load.kg).toBeNull();
  });

  it('le remplaçant de l’Incline Dumbbell Press garde la montée en charge du dimanche', () => {
    const r = getSession(1, DIMANCHE, avec(choix1('incline-db-press')))!.exercises.find(
      (e) => e.id === idRemplacant(premier('incline-db-press')),
    )!;
    expect(r.monteeEnCharge).toBe(true);
  });

  it('un superset reste un superset (Ab Wheel du lundi en S5)', () => {
    const avant = getSession(5, LUNDI, EMPTY_CONTEXT)!.exercises.find((e) => e.id === 'ab-wheel')!;
    expect(avant.superset).toBeDefined();
    const r = getSession(5, LUNDI, avec(choix1('ab-wheel')))!.exercises.find(
      (e) => e.id === idRemplacant(premier('ab-wheel')),
    )!;
    expect(r.superset).toBe(avant.superset);
  });

  it('un choix hors liste est ignoré : l’original revient', () => {
    const s = getSession(1, SAMEDI, avec({ 'nordic-curl': 'libre:hack-squat' }))!;
    expect(s.exercises.map((e) => e.id)).toContain('nordic-curl');
  });

  it('chaque remplaçant a une forme de charge', () => {
    for (const r of REMPLACEMENTS_POWER.flatMap((l) => l.remplacants)) {
      expect(FORME_DE_CHARGE[r.exercice], r.exercice).toBeDefined();
    }
  });
});
