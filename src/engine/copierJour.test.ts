/**
 * « Ce menu tous les jours » (Guillaume, 30 novembre : « si je veux manger la
 * même chose toute la semaine […] pour ne pas avoir à refaire tous les jours
 * le même plan »).
 *
 * Figé ici : le jour source n'est pas touché ; un jour à la MÊME cible reçoit
 * ses repas au gramme près (quantités réglées à la main comprises) ; un jour
 * de repos à une autre cible (§5) reçoit les mêmes PLATS, remis à SA cible ;
 * la phrase « les 7 jours suivent ce menu » ne vient qu'après la copie.
 */
import { describe, expect, it } from 'vitest';
import { FOOD_LIBRARY } from '../data/foodLibrary';
import { macrosDeJournee } from './planPersoTotaux';
import { poserQuantite } from '../data/planPerso';
import { composerSemaine, copierJourSurSemaine, semaineSuitLeJour } from './semaineRepas';

const CIBLE = { kcal: 3300, proteinG: 140 };
const aliments = (j: object) =>
  Object.entries(j)
    .map(([c, l]) => `${c}:${(l as { foodId: string }[]).map((x) => x.foodId).join('+')}`)
    .sort();

describe('copierJourSurSemaine', () => {
  it('même cible : les 7 jours portent les repas du lundi, réglages à la main compris', () => {
    const s = composerSemaine(CIBLE, [], FOOD_LIBRARY, '2026-11-30', new Set(), 5);
    expect(semaineSuitLeJour(s, 0)).toBe(false);
    const lundi = s.jours[0]!;
    const [creneau, lignes] = Object.entries(lundi)[0]!;
    const regle = poserQuantite(lundi, creneau as never, lignes![0]!.foodId, 999);
    const avant = { ...s, jours: s.jours.map((j, i) => (i === 0 ? regle : j)) };
    const apres = copierJourSurSemaine(avant, 0, FOOD_LIBRARY);
    for (const j of apres.jours) expect(j).toEqual(regle);
    expect(semaineSuitLeJour(apres, 0)).toBe(true);
    // Rien d'autre ne bouge : cible, date, nombre de repas.
    expect({ ...apres, jours: [] }).toEqual({ ...avant, jours: [] });
  });

  it('jours de repos à une autre cible : mêmes plats, quantités à LEUR cible', () => {
    const repos = { cible: { kcal: 2000, proteinG: 150 }, joursEntrainement: [0, 2, 4] };
    const s = composerSemaine(
      { kcal: 2400, proteinG: 150 },
      [],
      FOOD_LIBRARY,
      '2026-11-30',
      new Set(),
      4,
      undefined,
      repos,
    );
    const apres = copierJourSurSemaine(s, 0, FOOD_LIBRARY);
    expect(apres.jours[0]).toBe(s.jours[0]);
    for (const i of [2, 4]) expect(apres.jours[i]).toEqual(s.jours[0]);
    for (const i of [1, 3, 5, 6]) {
      expect(aliments(apres.jours[i]!)).toEqual(aliments(s.jours[0]!));
      const kcal = macrosDeJournee(apres.jours[i]!, FOOD_LIBRARY).kcal;
      expect(Math.abs(kcal / 2000 - 1)).toBeLessThan(0.08);
    }
    expect(semaineSuitLeJour(apres, 0)).toBe(true);
  });

  it('copier depuis un autre jour que lundi', () => {
    const s = composerSemaine(CIBLE, [], FOOD_LIBRARY, '2026-11-30', new Set(), 4);
    const apres = copierJourSurSemaine(s, 3, FOOD_LIBRARY);
    for (const j of apres.jours) expect(j).toEqual(s.jours[3]);
  });
});
