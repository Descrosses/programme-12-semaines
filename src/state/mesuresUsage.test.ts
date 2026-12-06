/**
 * Les deux compteurs en `localStorage` (`regles-mesures-usage.md` §4) : un
 * écart en minutes, jamais une heure ; borné ; 100 au plus ; un double
 * montage ne compte qu'une fois ; un stockage illisible ne casse rien.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  lireCompteurs,
  noterDemarrage,
  noterOuverture,
  noterProgresOuvert,
  oublierOuverture,
} from './mesuresUsage';

let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  oublierOuverture();
});

const MIN = 60_000;

describe('l’écart ouverture → « Démarrer »', () => {
  it('sans ouverture notée, rien', () => {
    noterDemarrage(10 * MIN);
    expect(lireCompteurs().delais).toEqual([]);
  });

  it('l’écart en minutes, au dixième ; jamais l’heure', () => {
    noterOuverture(1_000_000);
    noterDemarrage(1_000_000 + 2.54 * MIN);
    expect(lireCompteurs().delais).toEqual([2.5]);
    expect(store.get('majk.mesuresUsage')).not.toContain('1000000');
  });

  it('borné à 60 min ; un retour au premier plan repart de zéro', () => {
    noterOuverture(0);
    noterDemarrage(3 * 60 * MIN);
    noterOuverture(5 * 60 * MIN);
    noterDemarrage(5 * 60 * MIN + 1 * MIN);
    expect(lireCompteurs().delais).toEqual([60, 1]);
  });

  it('les 100 derniers seulement', () => {
    noterOuverture(0);
    for (let i = 0; i < 105; i += 1) noterDemarrage(i * 6_000);
    const d = lireCompteurs().delais;
    expect(d).toHaveLength(100);
    expect(d[99]).toBe(10.4);
  });
});

describe('les ouvertures des écrans Progrès', () => {
  it('un double montage (moins d’une seconde) ne compte qu’une fois', () => {
    noterProgresOuvert(10_000);
    noterProgresOuvert(10_400);
    noterProgresOuvert(12_000);
    expect(lireCompteurs().progres).toBe(2);
  });
});

describe('un stockage abîmé ne casse rien', () => {
  it('illisible : des compteurs vides', () => {
    store.set('majk.mesuresUsage', '{pas du json');
    expect(lireCompteurs()).toEqual({ delais: [], progres: 0 });
  });

  it('valeurs fausses écartées, jamais devinées', () => {
    store.set('majk.mesuresUsage', JSON.stringify({ delais: [2, -1, 'x', null, 4], progres: -3 }));
    expect(lireCompteurs()).toEqual({ delais: [2, 4], progres: 0 });
  });

  it('stockage refusé : aucune erreur', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('refusé');
      },
      setItem: () => {
        throw new Error('refusé');
      },
    });
    noterOuverture(0);
    expect(() => noterDemarrage(MIN)).not.toThrow();
    expect(() => noterProgresOuvert(5_000)).not.toThrow();
    expect(lireCompteurs()).toEqual({ delais: [], progres: 0 });
  });
});
