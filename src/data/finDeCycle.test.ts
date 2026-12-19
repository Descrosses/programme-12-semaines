/**
 * Les textes de la fin de cycle sont ceux de `regles-fin-de-cycle.md` (§6),
 * mot pour mot : le .md fait foi.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PART_DE_LA_BARRE, TEXTES_FIN_DE_CYCLE } from './finDeCycle';

const md = readFileSync(new URL('../../regles-fin-de-cycle.md', import.meta.url), 'utf8');
/* Le .md se lit en lignes de 78 colonnes : on compare sans les retours. */
const plat = md.replace(/\s+/g, ' ');

describe('fin de cycle — les textes viennent du .md', () => {
  it('le lot 1 est validé', () => {
    expect(md).toMatch(/lot 1 VALIDÉ le 19 décembre/);
  });

  for (const [cle, texte] of Object.entries(TEXTES_FIN_DE_CYCLE)) {
    it(`« ${cle} » est écrit dans le .md`, () => {
      expect(plat).toContain(`« ${texte} »`);
    });
  }

  it('la plus grande mesure tient 80 % de la barre, comme l’écrit le §4.3', () => {
    expect(PART_DE_LA_BARRE).toBe(80);
    expect(plat).toContain('tient 80 % de la largeur');
  });

  it('le ton : ni confettis, ni étoiles, ni note', () => {
    const tout = Object.values(TEXTES_FIN_DE_CYCLE).join(' ');
    expect(tout).not.toMatch(/🎉|⭐|🏆|score|note \d|\/ ?20|\/ ?10/i);
  });
});
