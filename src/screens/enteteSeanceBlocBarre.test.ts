/**
 * Retours de Guillaume du 14 décembre (séance MASS CONGESTION, iPhone) :
 * - « Bloc Accumulation » s'affichait sous MASS CONGESTION, qui n'a pas de
 *   blocs : l'écran lisait le nom des blocs de POWER (`BLOCKS`) quel que soit
 *   le programme ;
 * - « 4 / 8 exercices terminés », et aucune des huit barres remplie : la
 *   règle MASS de `.avancementPas` écrasait le vert de `.avancementFait`.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MASS4 } from '../programmes/mass4/module';
import { EMPTY_CONTEXT } from '../engine/types';

const src = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('pastille « Bloc » de la séance', () => {
  it('l’écran affiche le nom donné par le programme, jamais la table de POWER', () => {
    const s = src('./SessionScreen.tsx');
    expect(s).toContain('Bloc <b>{session.blockName}</b>');
    expect(s).not.toMatch(/BLOCKS\[session\.block\]/);
  });

  it('MASS CONGESTION n’a pas de pastille « Bloc », aucune semaine, aucun jour', () => {
    for (const w of MASS4.semaines)
      for (const d of MASS4.joursDeLaSemaine(w)) {
        const s = MASS4.getSession(w, d, EMPTY_CONTEXT);
        expect(s?.sansBloc, `S${w} j${d}`).toBe(true);
      }
  });
});

describe('barre d’avancement sous MASS', () => {
  const css = src('./Session.module.css');
  const regle = (sel: string) => css.indexOf(`:global([data-theme='mass']) .ecranSeance ${sel} {`);

  it('« fait » et « en cours » se peignent avec la même force que la barre grise, et après elle', () => {
    const pas = regle('.avancementPas');
    expect(pas).toBeGreaterThan(0);
    expect(regle('.avancementFait')).toBeGreaterThan(pas);
    expect(regle('.avancementEnCours')).toBeGreaterThan(pas);
    expect(css.slice(regle('.avancementFait'))).toMatch(/^[^}]*background: var\(--vert\)/);
  });
});
