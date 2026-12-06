/**
 * L'édito « estimer le prix de sa semaine » (`regles-courses.md` §5).
 *
 * Ce que ces tests figent : le texte de l'écran est celui du .md mot pour
 * mot ; MAJK n'affiche aucun prix et ne nomme ni magasin, ni site, ni
 * assistant ; l'étape 2 dit le VRAI nom du bouton de la liste.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EDITO_PRIX } from './editoCourses';

const lire = (p: string) => readFileSync(p, 'utf8');
const md = lire('regles-courses.md');
const section = md.slice(md.indexOf("## 5. L'édito"));
/** La phrase écrite après « - Libellé : « … » », guillemets retirés. */
const duMd = (libelle: string) => {
  const ligne = section.split('\n').find((l) => l.startsWith(`- ${libelle} : « `));
  if (ligne === undefined) throw new Error(`ligne « ${libelle} » absente du .md`);
  return ligne.slice(`- ${libelle} : « `.length).replace(/ »$/, '');
};

describe('le texte est celui du .md, mot pour mot', () => {
  it('titre, trois étapes, prudence, bouton', () => {
    expect(EDITO_PRIX.titre).toBe(duMd('Titre'));
    expect(EDITO_PRIX.etapes).toEqual([duMd('Étape 1'), duMd('Étape 2'), duMd('Étape 3')]);
    expect(EDITO_PRIX.prudence).toBe(duMd('Prudence'));
    expect(EDITO_PRIX.bouton).toBe(duMd('Bouton'));
  });

  it('il dit de choisir ses repas précisément, d’ouvrir la liste, de la copier', () => {
    const [un, deux, trois] = EDITO_PRIX.etapes;
    expect(un).toContain('le plus précisément possible');
    expect(deux).toContain('« Ma liste de courses »');
    expect(deux).toContain('« Copier la liste »');
    expect(trois).toContain('estimation du prix');
  });
});

describe('ce que MAJK ne fait pas', () => {
  const tout = [
    EDITO_PRIX.titre,
    ...EDITO_PRIX.etapes,
    EDITO_PRIX.prudence,
    EDITO_PRIX.bouton,
  ].join(' ');

  it('aucun prix, aucun lien, aucune marque de magasin ni d’assistant', () => {
    expect(tout).not.toMatch(/€|euro|\d/i);
    expect(tout).not.toMatch(/https?:|www\.|\.com|\.fr/i);
    expect(tout).not.toMatch(
      /carrefour|leclerc|auchan|lidl|intermarch|monoprix|casino|aldi|picard|chatgpt|openai|gemini|claude|copilot|mistral|perplexity/i,
    );
    expect(EDITO_PRIX.prudence).toContain('MAJK ne connaît aucun prix.');
  });

  it('la liste de courses n’affiche toujours aucun prix', () => {
    for (const f of ['src/components/ListeCourses.tsx', 'src/engine/courses.ts']) {
      expect(lire(f), f).not.toMatch(/€|euro/i);
    }
  });
});

describe('à l’écran', () => {
  const semaine = lire('src/components/SemaineRepasSection.tsx');
  const liste = lire('src/components/ListeCourses.tsx');

  it('l’édito est sous les outils de la semaine, replié, et son bouton ouvre la liste', () => {
    const outils = semaine.indexOf('aria-label="Outils de ma semaine"');
    const edito = semaine.indexOf('data-edito-prix');
    expect(outils).toBeGreaterThan(-1);
    expect(edito).toBeGreaterThan(outils);
    const debut = semaine.lastIndexOf('<details', edito);
    const bloc = semaine.slice(debut, semaine.indexOf('</details>', edito));
    // Replié : son titre seul tant qu'on ne le touche pas.
    expect(bloc).toMatch(/^<details className=\{styles\.edito\} data-edito-prix>/);
    expect(bloc).toContain('<summary>{EDITO_PRIX.titre}</summary>');
    expect(bloc).toContain('{EDITO_PRIX.prudence}');
    expect(bloc).toMatch(/onClick=\{\(\) => setCourses\(true\)\}>\s*\{EDITO_PRIX\.bouton\}/);
  });

  it('le bouton que l’étape 2 nomme existe : « Copier la liste » copie le texte de la liste', () => {
    expect(liste).toMatch(/onClick=\{\(\) => void copier\(\)\}>\s*Copier la liste\s*<\/button>/);
    expect(liste).toContain(
      'await navigator.clipboard.writeText(texteDeLaListe(liste, titreDe(semaine)));',
    );
    // Le titre de la liste est bien celui que l'édito cite.
    expect(liste).toContain('Ma liste de courses');
  });
});

describe('le .md', () => {
  it('le §5 est validé', () => {
    expect(section).toContain(
      '**VALIDÉ par Guillaume le 6 décembre 2026 (« texte ok, déploie »).**',
    );
    expect(section).not.toMatch(/BROUILLON/);
  });
});
