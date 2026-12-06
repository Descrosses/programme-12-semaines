/**
 * Le bilan de fin de cycle POWER (`regles-bilan-s12.md`, VALIDÉ le 6
 * décembre, lot 1). Le .md est relu tableau par tableau, et ses fourchettes
 * comparées au §13 du programme : trois textes, une seule vérité.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CIBLES_S12,
  QUALITES_S12,
  SANS_CIBLE_S12,
  TEXTES_BILAN_S12,
  UN_RM_S12,
  SAUTS_S12,
} from '../data/bilanS12';
import { COMBINE_METRICS } from '../data/testSessions';
import { bilanS12, verdictS12 } from './bilanS12';

const lire = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const md = lire('regles-bilan-s12.md');
const programme = lire('programme-final-12-semaines.md');

/** Les lignes de tableau entre deux titres, sans en-tête ni séparateur. */
function tableau(texte: string, debut: string, fin: string): string[][] {
  const section = texte.slice(texte.indexOf(debut), texte.indexOf(fin, texte.indexOf(debut)));
  return section
    .split('\n')
    .filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l))
    .slice(1)
    .map((l) =>
      l
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim()),
    );
}

/** « +7 à 11 % », « +20-30 % reps », « +4 à 6 cm » → [7, 11]. */
function bornes(cellule: string): [number, number] {
  const m = /\+?([\d,]+)\s*(?:à|-)\s*([\d,]+)/.exec(cellule);
  expect(m, cellule).not.toBeNull();
  return [Number(m![1]!.replace(',', '.')), Number(m![2]!.replace(',', '.'))];
}

const plat = (s: string) => s.replace(/\s+/g, ' ').replace(/[’']/g, "'");

describe('regles-bilan-s12.md ↔ data/bilanS12.ts', () => {
  it('le .md est VALIDÉ', () => {
    expect(md).toMatch(/Statut : VALIDÉ par Guillaume le 6 décembre 2026/);
  });

  it('§1 : mêmes tests, même ordre, mêmes fourchettes, même unité', () => {
    const lignes = tableau(md, '## 1.', '## 2.');
    expect(lignes.map((l) => l[0])).toEqual(CIBLES_S12.map((c) => c.libelle));
    lignes.forEach((l, i) => {
      const c = CIBLES_S12[i]!;
      expect(bornes(l[1]!), c.libelle).toEqual([c.min, c.max]);
      expect(l[2] === 'cm' ? 'cm' : 'pct', c.libelle).toBe(c.unite);
    });
  });

  it('§1 = §13 du programme, ligne par ligne', () => {
    const p13 = tableau(programme, '## 13.', '**Le sprint');
    for (const c of CIBLES_S12) {
      const l = p13.find((x) => x[0] === c.libelle);
      expect(l, c.libelle).toBeDefined();
      expect(bornes(l![1]!), c.libelle).toEqual([c.min, c.max]);
    }
    // Le sprint 10 m du §13 n'a pas de cible : il n'en a pas ici non plus.
    expect(p13.find((x) => x[0] === 'Sprint 10 m')?.[1]).toMatch(/indicateur, pas objectif/);
    expect(CIBLES_S12.some((c) => c.id === 'test-sprint-10m')).toBe(false);
  });

  it('§1 point 2 : les tests sans cible sont ceux que le .md nomme', () => {
    expect(md).toMatch(/sans cible au §13\*\* \(Hanging Leg Raise, sprint 20 m\)/);
    expect([...SANS_CIBLE_S12]).toEqual(['test-leg-raise-max', 'test-sprint-20m']);
  });

  it('chaque test du bilan est un test du combine (pas de Farmer Carry inventé)', () => {
    const combine = new Set<string>(COMBINE_METRICS);
    for (const q of QUALITES_S12) for (const id of q.tests) expect(combine.has(id), id).toBe(true);
    for (const c of CIBLES_S12) expect(combine.has(c.id), c.id).toBe(true);
    expect(JSON.stringify(QUALITES_S12)).not.toMatch(/farmer|Prise et porté/i);
  });

  it('§3 : mêmes qualités, mêmes tests, même ordre', () => {
    const lignes = tableau(md, '## 3.', '**Corrigé au codage**');
    const nomDe: Record<string, string> = {
      'Back Squat': 'test-squat-1rm',
      Deadlift: 'test-deadlift-1rm',
      Bench: 'test-bench-1rm',
      'Push Press': 'test-push-press-1rm',
      'Tractions lestées': 'test-weighted-pullup-1rm',
      'Tractions strictes': 'test-strict-pullup-max',
      'Broad Jump': 'test-broad-jump',
      'Vertical Jump': 'test-vertical-jump',
      'Ab Wheel': 'test-ab-wheel-max',
      'Hanging Leg Raise': 'test-leg-raise-max',
    };
    expect(
      lignes.map((l) => ({ nom: l[0], tests: l[1]!.split(', ').map((t) => nomDe[t] ?? t) })),
    ).toEqual(QUALITES_S12.map((q) => ({ nom: q.nom, tests: [...q.tests] })));
  });

  it('§2 : les deux phrases de l’écran sont celles du .md', () => {
    expect(plat(md)).toContain(plat(TEXTES_BILAN_S12.constatForce));
    expect(plat(md)).toContain(plat(TEXTES_BILAN_S12.constatTransfert));
  });

  it('§2 : les 1RM et les sauts lus par les constats', () => {
    expect([...UN_RM_S12]).toHaveLength(5);
    expect([...SAUTS_S12]).toEqual(['test-broad-jump', 'test-vertical-jump']);
  });
});

/* -------------------------------------------------------------------------- */

const cible = (id: string) => CIBLES_S12.find((c) => c.id === id)!;

/** Un combine où tout est « dans la cible », sprint inchangé sauf mention. */
const S0 = {
  'test-bodyweight': 80,
  'test-squat-1rm': 100,
  'test-bench-1rm': 100,
  'test-deadlift-1rm': 100,
  'test-weighted-pullup-1rm': 20,
  'test-push-press-1rm': 60,
  'test-strict-pullup-max': 10,
  'test-broad-jump': 200,
  'test-vertical-jump': 50,
  'test-ab-wheel-max': 10,
  'test-leg-raise-max': 8,
  'test-sprint-10m': 1.8,
  'test-sprint-20m': 3.1,
};
const S12 = {
  'test-bodyweight': 82,
  'test-squat-1rm': 110,
  'test-bench-1rm': 105,
  'test-deadlift-1rm': 105,
  'test-weighted-pullup-1rm': 21,
  'test-push-press-1rm': 64,
  'test-strict-pullup-max': 12,
  'test-broad-jump': 212,
  'test-vertical-jump': 55,
  'test-ab-wheel-max': 12.5,
  'test-leg-raise-max': 10,
  'test-sprint-10m': 1.75,
  'test-sprint-20m': 3.05,
};

const ligne = (b: ReturnType<typeof bilanS12>, id: string) =>
  [...b!.qualites.flatMap((q) => q.lignes), ...b!.indicateurs].find((l) => l.id === id)!;

describe('§1 — le verdict', () => {
  it('bornes comprises', () => {
    expect(verdictS12(cible('test-squat-1rm'), 100, 107)).toBe('dans');
    expect(verdictS12(cible('test-squat-1rm'), 100, 111)).toBe('dans');
    expect(verdictS12(cible('test-squat-1rm'), 100, 106.9)).toBe('sous');
    expect(verdictS12(cible('test-squat-1rm'), 100, 111.5)).toBe('au-dessus');
  });

  it('un recul est « sous la cible »', () => {
    expect(verdictS12(cible('test-bench-1rm'), 100, 95)).toBe('sous');
  });

  it('le Vertical Jump se juge en cm, pas en %', () => {
    expect(verdictS12(cible('test-vertical-jump'), 50, 54)).toBe('dans');
    expect(verdictS12(cible('test-vertical-jump'), 50, 53.5)).toBe('sous');
    expect(verdictS12(cible('test-vertical-jump'), 30, 37)).toBe('au-dessus');
  });

  it('c’est l’écart AFFICHÉ (au dixième) qui est jugé : jamais « sous » à côté de « +7 % »', () => {
    // 110 → 117,5 = +6,818 % : affiché +6,8 %, sous la cible.
    const b = bilanS12({ 'test-squat-1rm': 110 }, { 'test-squat-1rm': 117.5 })!;
    expect(ligne(b, 'test-squat-1rm')).toMatchObject({ ecart: '+6,8 %', verdict: 'sous' });
    // 143 → 153 = +6,993 % : affiché +7 %, donc dans la cible.
    const c = bilanS12({ 'test-squat-1rm': 143 }, { 'test-squat-1rm': 153 })!;
    expect(ligne(c, 'test-squat-1rm')).toMatchObject({ ecart: '+7 %', verdict: 'dans' });
  });

  it('les tractions lestées se jugent en % du LEST', () => {
    // +20 → +21 kg = +5 % du lest : dans la cible (bornes comprises).
    const b = bilanS12(S0, S12)!;
    expect(ligne(b, 'test-weighted-pullup-1rm')).toMatchObject({
      mesures: '+20 kg → +21 kg',
      ecart: '+5 %',
      verdict: 'dans',
    });
  });

  it('une mesure absente : « non mesuré », aucun verdict, jamais 0', () => {
    const b = bilanS12({ ...S0, 'test-bench-1rm': null }, { ...S12, 'test-deadlift-1rm': 0 })!;
    expect(ligne(b, 'test-bench-1rm')).toMatchObject({
      mesures: 'non mesuré S0',
      ecart: null,
      verdict: null,
      note: 'non mesuré',
    });
    expect(ligne(b, 'test-deadlift-1rm')).toMatchObject({ mesures: 'non mesuré S12' });
  });

  it('le sprint 10 m n’a jamais de verdict, même deux fois plus lent', () => {
    const b = bilanS12(S0, { ...S12, 'test-sprint-10m': 3.6 })!;
    expect(ligne(b, 'test-sprint-10m')).toMatchObject({
      ecart: '+1,8 s',
      verdict: null,
      note: 'indicateur, pas de cible',
    });
    expect(ligne(b, 'test-sprint-20m')).toMatchObject({ ecart: '−0,05 s', verdict: null });
  });

  it('le Hanging Leg Raise : l’écart, sans verdict', () => {
    expect(ligne(bilanS12(S0, S12), 'test-leg-raise-max')).toMatchObject({
      mesures: '8 reps → 10 reps',
      ecart: '+2 reps',
      verdict: null,
      note: 'pas de cible',
    });
  });

  it('le poids de corps n’entre pas dans le bilan', () => {
    const b = bilanS12(S0, S12)!;
    expect(JSON.stringify(b)).not.toMatch(/bodyweight/);
    // Seul, il n'ouvre pas le bilan.
    expect(bilanS12(S0, { 'test-bodyweight': 80 })).toBeNull();
  });

  it('aucune mesure S12 : pas de bilan', () => {
    expect(bilanS12(S0, null)).toBeNull();
    expect(bilanS12(S0, {})).toBeNull();
  });

  it('jamais une note, jamais un score', () => {
    const texte = JSON.stringify(bilanS12(S0, S12));
    expect(texte).not.toMatch(/\/\s?10|\/\s?20|score|note globale|étoile/i);
  });
});

describe('§3 — les qualités en retard', () => {
  it('tout dans la cible : aucune', () => {
    const b = bilanS12(S0, S12)!;
    expect(b.qualites.every((q) => q.lignes.every((l) => l.verdict !== 'sous'))).toBe(true);
    expect(b.retards).toEqual([]);
    expect(b.aDesVerdicts).toBe(true);
  });

  it('nommées dans l’ordre du tableau, sans classement', () => {
    const b = bilanS12(S0, {
      ...S12,
      'test-ab-wheel-max': 10.5, // Tronc : +5 %
      'test-bench-1rm': 101, // Pousser : +1 %
    })!;
    expect(b.retards).toEqual(['Pousser (haut du corps)', 'Tronc']);
  });

  it('un test non mesuré ne met pas sa qualité en retard', () => {
    const b = bilanS12({ ...S0, 'test-push-press-1rm': null }, { ...S12, 'test-bench-1rm': 105 })!;
    expect(b.retards).toEqual([]);
  });

  it('aucun test avec ses deux mesures : aucun verdict', () => {
    const b = bilanS12(null, S12)!;
    expect(b.aDesVerdicts).toBe(false);
    expect(b.retards).toEqual([]);
    expect(b.constats).toEqual([]);
  });
});

describe('§2 — les deux constats, et eux seuls', () => {
  it('tout progresse, sprint plus rapide : aucun constat', () => {
    expect(bilanS12(S0, S12)!.constats).toEqual([]);
  });

  it('charges en hausse, sauts sous la cible : « ce cycle a surtout produit de la force »', () => {
    const b = bilanS12(S0, { ...S12, 'test-broad-jump': 202, 'test-vertical-jump': 51 })!;
    expect(b.constats).toEqual([TEXTES_BILAN_S12.constatForce]);
  });

  it('un seul saut dans la cible suffit à écarter le constat de force', () => {
    const b = bilanS12(S0, { ...S12, 'test-broad-jump': 202 })!;
    expect(b.constats).not.toContain(TEXTES_BILAN_S12.constatForce);
  });

  it('un 1RM qui recule écarte le constat de force', () => {
    const b = bilanS12(S0, {
      ...S12,
      'test-broad-jump': 202,
      'test-vertical-jump': 51,
      'test-bench-1rm': 99,
    })!;
    expect(b.constats).not.toContain(TEXTES_BILAN_S12.constatForce);
  });

  it('squat, deadlift et sauts en progrès, sprint pas plus rapide : le transfert ne se fait pas', () => {
    const b = bilanS12(S0, { ...S12, 'test-sprint-10m': 1.8 })!;
    expect(b.constats).toEqual([TEXTES_BILAN_S12.constatTransfert]);
  });

  it('sans sprint mesuré, pas de constat de transfert', () => {
    const b = bilanS12({ ...S0, 'test-sprint-10m': null }, S12)!;
    expect(b.constats).toEqual([]);
  });

  it('les deux constats peuvent tomber ensemble', () => {
    const b = bilanS12(S0, {
      ...S12,
      'test-broad-jump': 202,
      'test-vertical-jump': 51,
      'test-sprint-10m': 1.85,
    })!;
    expect(b.constats).toEqual([TEXTES_BILAN_S12.constatForce, TEXTES_BILAN_S12.constatTransfert]);
  });
});
