/**
 * `regles-cibles-nutrition.md` §5, jour d'entraînement et jour de repos
 * (VALIDÉ par Guillaume le 30 novembre) : perte et maintien, repos − 15 %
 * pris sur les glucides, moyenne de la semaine gardée ; prise, même cible.
 */
import { describe, expect, it } from 'vitest';
import { FOOD_LIBRARY } from '../data/foodLibrary';
import type { ProfilCalcul } from './calculCibles';
import { calculerCibles } from './calculCibles';
import {
  ciblesEntrainementRepos,
  ciblesPourProfil,
  joursEntrainementTypes,
  moyenneDeLaSemaine,
} from './cibleRepos';
import { macrosDeJournee } from './planPersoTotaux';
import {
  cibleAChange,
  cibleDuJourDeSemaine,
  composerSemaine,
  reposDeLaSemaine,
} from './semaineRepas';

const BASE = { kcal: 2000, proteinG: 150, fatG: 55, carbsG: 220 };
const o = (objectif: 'perte' | 'maintien' | 'prise', joursEntrainement = 5) => ({
  objectif,
  joursEntrainement,
  plancherKcal: 1500,
  poidsRefKg: 70,
});

describe('les deux cibles', () => {
  it('l’exemple du .md : 2 000 kcal, 5 jours d’entraînement → 2 120 / 1 700', () => {
    const r = ciblesEntrainementRepos(BASE, o('perte'));
    expect(r.memeCible).toBeNull();
    expect(r.rest).toEqual({ ...BASE, kcal: 1700, carbsG: 145 });
    expect(r.train).toEqual({ ...BASE, kcal: 2120, carbsG: 250 });
  });

  it('maintien aussi ; prise : même cible', () => {
    expect(ciblesEntrainementRepos(BASE, o('maintien')).memeCible).toBeNull();
    const prise = ciblesEntrainementRepos(BASE, o('prise'));
    expect(prise.memeCible).toBe('prise');
    expect(prise.rest).toEqual(BASE);
    expect(prise.train).toEqual(BASE);
  });

  it('protéines et lipides identiques tous les jours', () => {
    const r = ciblesEntrainementRepos(BASE, o('perte', 3));
    for (const j of [r.train, r.rest]) {
      expect(j.proteinG).toBe(BASE.proteinG);
      expect(j.fatG).toBe(BASE.fatG);
    }
  });

  it('la moyenne de la semaine reste la cible, de 1 à 6 jours d’entraînement', () => {
    for (let n = 1; n <= 6; n++) {
      for (const kcal of [1800, 2150, 2600, 3400]) {
        const r = ciblesEntrainementRepos({ ...BASE, kcal, carbsG: 400 }, o('maintien', n));
        expect(r.memeCible, `${n} j, ${kcal}`).toBeNull();
        const moy = (n * r.train.kcal + (7 - n) * r.rest.kcal) / 7;
        expect(Math.abs(moy - kcal), `${n} j, ${kcal}`).toBeLessThanOrEqual(5);
        expect(moyenneDeLaSemaine(r, n), `${n} j, ${kcal}`).toBe(kcal);
      }
    }
  });

  it('garde-fous : plancher, glucides, aucune séance, aucun repos', () => {
    expect(ciblesEntrainementRepos(BASE, { ...o('perte'), plancherKcal: 1750 }).memeCible).toBe(
      'plancher',
    );
    // 145 g au repos < 2 g/kg × 80 kg = 160 g.
    expect(ciblesEntrainementRepos(BASE, { ...o('perte'), poidsRefKg: 80 }).memeCible).toBe(
      'glucides',
    );
    expect(ciblesEntrainementRepos(BASE, o('perte', 0)).memeCible).toBe('sans-seance');
    expect(ciblesEntrainementRepos(BASE, o('perte', 7)).memeCible).toBe('sans-repos');
  });

  it('depuis un profil réel : le plancher du §6 et le poids de référence', () => {
    const p: ProfilCalcul = {
      sexe: 'femme',
      age: 30,
      tailleCm: 165,
      poidsKg: 62,
      travail: 'assis',
      pas: '5000-8000',
      seances: '3',
      duree: '45-75',
      objectif: 'perte',
      rythme: 'modere',
      grossesse: null,
      maladie: null,
      relation: null,
    };
    const c = calculerCibles(p);
    const r = ciblesPourProfil(c, p, [0, 2, 4]);
    // Soit deux cibles, soit la raison écrite : jamais une cible sous le plancher.
    if (r.memeCible === null) expect(r.rest.kcal).toBeGreaterThanOrEqual(1200);
    else expect(['plancher', 'glucides']).toContain(r.memeCible);
  });
});

describe('les jours d’entraînement de la semaine type', () => {
  it('ceux du programme d’abord, sinon le nombre de séances déclaré', () => {
    expect(joursEntrainementTypes([6, 0, 2, 4, 5], '3')).toEqual([0, 2, 4, 5, 6]);
    expect(joursEntrainementTypes(null, '3')).toEqual([0, 2, 4]);
    expect(joursEntrainementTypes([], '2')).toEqual([0, 3]);
    expect(joursEntrainementTypes(null, '6+')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(joursEntrainementTypes(null, '0')).toEqual([]);
  });
});

describe('la semaine de repas suit la cible DU jour', () => {
  const train = { kcal: 2120, proteinG: 150 };
  const repos = { cible: { kcal: 1700, proteinG: 150 }, joursEntrainement: [0, 2, 4, 5, 6] };
  const s = composerSemaine(
    train,
    ['poulet', 'riz', 'skyr'],
    FOOD_LIBRARY,
    '2026-11-30',
    new Set(),
    4,
    undefined,
    repos,
  );

  it('jours d’entraînement à ± 5 % de 2 120, jours de repos à ± 5 % de 1 700', () => {
    s.jours.forEach((j, jour) => {
      const vise = cibleDuJourDeSemaine(s, jour).kcal;
      const kcal = macrosDeJournee(j, FOOD_LIBRARY).kcal;
      expect(Math.abs(kcal - vise) / vise, `jour ${jour}`).toBeLessThanOrEqual(0.05);
    });
    expect(cibleDuJourDeSemaine(s, 1).kcal).toBe(1700);
    expect(cibleDuJourDeSemaine(s, 0).kcal).toBe(2120);
  });

  it('les mêmes plats qu’une semaine à cible unique : seules les quantités changent', () => {
    const unique = composerSemaine(train, ['poulet', 'riz', 'skyr'], FOOD_LIBRARY, '2026-11-30');
    const plats = (x: typeof s) => x.jours.map((j) => Object.keys(j).sort().join());
    expect(plats(s)).toEqual(plats(unique));
  });

  it('une cible de repos changée se voit (bandeau « Ta cible a changé »)', () => {
    expect(cibleAChange(s, train, repos)).toBe(false);
    expect(cibleAChange(s, train, { ...repos, cible: { kcal: 1600, proteinG: 150 } })).toBe(true);
    expect(cibleAChange(s, train, undefined)).toBe(true);
  });

  it('la cible de repos ne se lit que si elle diffère et que les jours sont connus', () => {
    const c = (k: number) => ({ kcal: k, proteinG: 150, carbsG: 200, fatG: 55 });
    const cibles = { train: c(2120), rest: c(1700) };
    expect(reposDeLaSemaine(cibles, { joursEntrainement: [0, 2] })?.cible.kcal).toBe(1700);
    expect(reposDeLaSemaine(cibles, {})).toBeUndefined();
    expect(
      reposDeLaSemaine({ train: c(2000), rest: c(2000) }, { joursEntrainement: [0] }),
    ).toBeUndefined();
  });
});
