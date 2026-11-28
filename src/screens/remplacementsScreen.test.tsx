/**
 * « Mes exercices » — le questionnaire de fin de cycle POWER (lot 3 des
 * remplacements, `regles-remplacements.md`, VALIDÉ).
 *
 * Ce que ces tests figent :
 * - les 25 exercices remplaçables, rangés sous les quatre titres du §3,
 *   chacun avec SA planche en tête de carte (Guillaume, 28 novembre) ;
 *   aucun mouvement du §2 ;
 * - trois réponses par exercice, celle donnée marquée (`aria-pressed`) ;
 * - les remplaçants n'apparaissent QUE sur « je n'aime pas », ceux du .md
 *   seulement, chacun avec sa planche ; le retenu porte « Choisi » ;
 * - l'écran dit que le choix vaut pour le PROCHAIN cycle ;
 * - l'accès : Aujourd'hui en fin de cycle et Réglages, sous POWER seulement.
 */
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../data/exercises';
import { JAMAIS_REMPLACABLES, REMPLACEMENTS_POWER } from '../data/remplacementsPower';
import { ficheLibrePower } from '../engine/customExercise';
import { idRemplacant, remplacantsDe } from '../engine/remplacementsPower';
import { parseRoute, routeToHash } from '../state/useRoute';
import { VueRemplacements, type EtatRemplacements } from './RemplacementsScreen';

const rien = () => {};
const rendre = (etat: EtatRemplacements) =>
  renderToStaticMarkup(
    <VueRemplacements etat={etat} onAvis={rien} onChoix={rien} onRetour={rien} />,
  );
const VIDE: EtatRemplacements = { avis: {}, choix: {} };

/** Le morceau de page d'un exercice (son <article>). */
const article = (html: string, nom: string) => {
  const debut = html.indexOf(`<article`, html.indexOf(`aria-label="${nom}"`) - 200);
  return html.slice(debut, html.indexOf('</article>', debut));
};
const echappe = (t: string) => t.replace(/'/g, '&#x27;');

describe('la liste', () => {
  it('les 25 exercices du §3, sous leurs quatre titres, dans l’ordre du .md', () => {
    const html = rendre(VIDE);
    const titres = [...html.matchAll(/<h2 id="groupe-\d+"[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    expect(titres).toEqual([
      'Bas du corps',
      'Haut du corps — poussée',
      'Haut du corps — tirage et épaules',
      'Tronc et portés — même fonction que l&#x27;original',
    ]);
    const noms = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    expect(noms).toEqual(REMPLACEMENTS_POWER.map((l) => l.nom));
    expect(noms).toHaveLength(25);
  });

  it('aucun mouvement qui ne se remplace jamais', () => {
    const noms = [...rendre(VIDE).matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    for (const j of JAMAIS_REMPLACABLES) expect(noms, j.nom).not.toContain(j.nom);
  });

  it('dit que le choix vaut pour le PROCHAIN cycle', () => {
    const html = rendre(VIDE);
    expect(html).toContain('prochain cycle POWER');
    expect(html).toContain('Le cycle en cours, s’il est commencé, ne change pas.');
    expect(html).toContain('0 exercice sur 25 · aucun remplacement');
  });
});

describe('la planche de l’exercice fait pendant le cycle', () => {
  it('en tête de chaque carte, avant son nom : la sienne, pas celle d’un remplaçant', () => {
    const html = rendre(VIDE);
    for (const l of REMPLACEMENTS_POWER) {
      const a = article(html, echappe(l.nom));
      const fiche = EXERCISES[l.original]?.fiche;
      if (fiche === undefined) {
        expect(a, l.nom).toContain('Pas encore de planche pour ce mouvement.');
        expect(a, l.nom).not.toContain('<img');
      } else {
        expect(a.indexOf(`src="${import.meta.env.BASE_URL}${fiche}"`), l.nom).toBeGreaterThan(0);
        expect(a.indexOf('<img'), l.nom).toBeLessThan(a.indexOf('<h3'));
      }
    }
  });

  it('24 exercices sur 25 ont la leur ; seule la Landmine Rotation n’en a pas encore', () => {
    const sans = REMPLACEMENTS_POWER.filter((l) => EXERCISES[l.original]?.fiche === undefined);
    expect(sans.map((l) => l.nom)).toEqual(['Landmine Rotation']);
  });
});

describe('les trois réponses', () => {
  it('trois boutons par exercice, aucun enfoncé sans réponse, aucun remplaçant montré', () => {
    const html = rendre(VIDE);
    const a = article(html, 'Nordic Curl');
    expect([...a.matchAll(/aria-pressed="(true|false)"[^>]*>([^<]+)</g)].map((m) => m[2])).toEqual([
      'J’aime',
      'Neutre',
      'Je n’aime pas',
    ]);
    expect(a).not.toContain('aria-pressed="true"');
    for (const r of REMPLACEMENTS_POWER.flatMap((l) => l.remplacants))
      expect(html, r.libelle).not.toContain(`>${echappe(r.libelle)}<`);
  });

  it('« j’aime » et « neutre » ne montrent aucun remplaçant', () => {
    for (const avis of ['aime', 'neutre'] as const) {
      const a = article(rendre({ avis: { 'nordic-curl': avis }, choix: {} }), 'Nordic Curl');
      expect(a).toMatch(/aria-pressed="true"[^>]*>(J’aime|Neutre)</);
      expect(a.match(/<img/g)).toHaveLength(1); // la planche de l'exercice, seule
    }
  });

  it('« je n’aime pas » montre les remplaçants du .md, et seulement eux, avec leur planche', () => {
    const a = article(rendre({ avis: { 'nordic-curl': 'naimepas' }, choix: {} }), 'Nordic Curl');
    const proposes = [...a.matchAll(/<span class="[^"]*libelle[^"]*">([^<]+)/g)].map((m) => m[1]);
    expect(proposes).toEqual(remplacantsDe('nordic-curl').map((r) => r.libelle));
    for (const r of remplacantsDe('nordic-curl'))
      expect(a).toContain(`src="${import.meta.env.BASE_URL}${ficheLibrePower(idRemplacant(r))}"`);
    expect(a).toContain('Choisis un remplaçant parmi ces deux, sinon tu gardes Nordic Curl.');
    expect(a).not.toContain('Choisi<');
  });

  it('un seul remplaçant (Woodchop) : la phrase ne dit pas « ces deux »', () => {
    const nom = 'Woodchop (poulie, haut → bas)';
    const a = article(rendre({ avis: { 'cable-chop': 'naimepas' }, choix: {} }), nom);
    expect(a).toContain(`Choisis un remplaçant, sinon tu gardes ${nom}.`);
  });

  it('le remplaçant retenu est enfoncé, porte « Choisi », et la phrase le dit', () => {
    const leg = idRemplacant(remplacantsDe('nordic-curl')[0]!);
    const html = rendre({ avis: { 'nordic-curl': 'naimepas' }, choix: { 'nordic-curl': leg } });
    const a = article(html, 'Nordic Curl');
    expect(a).toMatch(
      /aria-pressed="true"[^>]*><img[^>]*><span[^>]*>Leg curl allongé, tempo 4-0-1-0<span[^>]*>Choisi</,
    );
    expect(a).toContain(
      'Leg curl allongé, tempo 4-0-1-0 remplacera Nordic Curl au prochain cycle.',
    );
    expect(html).toContain('1 exercice sur 25 · 1 remplacement retenu');
  });

  it('les libellés de toutes les cases sont ceux du .md (apostrophes comprises)', () => {
    const avis = Object.fromEntries(
      REMPLACEMENTS_POWER.map((l) => [l.original, 'naimepas' as const]),
    );
    const html = rendre({ avis, choix: {} });
    for (const r of REMPLACEMENTS_POWER.flatMap((l) => l.remplacants))
      expect(html, r.libelle).toContain(`>${echappe(r.libelle)}`);
  });
});

describe('l’accès', () => {
  it('la route #/remplacements', () => {
    expect(parseRoute('#/remplacements')).toEqual({ name: 'remplacements' });
    expect(routeToHash({ name: 'remplacements' })).toBe('#/remplacements');
  });

  const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

  it('Aujourd’hui : la carte n’existe qu’en fin de cycle, sous POWER', () => {
    const src = lire('./TodayScreen.tsx');
    expect(src).toContain(
      "{today.kind === 'finished' && programme?.id === 'power12' && (\n        <a className={styles.finCycle} href=\"#/remplacements\">",
    );
  });

  it('Réglages : la carte n’existe que sous POWER', () => {
    const src = lire('./SettingsScreen.tsx');
    const i = src.indexOf('href="#/remplacements"');
    expect(i).toBeGreaterThan(0);
    expect(src.lastIndexOf("{programme.id === 'power12' && (", i)).toBeGreaterThan(
      src.lastIndexOf('</section>', i),
    );
  });
});
