/**
 * « Mon bilan de fin de cycle » à l'écran (`regles-bilan-s12.md` §6) :
 * sous « Mon avant · après », POWER seulement, rien d'enregistré, aucun
 * rouge pour un recul, et la carte d'Aujourd'hui en fin de cycle.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CombineRow } from '../db/db';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import { BilanFinDeCycle } from './BilanFinDeCycle';

const src = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

const row = (phase: CombineRow['phase'], metrics: Record<string, number | null>): CombineRow =>
  ({ phase, metrics, date: '2026-12-01' }) as CombineRow;

const S0 = {
  'test-squat-1rm': 100,
  'test-bench-1rm': 100,
  'test-deadlift-1rm': 140,
  'test-broad-jump': 200,
  'test-vertical-jump': 50,
  'test-sprint-10m': 1.8,
};
const S12 = {
  'test-squat-1rm': 110,
  'test-bench-1rm': 101,
  'test-deadlift-1rm': 147.5,
  'test-broad-jump': 212,
  'test-vertical-jump': 55,
  'test-sprint-10m': 1.8,
};

const html = (rows: CombineRow[]) => renderToStaticMarkup(<BilanFinDeCycle rows={rows} />);

describe('BilanFinDeCycle', () => {
  it('rien tant qu’aucune mesure de la semaine 12 n’existe', () => {
    expect(html([row('initial', S0)])).toBe('');
    expect(html([])).toBe('');
  });

  it('les verdicts en mots, la qualité en retard nommée, la limite dite une fois', () => {
    const h = html([row('initial', S0), row('final', S12)]);
    expect(h).toContain(TEXTES_BILAN_S12.titre);
    expect(h).toContain('Dans la cible');
    expect(h).toContain('Sous la cible');
    expect(h).toContain('<b>À travailler :</b> Pousser (haut du corps).');
    expect(h).toContain('100 kg → 101 kg · +1 % · visé +3 à 6 %');
    expect(h.split(TEXTES_BILAN_S12.limite.replace(/’/g, '&#x27;')).length).toBeLessThanOrEqual(2);
    expect(h).toContain('indicateur, pas de cible');
    expect(h).toContain('non mesuré');
  });

  it('le constat de transfert quand le sprint ne bouge pas', () => {
    const h = html([row('initial', S0), row('final', S12)]);
    expect(h).toContain('le transfert vers la vitesse ne se fait pas');
  });

  it('aucun rouge : un recul se dit en encre discrète', () => {
    const css = src('../screens/Combine.module.css');
    const bloc = css.slice(css.indexOf('/* --- Bilan de fin de cycle'));
    expect(bloc).not.toMatch(/--rouge|--danger|--orange|--accent|deltaDown|#e|red/i);
    expect(bloc).toMatch(/data-verdict='sous'\] \.bilanVerdict \{\s*color: var\(--ink-2\)/);
  });

  it('rien n’est enregistré : le composant ne touche ni la base ni le stockage', () => {
    const s = src('./BilanFinDeCycle.tsx');
    expect(s).not.toMatch(/db\/repo|localStorage|save[A-Z]|put\(|add\(/);
  });

  it('écran Combine : juste sous « Mon avant · après »', () => {
    const s = src('../screens/CombineScreen.tsx');
    const i = s.indexOf('<ComparatifPartage rows={rows} />');
    const j = s.indexOf('<BilanFinDeCycle rows={rows} />');
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    expect(s.slice(i + 1, j)).not.toMatch(/<section|<[A-Z]/);
  });

  it('Aujourd’hui : la carte en fin de cycle POWER, seulement si le bilan existe', () => {
    const s = src('../screens/TodayScreen.tsx');
    expect(s).toMatch(
      /today\.kind === 'finished' && programme\?\.id === 'power12' && bilanPret && \(\s*<a className=\{styles\.finCycle\} href="#\/combine" data-carte-bilan-s12>/,
    );
    expect(s).toMatch(/c\.programmeId !== 'power12'\) return setBilanPret\(false\)/);
  });
});
