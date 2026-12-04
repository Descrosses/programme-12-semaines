/**
 * La carte « Bien démarrer », côté écran (`regles-premier-lancement.md` §7).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BienDemarrer } from './BienDemarrer';

const rendu = (faits: { seance: boolean; cible: boolean; sauvegarde: boolean }, message?: string) =>
  renderToStaticMarkup(<BienDemarrer faits={faits} onEtape={() => {}} message={message} />);
/** Le code sans ses commentaires. */
const code = (f: string) =>
  readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

describe('carte « Bien démarrer »', () => {
  it('une étape faite est cochée, barrée, et ne se touche plus', () => {
    const html = rendu({ seance: true, cible: false, sauvegarde: false });
    expect(html).toContain('1 sur 3');
    // Faite : pas de bouton, pas de précision, « fait » pour le lecteur d'écran.
    const faite = html.match(/<li[^>]*data-etape="seance"[^>]*>.*?<\/li>/s)?.[0] ?? '';
    expect(faite).toContain('data-faite');
    expect(faite).not.toContain('<button');
    expect(faite).not.toContain('attend dans ton programme');
    expect(faite).toContain('— fait');
    // À faire : un bouton, avec sa précision.
    const aFaire = html.match(/<li data-etape="cible">.*?<\/li>/s)?.[0] ?? '';
    expect(aFaire).toContain('<button');
    expect(aFaire).toContain('5 minutes · calories et repas calculés');
    expect(html.match(/<button/g)).toHaveLength(2);
  });

  it('la barre suit le compte', () => {
    expect(rendu({ seance: true, cible: true, sauvegarde: false })).toMatch(/width:66\.6/);
    expect(rendu({ seance: false, cible: false, sauvegarde: false })).toContain('width:0%');
  });

  it('le message d’un export s’annonce (role="status")', () => {
    expect(rendu({ seance: true, cible: true, sauvegarde: true }, 'Sauvegarde faite.')).toMatch(
      /role="status"[^>]*>Sauvegarde faite\./,
    );
  });
});

describe('carte « Bien démarrer » — branchée sur l’Accueil', () => {
  const ACCUEIL = code('src/screens/AccueilScreen.tsx');

  it('les faits viennent du téléphone : séance terminée, cible posée, sauvegarde', () => {
    expect(ACCUEIL).toMatch(/await uneSeanceEstTerminee\(\)/);
    expect(ACCUEIL).toMatch(/cibleSaisie\(reglages\.ciblesNutrition\?\.train\) !== null/);
    expect(ACCUEIL).toMatch(/dernierExport: lireDernierExport\(\)/);
    expect(ACCUEIL).toMatch(/derniereReussiteEnLigne: lireEtatCloud\(\)\.derniereReussite/);
  });

  it('les trois faites : « terminée » est noté, la carte ne reviendra pas', () => {
    expect(ACCUEIL).toMatch(
      /if \(lus\.seance && lus\.cible && lus\.sauvegarde\) noterBienDemarrerTermine\(\)/,
    );
    // Et rien n'est lu une fois terminée, ni sans programme.
    expect(ACCUEIL).toMatch(/if \(cycle !== null && !bienDemarrerTermine\(\)\)/);
  });

  it('avant « Mes programmes », comme sur la maquette', () => {
    expect(ACCUEIL.indexOf('<BienDemarrer')).toBeGreaterThan(0);
    expect(ACCUEIL.indexOf('<BienDemarrer')).toBeLessThan(ACCUEIL.indexOf('Mes programmes'));
  });

  it('LADIES n’a pas d’écran Sauvegarde : l’export se lance directement', () => {
    expect(ACCUEIL).toMatch(
      /else if \(etat\.cycle\?\.programmeId !== FEMMES_PROGRAMME_ID\) onReglages\(\);\s*else \{\s*void downloadExport\(\)/,
    );
  });

  it('« terminée » vit sur le téléphone, jamais en base', () => {
    const ETAT = code('src/state/bienDemarrer.ts');
    expect(ETAT).toMatch(/localStorage\.setItem\(CLE, '1'\)/);
    expect(ETAT).not.toMatch(/from '\.\.\/db\//);
  });
});
