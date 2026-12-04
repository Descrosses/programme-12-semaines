/**
 * La carte « Bien démarrer » (`regles-premier-lancement.md` §7).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ETAPES_BIEN_DEMARRER, TITRE_BIEN_DEMARRER } from '../data/bienDemarrer';
import { carteBienDemarrer, montrerBienDemarrer, sauvegardeFaite } from './bienDemarrer';

const REGLES = readFileSync('regles-premier-lancement.md', 'utf8');
const RIEN = { seance: false, cible: false, sauvegarde: false };
const TOUT = { seance: true, cible: true, sauvegarde: true };

/** Les lignes du tableau du §7 : étape | précision | … */
const lignes = (() => {
  const debut = REGLES.indexOf('## 7.');
  const fin = REGLES.indexOf('## 8.');
  return REGLES.slice(debut, fin)
    .split('\n')
    .filter((l) => l.startsWith('|') && !/^\|\s*(Étape|-)/.test(l))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    );
})();

describe('« Bien démarrer » — le .md fait foi', () => {
  it('trois étapes, titres et précisions mot pour mot, dans l’ordre', () => {
    expect(REGLES).toContain(`Carte « ${TITRE_BIEN_DEMARRER} »`);
    expect(lignes).toHaveLength(3);
    expect(ETAPES_BIEN_DEMARRER.map((e) => [e.titre, e.precision])).toEqual(
      lignes.map((l) => [l[0], l[1]]),
    );
    expect(ETAPES_BIEN_DEMARRER.map((e) => e.id)).toEqual(['seance', 'cible', 'sauvegarde']);
  });
});

describe('« Bien démarrer » — ce qui est coché', () => {
  it('compte les étapes faites, sans en inventer', () => {
    expect(carteBienDemarrer(RIEN)).toMatchObject({ faites: 0, total: 3, terminee: false });
    const une = carteBienDemarrer({ ...RIEN, seance: true });
    expect(une.faites).toBe(1);
    expect(une.etapes.map((e) => e.faite)).toEqual([true, false, false]);
    expect(carteBienDemarrer(TOUT)).toMatchObject({ faites: 3, terminee: true });
  });

  it('une sauvegarde = un export sur ce téléphone, ou un envoi en ligne RÉUSSI', () => {
    expect(sauvegardeFaite({ dernierExport: null, derniereReussiteEnLigne: null })).toBe(false);
    expect(sauvegardeFaite({ dernierExport: '2026-12-04', derniereReussiteEnLigne: null })).toBe(
      true,
    );
    expect(
      sauvegardeFaite({ dernierExport: null, derniereReussiteEnLigne: '2026-12-04T10:00:00Z' }),
    ).toBe(true);
  });
});

describe('« Bien démarrer » — quand la carte s’affiche', () => {
  it('dès qu’un programme est démarré, tant qu’il reste une étape', () => {
    const base = { programmeDemarre: true, dejaTerminee: false };
    expect(montrerBienDemarrer({ ...base, faits: RIEN })).toBe(true);
    expect(montrerBienDemarrer({ ...base, faits: { ...TOUT, sauvegarde: false } })).toBe(true);
  });

  it('jamais sans programme', () => {
    expect(montrerBienDemarrer({ programmeDemarre: false, dejaTerminee: false, faits: RIEN })).toBe(
      false,
    );
  });

  it('les trois étapes cochées : elle disparaît', () => {
    expect(montrerBienDemarrer({ programmeDemarre: true, dejaTerminee: false, faits: TOUT })).toBe(
      false,
    );
  });

  it('terminée une fois, elle ne revient pas — même si une étape se décoche', () => {
    // La cible effacée plus tard ne doit pas la faire réapparaître.
    expect(
      montrerBienDemarrer({
        programmeDemarre: true,
        dejaTerminee: true,
        faits: { ...TOUT, cible: false },
      }),
    ).toBe(false);
  });
});
