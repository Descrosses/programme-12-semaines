/**
 * « Deux réglages » — l'écran avant la première séance
 * (`regles-premier-lancement.md` §6, VALIDÉ le 4 décembre).
 *
 * Il dépend du programme. Régression signalée par Guillaume : démarrer MASS
 * FORCE ouvrait le parcours de POWER 12 — « Lundi du combine initial », puis
 * « Tes maxima » avec les 1RM du combine POWER de septembre, et un bouton
 * capable de les effacer.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS_ROW } from '../db/db';
import { moduleParId } from '../programmes/registre';
import { OnboardingScreen } from './OnboardingScreen';

const rendu = (id: string, row = DEFAULT_SETTINGS_ROW) =>
  renderToStaticMarkup(
    <OnboardingScreen row={row} programme={moduleParId(id)!} onFini={() => {}} />,
  );

const REGLES = readFileSync('regles-premier-lancement.md', 'utf8');
const SOURCE = readFileSync('src/screens/OnboardingScreen.tsx', 'utf8');

describe('« Deux réglages »', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Vendredi 4 décembre 2026 : le prochain lundi est le 7.
    vi.setSystemTime(new Date('2026-12-04T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('la date est pré-remplie au prochain lundi, et l’écran le dit', () => {
    const html = rendu('power12');
    expect(REGLES).toContain('Pré-rempli : le prochain lundi');
    expect(html).toContain('Je commence le');
    expect(html).toContain('value="2026-12-07"');
    expect(html).toContain('lundi 07 décembre');
    expect(html).toContain('Proposé : le prochain lundi');
    // Le bouton n'attend plus rien.
    expect(html).not.toMatch(/<button[^>]*disabled[^>]*>C’est parti/);
  });

  it('une date déjà posée n’est pas remplacée par la proposition', () => {
    const html = rendu('power12', { ...DEFAULT_SETTINGS_ROW, startDate: '2026-11-30' });
    expect(html).toContain('value="2026-11-30"');
    expect(html).not.toContain('Proposé');
  });

  it('la date proposée n’est enregistrée qu’à « C’est parti »', () => {
    // Le champ ne fait que changer l'état de l'écran…
    expect(SOURCE).toMatch(/onChange=\{\(e\) => setDate\(e\.target\.value\)\}/);
    // … et un seul endroit écrit la date : le bouton de sortie.
    expect(SOURCE.match(/startDate:/g)).toHaveLength(1);
    expect(SOURCE).toMatch(/await saveSettings\(\{ startDate: date \}\);\s+onFini\(\);/);
    expect(SOURCE).toContain('onClick={() => void partir()}');
  });

  it('POWER : « Je les mesurerai la première semaine » est choisi par défaut', () => {
    const html = rendu('power12');
    expect(REGLES).toContain('« Je les mesurerai la première semaine » choisi par défaut');
    expect(html).toContain('Deux réglages');
    expect(html).toContain('Mes charges maximales');
    expect(html).toMatch(
      /aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Je les mesurerai la première semaine/s,
    );
    expect(html).toMatch(/aria-pressed="false"[^>]*>(?:(?!<\/button>).)*Je les connais déjà/s);
    // Les champs restent fermés : aucun maximum n'est proposé.
    expect(html).not.toMatch(/Back Squat|Tractions lestées/);
    expect(html).toContain('combine initial');
  });

  it('des maxima déjà en base ouvrent les champs (jamais cachés)', () => {
    const html = rendu('power12', { ...DEFAULT_SETTINGS_ROW, oneRM: { 'back-squat': 120 } });
    expect(html).toContain('Back Squat');
    expect(html).toMatch(/aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Je les connais déjà/s);
  });

  it('le poids de corps, le saut et l’objectif de poids ne sont plus demandés ici', () => {
    const html = rendu('power12', { ...DEFAULT_SETTINGS_ROW, oneRM: { 'back-squat': 120 } });
    expect(html).not.toMatch(/Étape \d sur \d|Référence broad jump|Objectif de poids|Objectif bas/);
    expect(html).toContain('plus tard, dans Réglages');
  });

  for (const id of ['mass-force', 'mass4']) {
    it(`${id} : ni combine POWER, ni maxima`, () => {
      const html = rendu(id);
      // MASS CONGESTION demande aussi ses séances (`regles-mass-cinq-seances.md` §3).
      expect(html).toContain(id === 'mass4' ? 'Deux réglages' : 'Un réglage');
      expect(html).toContain('value="2026-12-07"');
      expect(html).toContain('lundi de la semaine 1');
      expect(html).not.toMatch(/combine|charges maximales|Back Squat|Tractions/i);
      expect(html).toContain('C’est parti');
    });
  }

  it('MASS CONGESTION : « Combien de séances par semaine ? », 4 choisi par défaut, aucun groupe demandé', () => {
    const html = rendu('mass4');
    expect(html).toContain('Combien de séances par semaine ?');
    expect(html).toMatch(/aria-pressed="true"[^>]*data-seances="4"/);
    expect(html).toMatch(/aria-pressed="false"[^>]*data-seances="5"/);
    expect(html).not.toContain('mettre l’accent');
    // Lot B : la semaine se lit dans la grille « Ma semaine » (document : lun, mar, jeu, sam).
    expect(html).toContain('data-ma-semaine="true"');
    for (const jour of ['lundi : Épaules', 'mardi : Dos', 'jeudi : Pecs', 'samedi : Jambes']) {
      expect(html).toContain(`aria-label="${jour}"`);
    }
    expect(html).not.toContain('data-etat="ferme"');
    // 4 séances : le bouton n'attend que la date.
    expect(html).not.toMatch(/<button[^>]*disabled[^>]*>C’est parti/);
  });

  it('les autres programmes ne posent pas la question', () => {
    for (const id of ['power12', 'mass-force']) {
      expect(rendu(id)).not.toContain('Combien de séances par semaine');
    }
  });

  it('le choix des séances s’enregistre à « C’est parti », AVANT la date', () => {
    /* La date remonte l'écran Aujourd'hui (elle fait disparaître celui-ci) :
       le choix doit être en base avant, sinon la semaine s'ouvre à 4 séances. */
    const partir = SOURCE.slice(SOURCE.indexOf('async function partir'));
    const choix = partir.indexOf('choisirFormuleMass4(');
    const date = partir.indexOf('saveSettings({ startDate: date })');
    expect(choix).toBeGreaterThan(-1);
    expect(date).toBeGreaterThan(choix);
    // Rien ne part tant qu'il manque la date ou, à 5 séances, le groupe.
    expect(SOURCE).toContain('disabled={manque !== null}');
    const manque = SOURCE.slice(SOURCE.indexOf('const manque ='));
    expect(manque.slice(0, manque.indexOf('null;'))).toMatch(
      /!seancesOk\s*\? 'À cinq séances, choisis le groupe à accentuer\.'\s*: !dateOk\s*\? 'Sans cette date, aucune séance ne peut être datée\.'/,
    );
  });

  describe('« C’est parti » reste collé au-dessus du menu (19 décembre)', () => {
    const CSS = readFileSync('src/screens/Onboarding.module.css', 'utf8');
    const regle = (nom: string) => {
      const debut = CSS.indexOf(`\n${nom} {`);
      return CSS.slice(debut, CSS.indexOf('}', debut));
    };

    it('la barre est fixe, posée sur la navigation, et le bouton est dedans', () => {
      const pied = regle('.pied');
      expect(pied).toContain('position: fixed;');
      expect(pied).toContain('bottom: var(--rest-bottom, 0px);');
      expect(pied).toContain('background: var(--bg);');
      for (const id of ['power12', 'mass4', 'mass-force']) {
        const html = rendu(id);
        expect(html).toMatch(
          /data-pied[^>]*>(<p[^>]*>[^<]*<\/p>)?<button[^>]*>C’est parti<\/button><\/div>/,
        );
      }
    });

    it('la page réserve la hauteur de la barre : la dernière carte ne passe pas dessous', () => {
      expect(regle('.ecran')).toMatch(/padding-bottom: calc\(var\(--bottom-space\) \+ 1\d\dpx\);/);
      expect(SOURCE).toContain('className={`${styles.screen} ${local.ecran}`}');
    });

    it('rien ne manque : la phrase d’information ferme la page, pas la barre', () => {
      const html = rendu('mass4');
      expect(html).not.toContain('data-manque');
      const phrase = html.indexOf('Poids de corps et autres mesures : plus tard, dans Réglages.');
      expect(phrase).toBeGreaterThan(-1);
      expect(phrase).toBeLessThan(html.indexOf('data-pied'));
    });

    it('ce qui manque se lit dans la barre, AU-DESSUS du bouton', () => {
      const barre = SOURCE.slice(SOURCE.indexOf('data-pied'));
      expect(barre.indexOf('data-manque')).toBeGreaterThan(-1);
      expect(barre.indexOf('data-manque')).toBeLessThan(barre.indexOf('C’est parti'));
      expect(barre).toContain("aria-describedby={manque !== null ? 'accueil-manque' : undefined}");
    });
  });
});
