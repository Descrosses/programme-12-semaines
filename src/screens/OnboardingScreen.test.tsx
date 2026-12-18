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
    expect(SOURCE).toContain('disabled={!dateOk || !seancesOk}');
  });
});
