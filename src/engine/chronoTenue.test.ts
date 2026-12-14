/**
 * Le chrono de tenue (`regles-chrono-tenue.md`, VALIDÉ le 14 décembre).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHRONO_TENUE, etatTenue, libellePhase, phasesTenue, tempsTenu } from './chronoTenue';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const md = lire('../../regles-chrono-tenue.md');

describe('regles-chrono-tenue.md ↔ CHRONO_TENUE', () => {
  it('le .md est VALIDÉ, et ses durées sont celles du code', () => {
    expect(md).toMatch(/Statut : VALIDÉ par Guillaume le 14 décembre 2026/);
    expect(md).toMatch(/\| 1 +\| Mise en place avant la tenue +\| 3 s/);
    expect(md).toMatch(/\| 2 +\| Changement de côté +\| 10 s/);
    expect(CHRONO_TENUE).toEqual({ miseEnPlaceSec: 3, changementSec: 10 });
  });
});

describe('les phases', () => {
  it('sans côté : mise en place puis la tenue', () => {
    expect(phasesTenue(30, false)).toEqual([
      { type: 'mise-en-place', sec: 3 },
      { type: 'cote', rang: null, sec: 30 },
    ]);
  });

  it('par côté : 1er côté, changement de 10 s, 2e côté, chacun sur la durée choisie', () => {
    expect(phasesTenue(40, true).map((p) => [p.type, p.sec])).toEqual([
      ['mise-en-place', 3],
      ['cote', 40],
      ['changement', 10],
      ['cote', 40],
    ]);
    expect(phasesTenue(40, true).map(libellePhase)).toEqual([
      'Mets-toi en place',
      '1er côté',
      'Change de côté',
      '2e côté',
    ]);
  });

  it('l’état se lit sur le temps écoulé (une mise en veille ne décale rien)', () => {
    const p = phasesTenue(30, true);
    expect(etatTenue(p, 0)).toMatchObject({ phase: { type: 'mise-en-place' }, restant: 3 });
    expect(etatTenue(p, 3000)).toMatchObject({ phase: { rang: 1 }, restant: 30 });
    expect(etatTenue(p, 3000 + 12_500)).toMatchObject({ phase: { rang: 1 }, restant: 18 });
    expect(etatTenue(p, 33_000)).toMatchObject({ phase: { type: 'changement' }, restant: 10 });
    expect(etatTenue(p, 43_000)).toMatchObject({ phase: { rang: 2 }, restant: 30 });
    expect(etatTenue(p, 73_000)).toMatchObject({ fini: true, phase: null });
  });
});

describe('« Arrêter » : le temps tenu', () => {
  const p = phasesTenue(30, true);
  it('pendant la mise en place : rien ne change', () => {
    expect(tempsTenu(p, 2000)).toBeNull();
  });
  it('pendant le 1er côté : ce qui a été tenu', () => {
    expect(tempsTenu(p, 3000 + 18_400)).toBe(18);
  });
  it('pendant le changement : le 1er côté compte pour sa durée complète', () => {
    expect(tempsTenu(p, 36_000)).toBe(30);
  });
  it('pendant le 2e côté : le côté le plus faible', () => {
    expect(tempsTenu(p, 43_000 + 22_000)).toBe(22);
  });
  it('sans côté', () => {
    expect(tempsTenu(phasesTenue(45, false), 3000 + 40_000)).toBe(40);
  });
});
