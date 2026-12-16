/**
 * La case « Charge » vide, programme par programme (Guillaume, 16 décembre :
 * « le poids affiché constamment "PDC" lorsqu'il n'a pas été rempli. Ce qui
 * est faux […] Vérifier l'ensemble des programmes »).
 *
 * Règle : « PDC » seulement sur un mouvement EXPLICITEMENT au poids du corps
 * (`bodyweight`) ; « — » partout ailleurs, et « — » s'écrit en petit et gris
 * (une case vide, pas une valeur).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MODULES } from '../programmes/registre';
import { creerModuleImporte } from '../programmes/perso/module';
import { validerProgramme } from '../engine/perso/valider';
import { EMPTY_CONTEXT } from '../engine/types';
import { loadEntryFor } from '../engine/loadEntry';
import type { ModuleProgramme } from '../programmes/types';
import { showsLoadField } from './ExerciseCard';

const texte = readFileSync(
  new URL('../engine/perso/__fixtures__/training1.json', import.meta.url),
  'utf8',
);
const v = validerProgramme(texte);
if (!v.ok) throw new Error('fixture invalide');
const IMPORTE = creerModuleImporte({
  cle: 'perso-essai-1',
  uid: v.programme.uid,
  rev: 1,
  nom: v.programme.nom,
  importeLe: '2026-11-16',
  archive: false,
  texte,
  document: v.programme,
  reponses: { dureeSemaines: 8 },
});

/** Chaque case de charge affichée, programme par programme. */
function cases(m: ModuleProgramme) {
  const out: { nom: string; shape: string; vide: string; valeur: boolean }[] = [];
  for (const w of m.semaines)
    for (const d of m.joursDeLaSemaine(w)) {
      const s = m.getSession(w, d, EMPTY_CONTEXT);
      for (const ex of s?.exercises ?? []) {
        if (!showsLoadField(ex)) continue;
        const e = loadEntryFor(ex);
        out.push({
          nom: ex.name,
          shape: ex.load.shape,
          vide: e.emptyLabel,
          valeur: e.emptyIsValue,
        });
      }
    }
  return out;
}

const parId = (id: string) => MODULES.find((m) => m.id === id)!;

describe('la case « Charge » vide ne dit jamais « PDC » sans raison', () => {
  for (const [nom, m] of [
    ['MASS CONGESTION', parId('mass4')],
    ['MASS FORCE', parId('mass-force')],
    ['un programme importé', IMPORTE],
  ] as const) {
    it(`${nom} : « — » sur chaque exercice, jamais « PDC »`, () => {
      const c = cases(m);
      expect(c.length).toBeGreaterThan(15);
      expect(c.filter((x) => x.vide === 'PDC').map((x) => x.nom)).toEqual([]);
      expect(c.every((x) => !x.valeur)).toBe(true);
    });
  }

  it('POWER : « PDC » seulement au poids du corps, « — » sur une poulie ou un saut', () => {
    const c = cases(parId('power12'));
    for (const x of c)
      expect(x.vide, `${x.nom} [${x.shape}]`).toBe(x.shape === 'bodyweight' ? 'PDC' : '—');
    expect(c.some((x) => x.vide === 'PDC')).toBe(true);
  });
});
