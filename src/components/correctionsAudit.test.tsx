/**
 * Corrections rapides de l'audit du 4 décembre (quick wins QW3, QW6, QW7).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mesureSansDefaut } from './ExerciseCard';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('QW7 — un saut ou un chrono sans historique s’ouvre VIDE', () => {
  it('sauts (cm) et chronos au dixième (s) : pas de valeur par défaut', () => {
    expect(mesureSansDefaut({ unit: 'cm', step: 5 })).toBe(true);
    expect(mesureSansDefaut({ unit: 's', step: 0.1 })).toBe(true);
  });
  it('portés, tenues et reps gardent la leur', () => {
    expect(mesureSansDefaut({ unit: 'm', step: 5 })).toBe(false);
    expect(mesureSansDefaut({ unit: 's', step: 5 })).toBe(false); // tenue
    expect(mesureSansDefaut({ unit: '', step: 1 })).toBe(false); // reps
    expect(mesureSansDefaut(null)).toBe(false);
  });
  it('valider sans mesure est refusé, et dit pourquoi', () => {
    const src = lire('./ExerciseCard.tsx');
    expect(src).toContain('if (measure && value === null)');
    expect(src).toContain('avant de valider.');
    // Effacer la case ne la remet plus au minimum du curseur.
    expect(src).not.toContain('setValue(v ?? measure.min)');
  });
});

describe('QW3 — LADIES : plus d’onglet qui ne mène nulle part', () => {
  it('Mesures n’est pas dans le menu LADIES ; Progrès y est, avec son écran', () => {
    const src = lire('../screens/femmes/Pieces.tsx');
    const menu = src.slice(src.indexOf('const ONGLETS'), src.indexOf('export function NavFemmes'));
    expect(menu).not.toMatch(/id: 'mesures'/);
    for (const id of ['majk', 'aujourdhui', 'semaine', 'nutrition', 'progres', 'reglages'])
      expect(menu).toContain(`id: '${id}'`);
    // Un onglet du menu mène TOUJOURS à un écran : c'était le défaut de l'audit.
    const ecrans = lire('../screens/femmes/EcransFemmes.tsx');
    expect(ecrans).toMatch(/else if \(o === 'progres'\) onNaviguer\('progres'\)/);
    expect(ecrans).toMatch(/if \(vue === 'progres'\) \{\s*return <FemmesProgres/);
  });
});

describe('QW6 — pas d’« inscription » dans une appli sans inscription', () => {
  it('le badge du premier cycle dit « Disponible »', () => {
    expect(lire('../engine/acces.ts')).not.toContain('Disponible dès l’inscription');
  });
});
