/**
 * Le premier lancement, côté écran (`regles-premier-lancement.md`, lot 1).
 *
 * Pas de bibliothèque de test du DOM dans ce dépôt : le rendu statique donne
 * l'écran d'ouverture, la lecture des sources garde les règles de câblage.
 * Le parcours complet a été vu au navigateur (4 décembre).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseRoute, routeToHash } from '../state/useRoute';
import { PremierLancementScreen } from './PremierLancementScreen';

const REGLES = readFileSync('regles-premier-lancement.md', 'utf8');
const lire = (f: string) => readFileSync(f, 'utf8');
/** Le code sans ses commentaires : un mot dans une explication ne compte pas. */
const code = (f: string) =>
  lire(f)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

const rendu = (depart?: 'bienvenue' | 'questions') =>
  renderToStaticMarkup(
    <PremierLancementScreen
      {...(depart ? { depart } : {})}
      onCommencer={() => {}}
      onCatalogue={() => {}}
      onImporter={() => {}}
    />,
  );
const texte = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

describe('premier lancement — l’écran', () => {
  it('ouvre sur « Bienvenue » : les trois promesses, le bouton et le lien du .md', () => {
    const t = texte(rendu());
    for (const attendu of [
      'Un programme écrit séance par séance',
      'Une séance guidée du début à la fin',
      'Tes repas calculés, tes progrès chiffrés',
      'Trouver mon programme',
      '2 min',
      'Je sais déjà ce que je veux',
    ]) {
      expect(REGLES, attendu).toContain(attendu);
      expect(t, attendu).toContain(attendu);
    }
    // Plus de coach, plus de prénom, plus d'adresse (décision du 4 décembre).
    expect(t).not.toMatch(/coach|Guillaume|@/i);
  });

  it('refait depuis Programmes : la 1re question, sans l’écran de bienvenue', () => {
    const html = rendu('questions');
    const t = texte(html);
    expect(t).toContain('Ton objectif');
    expect(t).toContain('Perdre du poids');
    expect(t).toContain('Question 1 sur 7 · rien n’est envoyé');
    expect(t).not.toContain('Trouver mon programme');
    // « Continuer » attend une réponse : aucune n'est choisie d'avance.
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Continuer/);
    expect(html).not.toContain('aria-checked="true"');
  });

  it('les deux adresses : #/bienvenue et #/bienvenue/questions', () => {
    expect(parseRoute('#/bienvenue')).toEqual({ name: 'bienvenue' });
    expect(parseRoute('#/bienvenue/questions')).toEqual({ name: 'bienvenue', questions: true });
    expect(routeToHash({ name: 'bienvenue' })).toBe('#/bienvenue');
    expect(routeToHash({ name: 'bienvenue', questions: true })).toBe('#/bienvenue/questions');
  });
});

describe('premier lancement — ce qui est enregistré (§1, §4)', () => {
  const ECRAN = code('src/screens/PremierLancementScreen.tsx');
  const ETAT = code('src/state/premierLancement.ts');

  it('l’écran n’écrit RIEN : ni base, ni stockage — seulement « vu »', () => {
    expect(ECRAN).not.toMatch(/localStorage|sessionStorage|indexedDB|from '\.\.\/db\//);
    expect(ECRAN).toContain('noterPremierLancementVu');
  });

  it('« vu » est UNE clé du téléphone, sans aucune réponse dedans', () => {
    expect(ETAT.match(/setItem\(/g)).toHaveLength(1);
    expect(ETAT).toMatch(/setItem\(CLE, '1'\)/);
    expect(ETAT).not.toMatch(/from '\.\.\/db\//);
  });

  it('« vu » est noté au résultat et à chaque sortie, pas au milieu des questions', () => {
    expect(ECRAN).toMatch(/if \(etape === 'resultat'\) noterPremierLancementVu\(\)/);
    // Chaque sortie passe par `sortir` : aucun appel direct des trois portes.
    expect(ECRAN).not.toMatch(/onClick=\{on(Catalogue|Importer)\}/);
    expect(ECRAN).not.toMatch(/onClick=\{\(\) => onCommencer/);
  });
});

describe('premier lancement — quand il s’affiche (§1)', () => {
  const APP = code('src/App.tsx');

  it('seulement sur l’Accueil, jamais vu, et sans AUCUN cycle', () => {
    expect(APP).toMatch(/if \(route\.name !== 'accueil' \|\| premierLancementVu\(\)\) return;/);
    expect(APP).toMatch(
      /aucunCycle = \(await tousLesCycles\(\)\)\.length === 0;\s*if \(vivant && aucunCycle\) navigate\(\{ name: 'bienvenue' \}, true\)/,
    );
  });

  it('pas de menu du bas sur cet écran', () => {
    expect(APP).toMatch(/dansPlateforme && !premierLancement && \(/);
  });

  it('« Commencer ce programme » ne crée pas de doublon', () => {
    // Le geste du catalogue : reprendre un cycle ouvert, sinon démarrer,
    // sinon (déjà terminé ou arrêté) passer par le catalogue, qui confirme.
    expect(APP).toMatch(/const action = actionPour\(def, cycles\)/);
    expect(APP).toMatch(/action === 'commencer'\) \{\s*await demarrerCycle\(/);
    expect(APP).toMatch(/startDate: ''/);
  });

  it('le catalogue rouvre les questions (« Trouve ton programme »)', () => {
    const CATALOGUE = lire('src/screens/CatalogueScreen.tsx');
    expect(REGLES).toContain(
      'Pas sûr de ton choix ? Trouve ton programme — 7 questions, 2 minutes.',
    );
    expect(CATALOGUE).toContain('href="#/bienvenue/questions"');
    expect(CATALOGUE).toContain('Pas sûr de ton choix ? Trouve ton programme');
    expect(CATALOGUE).toContain('7 questions, 2 minutes.');
  });
});
