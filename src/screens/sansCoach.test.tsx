/**
 * Plus de coach (Guillaume, 4 décembre : « le but de l'appli c'est que
 * l'utilisateur soit complètement autonome » — `regles-premier-lancement.md`
 * §8 et point 3, validés).
 *
 * Ce test garde la décision entière : aucun TEXTE AFFICHÉ ne nomme Guillaume,
 * un coach, une adresse ou un numéro ; le bilan sportif long n'existe plus.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AVIS_PROFESSIONNEL } from '../data/avisProfessionnel';
import { parseRoute } from '../state/useRoute';

const RACINE = join(__dirname, '..');
const REGLES = readFileSync(join(RACINE, '..', 'regles-premier-lancement.md'), 'utf8');

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return nom === '__fixtures__' ? [] : fichiers(chemin);
    return /\.tsx?$/.test(nom) && !/\.test\.tsx?$/.test(nom) ? [chemin] : [];
  });
}
/** Le code sans ses commentaires : seuls les textes et le code comptent. */
const sansCommentaires = (s: string) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\s\/\/ .*$/gm, '');

const SOURCES = fichiers(RACINE).map((f) => ({
  f: f.slice(RACINE.length + 1),
  code: sansCommentaires(readFileSync(f, 'utf8')),
}));

describe('plus de coach dans l’appli', () => {
  it('aucun texte affiché ne nomme Guillaume, ni « ton coach »', () => {
    // `#/admin` (outil hors parcours, qu'aucun lien n'ouvre) et le calcul qui
    // le sert gardent leur nom de fichier : rien n'en est affiché à l'usage.
    const admis = /^(components\/CalculCoach\.tsx|screens\/AdminScreen\.tsx)$/;
    for (const { f, code } of SOURCES) {
      if (admis.test(f)) continue;
      expect(code, f).not.toMatch(/Guillaume/);
      expect(code, f).not.toMatch(/ton coach|votre coach|au coach/i);
    }
  });

  it('aucune adresse e-mail, aucun numéro, aucun lien d’envoi', () => {
    for (const { f, code } of SOURCES) {
      expect(code, f).not.toMatch(/@hotmail|@gmail|336999/);
      expect(code, f).not.toMatch(/wa\.me\/|mailto:/);
    }
  });

  it('le bilan sportif long n’existe plus : ni écran, ni adresse, ni données', () => {
    for (const f of [
      'screens/QuestionnaireBilanScreen.tsx',
      'data/questionnaireBilanSportif.ts',
      'engine/questionnaireBilanSportif.ts',
      'state/questionnaireBilan.ts',
    ])
      expect(existsSync(join(RACINE, f)), f).toBe(false);
    expect(existsSync(join(RACINE, '..', 'docs/questionnaires/bilan-sportif'))).toBe(false);
    // L'ancienne adresse retombe sur l'Accueil, comme toute adresse inconnue.
    expect(parseRoute('#/bilan')).toEqual({ name: 'accueil' });
    for (const { f, code } of SOURCES) expect(code, f).not.toContain('#/bilan');
  });

  it('ses réponses de santé sont effacées du téléphone au lancement', () => {
    const main = SOURCES.find((s) => s.f === 'main.tsx')!.code;
    expect(main).toContain('effacerAncienBilan()');
    const etat = SOURCES.find((s) => s.f === 'state/ancienBilan.ts')!.code;
    expect(etat).toMatch(/removeItem\(CLE\)/);
    expect(etat).toContain("'p12s:questionnaire-bilan-sportif'");
  });

  it('les deux écrans sans chiffre disent les phrases du .md, mot pour mot', () => {
    const md = REGLES.replace(/'/g, '’').replace(/\s+/g, ' ');
    expect(md).toContain(`${AVIS_PROFESSIONNEL.cibleTitre} ${AVIS_PROFESSIONNEL.cibleTexte}`);
    // L'exception se dit : la phrase seule ne doit pas faire croire que
    // l'appli ne calcule jamais de cible.
    expect(AVIS_PROFESSIONNEL.cibleTitre).toMatch(/^Dans ta situation, .*automatique\.$/);
    expect(md).toContain(`${AVIS_PROFESSIONNEL.pointTitre} ${AVIS_PROFESSIONNEL.pointTexte}`);
  });

  it('les consignes de séance n’ont plus de « (décision de Guillaume) »', () => {
    for (const f of ['data/mainLiftTable.ts', 'data/testSessions.ts']) {
      const code = SOURCES.find((s) => s.f === f)!.code;
      expect(code, f).not.toContain('décision de');
    }
  });
});
