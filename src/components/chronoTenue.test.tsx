/**
 * Le chrono de tenue à l'écran (`regles-chrono-tenue.md`).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChronoTenue } from './ChronoTenue';
import { MASS4 } from '../programmes/mass4/module';
import { EMPTY_CONTEXT } from '../engine/types';
import type { RestTimer } from '../state/useRestTimer';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('à l’écran', () => {
  const timer = { prime: () => {}, state: null, finished: false } as unknown as RestTimer;
  const html = (secondes: number | null, parCote: boolean) =>
    renderToStaticMarkup(
      <ChronoTenue secondes={secondes} parCote={parCote} timer={timer} onTenu={() => {}} />,
    ).replace(/<!-- -->/g, '');

  it('le bouton dit la durée du curseur, et « / côté » quand il y en a deux', () => {
    expect(html(30, true)).toContain('Lancer la tenue · 30 s / côté');
    expect(html(45, false)).toMatch(/Lancer la tenue.*45.*s/);
    expect(html(45, false)).not.toContain('côté');
  });

  it('sans durée, pas de bouton', () => {
    expect(html(null, true)).toBe('');
    expect(html(0, true)).toBe('');
  });

  it('branché sur toute série en secondes, le curseur prenant le temps tenu', () => {
    const s = lire('./ExerciseCard.tsx');
    expect(s).toMatch(/measureBase === MEASURE\.tenue && \(/);
    expect(s).toMatch(/onTenu=\{\(sec\) => setValue\(sec\)\}/);
    expect(s).toMatch(/secondes=\{value\}/);
  });

  it('une tenue finie montre le bouton, jamais une phase vide (la séance tombait)', () => {
    const s = lire('./ChronoTenue.tsx');
    expect(s).toMatch(
      /if \(debut === null \|\| etat === null \|\| etat\.fini \|\| etat\.phase === null\)/,
    );
    expect(s).not.toMatch(/etat\.phase!/);
  });

  it('la série ne se valide jamais seule', () => {
    const s = lire('./ChronoTenue.tsx');
    expect(s).not.toMatch(/onSave|validate\(/);
  });

  it('le gainage debout de MASS CONGESTION est bien « par côté »', () => {
    const g = MASS4.getSession(1, 0, EMPTY_CONTEXT)!.exercises.find(
      (e) => e.id === 'gainage-debout-valise',
    )!;
    expect(g.work).toMatchObject({ kind: 'time', seconds: 30, perSide: true });
  });
});
