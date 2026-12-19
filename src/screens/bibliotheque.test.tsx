/**
 * L'écran « Bibliothèque des mouvements » et son entrée sur l'Accueil.
 * (Les filtres eux-mêmes sont testés dans `engine/bibliothequeMouvements.test.ts`.)
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GROUPES_MUSCULAIRES } from '../data/bibliothequeMouvements';
import { parseRoute, routeToHash } from '../state/useRoute';
import { AccueilScreen } from './AccueilScreen';
import { BibliothequeScreen } from './BibliothequeScreen';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('écran Bibliothèque', () => {
  const html = renderToStaticMarkup(<BibliothequeScreen />);

  it('ouvre sur les 132 fiches, sans filtre', () => {
    expect((html.match(/data-fiche="/g) ?? []).length).toBe(132);
    expect(html).toContain('132 mouvements');
  });

  it('une pastille par groupe, plus « Tous », dans l’ordre du .md', () => {
    const groupes = [...html.matchAll(/data-groupe="([^"]+)"/g)].map((m) =>
      m[1]!.replace(/&amp;/g, '&'),
    );
    expect(groupes).toEqual([...GROUPES_MUSCULAIRES]);
    expect(html).toMatch(/aria-pressed="true"[^>]*>Tous</);
  });

  it('chaque carte porte son badge de famille', () => {
    expect((html.match(/>POWER</g) ?? []).length).toBe(86 + 1); // + le segment « POWER »
    expect((html.match(/>MASS</g) ?? []).length).toBe(46 + 1);
  });

  it('lecture seule : aucune écriture en base', () => {
    const src = lire('./BibliothequeScreen.tsx');
    expect(src).not.toMatch(/from '\.\.\/db\//);
    expect(src).not.toMatch(/localStorage|sessionStorage/);
  });

  it('la fiche ouverte passe devant le menu du bas (rendue dans body) et se ferme par Échap', () => {
    const src = lire('./BibliothequeScreen.tsx');
    expect(src).toContain('createPortal(');
    expect(src).toContain("e.key === 'Escape'");
    expect(lire('./Bibliotheque.module.css')).toMatch(/\.fiche \{[^}]*z-index: 2000/);
  });
});

describe('entrée sur l’Accueil et route', () => {
  it('la carte « Bibliothèque des mouvements » dit le nombre de fiches', () => {
    const html = renderToStaticMarkup(
      <AccueilScreen
        onReprendre={() => {}}
        onCatalogue={() => {}}
        onFamille={() => {}}
        onProgramme={() => {}}
        onParcours={() => {}}
        onBibliotheque={() => {}}
        onQuestionnaire={() => {}}
        onReglages={() => {}}
      />,
    );
    expect(html).toContain('Bibliothèque des mouvements');
    expect(html).toContain('132 fiches techniques, classées par muscle');
    // Avant « Mon parcours », comme sur la maquette.
    expect(html.indexOf('Bibliothèque des mouvements')).toBeLessThan(html.indexOf('Mon parcours'));
  });

  it('#/bibliotheque', () => {
    expect(parseRoute('#/bibliotheque')).toEqual({ name: 'bibliotheque' });
    expect(routeToHash({ name: 'bibliotheque' })).toBe('#/bibliotheque');
  });

  it('écran de la plateforme : onglet Accueil allumé', () => {
    const app = lire('../App.tsx');
    expect(app).toMatch(/route\.name === 'bibliotheque' \|\|[\s\S]{0,80}route\.name === 'admin'/);
    expect(app).toContain("tab.name === 'accueil' && route.name === 'bibliotheque'");
  });
});
