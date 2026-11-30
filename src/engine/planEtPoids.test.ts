/**
 * Guillaume, 30 novembre : son plan alimentaire historique n'est plus montré
 * à personne (« adapte à l'utilisateur »), et la pesée ne se juge plus sur
 * SA fourchette de prise de masse (« viser 80-81 kg… jusqu'à 84 ») mais sur
 * l'objectif de la personne — sa cible acceptée, sinon son bilan sportif.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planHistoriqueAffiche } from './planHistorique';
import { fourchetteHebdo, objectifDuPoids, phraseTendance } from './tendancePoids';

const lire = (chemin: string) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

describe('plan historique', () => {
  it('jamais affiché, même allumé en base', () => {
    expect(planHistoriqueAffiche({ legacyNutritionPlan: true })).toBe(false);
  });

  it('aucun écran ne lit plus le drapeau directement, et les Réglages n’ont plus d’interrupteur', () => {
    for (const f of [
      '../screens/NutritionScreen.tsx',
      '../screens/TodayScreen.tsx',
      '../screens/SettingsScreen.tsx',
      '../components/CibleCalculee.tsx',
    ]) {
      expect(lire(f), f).not.toMatch(/\.legacyNutritionPlan\b(?!\s*:)/);
    }
    expect(lire('../screens/SettingsScreen.tsx')).not.toContain('Afficher mon plan');
  });

  it('plus aucun poids de l’auteur dans l’écran Nutrition actif', () => {
    const ecran = lire('../screens/NutritionScreen.tsx');
    const actif = ecran.slice(
      ecran.indexOf('if (!legacyPlan) {'),
      ecran.indexOf('const carburant'),
    );
    expect(actif).not.toMatch(/80-81|jusqu’à 84|TARGET_GAIN/);
  });
});

describe('tendance du poids sur TON objectif', () => {
  it('la cible acceptée d’abord, sinon la question 16 du bilan sportif, sinon rien', () => {
    expect(objectifDuPoids({ objectif: 'perte' }, 'Prise de poids / muscle')).toEqual({
      objectif: 'perte',
      source: 'cible',
    });
    expect(objectifDuPoids(null, 'Prise de poids / muscle')).toEqual({
      objectif: 'prise',
      source: 'bilan',
    });
    expect(objectifDuPoids(null, 'Soutenir les performances')).toBeNull();
    expect(objectifDuPoids(null, undefined)).toBeNull();
  });

  it('les fourchettes du point des deux semaines, en % du poids moyen', () => {
    expect(fourchetteHebdo('perte', 80)).toEqual({ min: -0.8, max: -0.4 });
    expect(fourchetteHebdo('prise', 80)).toEqual({ min: 0.2, max: 0.4 });
    expect(fourchetteHebdo('maintien', 80)).toEqual({ min: -0.8, max: 0.8 });
  });

  it('un verdict seulement avec un objectif connu', () => {
    expect(phraseTendance(0.3, 80, null)).toBeNull();
    const dedans = phraseTendance(0.3, 80, { objectif: 'prise', source: 'bilan' })!;
    expect(dedans.dansLaFourchette).toBe(true);
    expect(dedans.texte).toContain('d’après ton bilan sportif');
    expect(dedans.texte).toContain('+0,2 à +0,4 kg par semaine');
    const dehors = phraseTendance(0.3, 80, { objectif: 'perte', source: 'cible' })!;
    expect(dehors.dansLaFourchette).toBe(false);
    expect(dehors.texte).toContain('−0,8 à −0,4 kg');
  });
});
