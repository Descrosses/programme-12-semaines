/**
 * §5 « Changer de programme » (VALIDÉ le 30 novembre) — la carte de l'onglet
 * Nutrition : la raison, SEULEMENT ce qui change, les calories gardées, et
 * les deux réponses. Le moteur est figé par `engine/adaptationProgramme.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AdaptationCible as Adaptation } from '../engine/adaptationProgramme';
import { AdaptationCible } from './AdaptationCible';

const texte = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const noop = () => {};
const T = { kcal: 3300, proteinG: 140, carbsG: 485, fatG: 90 };
const MASS: Adaptation = {
  avant: { train: T, rest: T },
  apres: {
    train: { ...T, proteinG: 155, carbsG: 470 },
    rest: { ...T, proteinG: 155, carbsG: 470 },
  },
  kcalSemaine: 3300,
  raisons: ['mass-entre'],
  profil: {} as never,
};

describe('la carte « Adapter ta cible »', () => {
  it('POWER → MASS : la raison, les deux macros qui bougent, les calories gardées', () => {
    const t = texte(
      renderToStaticMarkup(
        <AdaptationCible
          adaptation={MASS}
          programme="MASS CONGESTION"
          onAdapter={noop}
          onGarder={noop}
        />,
      ),
    );
    expect(t).toContain('Adapter ta cible à MASS CONGESTION');
    expect(t).toContain('MASS vise 2,0 g de protéines par kg');
    expect(t).toContain('Protéines : 140 → 155 g');
    expect(t).toContain('Glucides : 485 → 470 g');
    expect(t).not.toContain('Lipides');
    expect(t).not.toContain('Jour de repos');
    expect(t).toContain('Tes calories de la semaine ne bougent pas : 3 300 kcal en moyenne');
    expect(t).toContain('Adapter ma cible');
    expect(t).toContain('Garder ma cible');
  });

  it('jours différents : les deux journées qui bougent, en kcal', () => {
    const repos = { ...T, kcal: 1700, carbsG: 145 };
    const t = texte(
      renderToStaticMarkup(
        <AdaptationCible
          adaptation={{
            avant: { train: { ...T, kcal: 2120 }, rest: repos },
            apres: { train: { ...T, kcal: 2280 }, rest: repos },
            kcalSemaine: 2000,
            raisons: ['jours'],
            profil: {} as never,
          }}
          programme="LADIES CYCLE 1"
          onAdapter={noop}
          onGarder={noop}
        />,
      ),
    );
    expect(t).toContain('d’autres jours d’entraînement');
    expect(t).toContain('Jour d’entraînement : 2 120 → 2 280 kcal');
    expect(t).not.toContain('Jour de repos :');
  });

  it('branchée dans Nutrition, avant le point des 2 semaines ; un seul calcul du contexte', () => {
    const ecran = readFileSync(new URL('../screens/NutritionScreen.tsx', import.meta.url), 'utf8');
    expect(ecran.indexOf('<AdaptationCible')).toBeGreaterThan(0);
    expect(ecran.indexOf('<AdaptationCible')).toBeLessThan(ecran.indexOf('<PointDeuxSemaines'));
    expect(ecran).toContain('contexteDuProgramme(');
    const questionnaire = readFileSync(new URL('./CibleCalculee.tsx', import.meta.url), 'utf8');
    expect(questionnaire).toContain('joursDuProgramme(');
  });
});
