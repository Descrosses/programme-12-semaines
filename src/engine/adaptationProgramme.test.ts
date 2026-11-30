/**
 * §5 de `regles-cibles-nutrition.md`, « Changer de programme » (VALIDÉ le 30
 * novembre, « go adaptation cible »). Une seule cible par personne ; changer
 * de programme garde les calories de la semaine et refait la RÉPARTITION.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CiblesNutrition } from '../data/ciblesNutrition';
import { calculerCibles, repartir, type ProfilCalcul } from './calculCibles';
import { adaptationAuProgramme, signatureContexte } from './adaptationProgramme';
import { ciblesPourProfil, moyenneDeLaSemaine } from './cibleRepos';
import { profilAGarder, type ProfilNutrition } from './reajustement';

const AUJ = '2026-11-30';
const POWER = [0, 2, 4, 5, 6];
const LADIES_3 = [0, 2, 4];

/** Le calcul tel que « Utiliser cette cible » l'enregistre. */
function accepte(
  objectif: 'perte' | 'maintien' | 'prise',
  regard: 'commun' | 'mass',
  jours: number[],
  poidsKg = 78,
): { profil: ProfilNutrition; cibles: CiblesNutrition } {
  const p: ProfilCalcul = {
    sexe: 'homme',
    age: 34,
    tailleCm: 180,
    poidsKg,
    travail: 'assis',
    pas: '5000-8000',
    seances: '5',
    duree: '45-75',
    objectif,
    rythme: objectif === 'maintien' ? null : 'modere',
    grossesse: null,
    maladie: null,
    relation: null,
  };
  const r = calculerCibles(p, regard);
  const deux = ciblesPourProfil(
    { kcal: r.kcal, proteinG: r.proteinG, fatG: r.fatG, carbsG: r.carbsG },
    p,
    jours,
  );
  return {
    profil: { ...profilAGarder(p, AUJ, regard), joursEntrainement: jours },
    cibles: { train: { ...deux.train }, rest: { ...deux.rest } },
  };
}

describe('Changer de programme', () => {
  it('POWER → MASS en prise de masse : protéines 1,8 → 2,0 g/kg, calories gardées', () => {
    const { profil, cibles } = accepte('prise', 'commun', POWER);
    const a = adaptationAuProgramme(
      profil,
      cibles,
      { regard: 'mass', joursEntrainement: [0, 1, 3, 4] },
      78,
      AUJ,
    )!;
    expect(a.raisons).toEqual(['mass-entre']);
    expect(a.avant.train.proteinG).toBe(140);
    expect(a.apres.train.proteinG).toBe(155); // 2,0 × 78 = 156, arrondi à 5 g
    expect(a.apres.train.kcal).toBe(cibles.train.kcal);
    expect(a.apres.train.carbsG).toBeLessThan(a.avant.train.carbsG);
    expect(a.apres.rest).toEqual(a.apres.train); // prise : même cible
    expect(a.profil.regard).toBe('mass');
    // Exactement ce que donnerait le calcul MASS sur ces calories.
    const m = repartir(cibles.train.kcal!, 78, 'prise', 'mass');
    expect(a.apres.train).toEqual({
      kcal: cibles.train.kcal,
      proteinG: m.proteinG,
      fatG: m.fatG,
      carbsG: m.carbsG,
    });
  });

  it('MASS → POWER : retour aux règles communes', () => {
    const { profil, cibles } = accepte('prise', 'mass', [0, 1, 3, 4]);
    const a = adaptationAuProgramme(
      profil,
      cibles,
      { regard: 'commun', joursEntrainement: POWER },
      78,
      AUJ,
    )!;
    expect(a.raisons).toEqual(['mass-sort']);
    expect(a.apres.train.proteinG).toBe(140);
    expect(a.profil.regard).toBeUndefined();
  });

  it('maintien, POWER (5 jours) → LADIES (3 séances) : la moyenne de la semaine reste', () => {
    const { profil, cibles } = accepte('maintien', 'commun', POWER);
    const avant = moyenneDeLaSemaine(
      { train: { kcal: cibles.train.kcal! }, rest: { kcal: cibles.rest.kcal! } },
      5,
    );
    const a = adaptationAuProgramme(
      profil,
      cibles,
      { regard: 'commun', joursEntrainement: LADIES_3 },
      78,
      AUJ,
    )!;
    expect(a.raisons).toEqual(['jours']);
    expect(a.kcalSemaine).toBe(avant);
    expect(Math.abs(moyenneDeLaSemaine(a.apres, 3) - avant)).toBeLessThanOrEqual(50);
    expect(a.apres.train.kcal).toBeGreaterThan(a.avant.train.kcal);
    expect(a.apres.rest.kcal).toBe(a.avant.rest.kcal);
    expect(a.apres.train.proteinG).toBe(a.avant.train.proteinG);
    expect(a.profil.joursEntrainement).toEqual(LADIES_3);
  });

  it('rien à proposer : même contexte, prise qui change de jours, fiche de coach, MASS en perte', () => {
    const prise = accepte('prise', 'commun', POWER);
    expect(
      adaptationAuProgramme(
        prise.profil,
        prise.cibles,
        { regard: 'commun', joursEntrainement: POWER },
        78,
        AUJ,
      ),
    ).toBeNull();
    // Prise : les jours ne comptent pas (même cible tous les jours).
    expect(
      adaptationAuProgramme(
        prise.profil,
        prise.cibles,
        { regard: 'commun', joursEntrainement: LADIES_3 },
        78,
        AUJ,
      ),
    ).toBeNull();
    // Fiche de coach : pas de profil, l'appli n'adapte jamais.
    expect(
      adaptationAuProgramme(
        null,
        prise.cibles,
        { regard: 'mass', joursEntrainement: POWER },
        78,
        AUJ,
      ),
    ).toBeNull();
    // Le regard MASS ne s'applique qu'en prise : une perte sous MASS = règles communes.
    const perte = accepte('perte', 'commun', POWER);
    expect(
      adaptationAuProgramme(
        perte.profil,
        perte.cibles,
        { regard: 'mass', joursEntrainement: POWER },
        78,
        AUJ,
      ),
    ).toBeNull();
  });

  it('« Garder ma cible » se tait pour CE contexte, pas pour un autre', () => {
    const { profil, cibles } = accepte('prise', 'commun', POWER);
    const mass = { regard: 'mass' as const, joursEntrainement: [0, 1, 3, 4] };
    const refuse = { ...profil, contexteRefuse: signatureContexte(profil, mass) };
    expect(adaptationAuProgramme(refuse, cibles, mass, 78, AUJ)).toBeNull();
    const perte = accepte('maintien', 'commun', POWER);
    const refusePerte = {
      ...perte.profil,
      contexteRefuse: signatureContexte(perte.profil, { regard: 'commun', joursEntrainement: [0] }),
    };
    expect(
      adaptationAuProgramme(
        refusePerte,
        perte.cibles,
        { regard: 'commun', joursEntrainement: LADIES_3 },
        78,
        AUJ,
      ),
    ).not.toBeNull();
    // Adapter efface le refus.
    expect(
      adaptationAuProgramme(
        refuse,
        cibles,
        { regard: 'mass', joursEntrainement: [0, 1, 2] },
        78,
        AUJ,
      )?.profil.contexteRefuse,
    ).toBeUndefined();
  });

  it('sans pesée : le poids que suppose la cible actuelle', () => {
    const { profil, cibles } = accepte('prise', 'commun', POWER);
    const a = adaptationAuProgramme(
      profil,
      cibles,
      { regard: 'mass', joursEntrainement: POWER },
      null,
      AUJ,
    )!;
    // 140 g ÷ 1,8 = 77,8 kg → 2,0 × 77,8 = 155,6 → 155 g.
    expect(a.apres.train.proteinG).toBe(155);
  });

  it('la règle est écrite au §5 du .md, VALIDÉE', () => {
    const md = readFileSync(new URL('../../regles-cibles-nutrition.md', import.meta.url), 'utf8');
    const section = md.slice(md.indexOf('### Changer de programme'), md.indexOf('### Arrondis'));
    expect(section).toContain('VALIDÉ par Guillaume le 30 novembre');
    expect(section).toContain('**Les calories ne bougent pas**');
    expect(section).toContain('moyenne des pesées des 7 derniers');
    expect(section).toContain('« Garder ma cible »');
  });
});
