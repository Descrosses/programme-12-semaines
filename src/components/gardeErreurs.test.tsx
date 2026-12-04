/**
 * L'écran de secours (P0 de l'audit du 4 décembre) : une erreur d'affichage
 * ne donne plus un écran blanc, et l'export reste possible.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EcranDeSecours, GardeErreurs } from './GardeErreurs';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('écran de secours', () => {
  const html = renderToStaticMarkup(<EcranDeSecours erreur={new TypeError('x is undefined')} />);

  it('rassure d’abord : les données ne sont pas touchées', () => {
    expect(html).toContain('Une erreur est survenue');
    expect(html).toContain('Tes données ne sont pas touchées');
    expect(html.indexOf('Tes données ne sont pas touchées')).toBeLessThan(
      html.indexOf('Exporter mes données'),
    );
  });

  it('trois issues : exporter, revenir à l’accueil, recharger', () => {
    for (const b of ['Exporter mes données', 'Revenir à l’accueil', 'Recharger cet écran'])
      expect(html).toContain(b);
  });

  it('le détail technique est là, replié', () => {
    expect(html).toContain('<details');
    expect(html).not.toContain('<details open');
    expect(html).toContain('TypeError : x is undefined');
  });

  it('revenir à l’accueil change d’adresse AVANT de recharger', () => {
    const src = lire('./GardeErreurs.tsx');
    const hash = src.indexOf("window.location.hash = '#/accueil'");
    expect(hash).toBeGreaterThan(0);
    expect(src.indexOf('window.location.reload()', hash)).toBeGreaterThan(hash);
  });

  it('ne dépend d’aucun composant ni feuille de style de l’appli', () => {
    const imports = [...lire('./GardeErreurs.tsx').matchAll(/^import .* from '([^']+)';$/gm)].map(
      (m) => m[1],
    );
    expect(imports.sort()).toEqual(['../db/export', 'react']);
  });
});

describe('garde des erreurs', () => {
  it('une erreur d’un écran devient l’état de la garde', () => {
    const e = new Error('panne');
    expect(GardeErreurs.getDerivedStateFromError(e)).toEqual({ erreur: e });
    const etat = GardeErreurs.getDerivedStateFromError('texte brut');
    expect(etat.erreur).toBeInstanceOf(Error);
    expect(etat.erreur?.message).toBe('texte brut');
  });

  it('sans erreur, elle rend l’appli telle quelle', () => {
    expect(
      renderToStaticMarkup(
        <GardeErreurs>
          <p>appli</p>
        </GardeErreurs>,
      ),
    ).toBe('<p>appli</p>');
  });

  it('elle entoure toute l’appli, et le stockage est protégé au lancement', () => {
    const main = lire('../main.tsx');
    expect(main).toMatch(/<GardeErreurs>\s*<App \/>\s*<\/GardeErreurs>/);
    expect(main).toContain('protegerSiDonnees(');
  });
});
