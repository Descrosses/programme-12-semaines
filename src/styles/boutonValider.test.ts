/**
 * Le bouton « Valider » grandit avec son texte (iPhone de Guillaume, 28
 * novembre) : en contraste S9-11, « Valider Deadlift conventionnel — série 2 »
 * passe sur deux lignes, et avec une hauteur FIXE le « 2 » sortait du cadre.
 * Ni la règle commune ni celles des thèmes ne doivent figer sa hauteur.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../screens/Session.module.css', import.meta.url), 'utf8');

/** Toutes les règles dont un sélecteur se termine par `.validate`. */
function reglesValidate(): string[] {
  const regles: string[] = [];
  const re = /([^{}]+)\{([^}]*)\}/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    const [, tete = '', corps = ''] = m;
    const selecteurs = tete.split(',').map((s) => s.trim());
    if (selecteurs.some((s) => /\.validate$/.test(s))) regles.push(corps);
  }
  return regles;
}

describe('bouton Valider : la hauteur suit le texte', () => {
  it('la règle commune pose une hauteur MINIMALE, pas une hauteur fixe', () => {
    const regles = reglesValidate();
    expect(regles.length).toBeGreaterThan(0);
    expect(regles.some((r) => /min-height:\s*var\(--tap\)/.test(r))).toBe(true);
  });

  it('aucune règle (POWER, MASS, LADIES) ne fige sa hauteur', () => {
    for (const r of reglesValidate()) {
      expect(r).not.toMatch(/(^|[\s;])height:/);
    }
  });
});
