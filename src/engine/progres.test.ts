/**
 * Progrès, lot 1 — records et bilan de fin de séance, relus dans
 * `regles-progres.md` (VALIDÉ le 4 décembre) et rejoués sur ses exemples.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIGNES_DU_BILAN, TYPES_DE_RECORD } from '../data/reglesProgres';
import {
  bilanDeSeance,
  comparaisonsDeLaSeance,
  estRecord,
  libelleRecord,
  recordsDeLaSeance,
  tonnage,
  typeDeSerie,
  type SerieProgres,
} from './progres';

const MD = readFileSync(join(__dirname, '..', '..', 'regles-progres.md'), 'utf8');

function colonne1(titre: RegExp): string[] {
  const debut = MD.search(titre);
  expect(debut).toBeGreaterThanOrEqual(0);
  const reste = MD.slice(debut);
  return reste
    .slice(0, reste.indexOf('\n\n', reste.indexOf('|')))
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .slice(2)
    .map((l) => l.split('|')[1]!.trim());
}

let horloge = 0;
/** Une série : séance, exercice, kg, reps (ou mesure). Le temps avance seul. */
function s(
  sessionId: number,
  exerciseId: string,
  kg: number | null,
  reps: number | null,
  plus: Partial<SerieProgres> = {},
): SerieProgres {
  return {
    sessionId,
    exerciseId,
    doneAt: ++horloge,
    actualKg: kg,
    actualReps: reps,
    measureValue: null,
    failed: false,
    ...plus,
  };
}
const mesure = (sessionId: number, exerciseId: string, v: number, unite: string) =>
  s(sessionId, exerciseId, null, null, { measureValue: v, measureUnit: unite });

describe('relu dans le .md', () => {
  it('§2.1 : les cinq types de record, dans l’ordre', () => {
    expect(colonne1(/### 2\.1 Ce qui est un record/)).toEqual([...TYPES_DE_RECORD]);
  });
  it('§3 : les cinq lignes du bilan, dans l’ordre', () => {
    expect(colonne1(/## 3\. Le bilan de fin de séance/)).toEqual([...LIGNES_DU_BILAN]);
  });
  it('le .md est validé, et sans formule', () => {
    expect(MD).toContain('VALIDÉ par Guillaume le 4 décembre');
    expect(MD).toContain('Pas de 1RM estimé');
  });
});

describe('§2 — ce qui est un record', () => {
  it('chargé : autant de kilos ET autant de reps ou plus = pas un record', () => {
    const avant = [s(1, 'squat', 100, 5)];
    expect(estRecord(s(2, 'squat', 100, 5), avant)).toBe(false); // égalé
    expect(estRecord(s(2, 'squat', 102.5, 5), avant)).toBe(true); // plus lourd
    expect(estRecord(s(2, 'squat', 100, 6), avant)).toBe(true); // une rep de plus
    expect(estRecord(s(2, 'squat', 95, 5), avant)).toBe(false); // moins lourd
  });

  it('§6.1 : 60 kg × 12 n’est pas un record quand 100 kg × 5… sauf s’il fait plus de reps', () => {
    const avant = [s(1, 'squat', 100, 5), s(1, 'squat', 60, 12)];
    expect(estRecord(s(2, 'squat', 60, 12), avant)).toBe(false);
    expect(estRecord(s(2, 'squat', 60, 5), avant)).toBe(false); // 100 × 5 le couvre
    expect(estRecord(s(2, 'squat', 60, 13), avant)).toBe(true);
  });

  it('le premier passage n’est JAMAIS un record, même sur plusieurs séries', () => {
    const s1 = s(1, 'squat', 100, 5);
    expect(estRecord(s1, [])).toBe(false);
    expect(estRecord(s(1, 'squat', 105, 5), [s1])).toBe(false); // même séance seulement
  });

  it('poids du corps : plus de reps que jamais', () => {
    const avant = [s(1, 'tractions', null, 12)];
    expect(estRecord(s(2, 'tractions', null, 12), avant)).toBe(false);
    expect(estRecord(s(2, 'tractions', null, 14), avant)).toBe(true);
    // Un lest compte : 10 kg × 8 après 12 au poids du corps est un record.
    expect(estRecord(s(2, 'tractions', 10, 8), avant)).toBe(true);
  });

  it('saut : plus loin ; sprint : plus court', () => {
    const avant = [mesure(1, 'broad-jump', 242, 'cm'), mesure(1, 'test-sprint-10m', 1.82, 's')];
    expect(estRecord(mesure(2, 'broad-jump', 248, 'cm'), avant)).toBe(true);
    expect(estRecord(mesure(2, 'broad-jump', 242, 'cm'), avant)).toBe(false);
    expect(estRecord(mesure(2, 'test-sprint-10m', 1.78, 's'), avant)).toBe(true);
    expect(estRecord(mesure(2, 'test-sprint-10m', 1.9, 's'), avant)).toBe(false);
  });

  it('jamais de record : série ratée, porté, tenue', () => {
    expect(typeDeSerie(s(1, 'squat', 100, 5, { failed: true }))).toBeNull();
    expect(typeDeSerie(mesure(1, 'farmer-carry', 25, 'm'))).toBeNull();
    expect(typeDeSerie(mesure(1, 'planche', 45, 's'))).toBeNull(); // tenue, pas un sprint
    const avant = [s(1, 'squat', 100, 5)];
    expect(estRecord(s(2, 'squat', 110, 5, { failed: true }), avant)).toBe(false);
    // Une série ratée d'avant ne sert pas de référence non plus.
    const historique = [s(1, 'squat', 100, 5), s(2, 'squat', 110, 5, { failed: true })];
    expect(estRecord(s(3, 'squat', 105, 5), historique)).toBe(true);
  });

  it('un identifiant = un historique : rien ne fusionne', () => {
    const avant = [s(1, 'mf-developpe-couche-barre', 100, 5)];
    expect(estRecord(s(2, 'bench-press', 120, 5), avant)).toBe(false); // premier passage
  });

  it('ligne ancienne sans unité : l’unité par défaut du mouvement décide', () => {
    const vieux = s(1, 'broad-jump', null, null, { measureValue: 240 });
    const neuf = s(2, 'broad-jump', null, null, { measureValue: 245 });
    expect(estRecord(neuf, [vieux])).toBe(false); // unité inconnue : rien
    expect(estRecord(neuf, [vieux], () => 'cm')).toBe(true);
  });
});

describe('§2 — les records d’une séance et leur phrase', () => {
  it('quatre séries identiques ne font pas quatre records ; seul le meilleur reste', () => {
    const toutes = [
      s(1, 'squat', 100, 5),
      s(2, 'squat', 102.5, 5),
      s(2, 'squat', 102.5, 5),
      s(2, 'squat', 105, 5),
    ];
    const r = recordsDeLaSeance(toutes, 2);
    expect(r).toHaveLength(1);
    expect(libelleRecord(r[0]!)).toBe('105 kg × 5 — jamais fait autant à 5 reps');
  });

  it('les phrases du §2.1', () => {
    const corps = recordsDeLaSeance([s(1, 't', null, 12), s(2, 't', null, 14)], 2);
    expect(libelleRecord(corps[0]!)).toBe('14 reps — ton maximum');
    const saut = recordsDeLaSeance([mesure(1, 'bj', 242, 'cm'), mesure(2, 'bj', 248, 'cm')], 2);
    expect(libelleRecord(saut[0]!)).toBe('248 cm — +6 cm');
    const sprint = recordsDeLaSeance(
      [mesure(1, 'test-sprint-10m', 1.82, 's'), mesure(2, 'test-sprint-10m', 1.78, 's')],
      2,
    );
    expect(libelleRecord(sprint[0]!)).toBe('1,78 s — −0,04 s');
    const test = recordsDeLaSeance(
      [s(1, 'test-squat-1rm', 130, 1), s(2, 'test-squat-1rm', 140, 1)],
      2,
    );
    expect(libelleRecord(test[0]!, { test1RM: true })).toBe('1RM 140 kg — +10 kg');
  });
});

describe('§3 — le bilan de fin de séance', () => {
  it('« +2,5 kg », « +1 rep », « = », « −5 kg » contre la séance PRÉCÉDENTE', () => {
    const toutes = [
      s(1, 'a', 100, 5),
      s(1, 'b', 50, 8),
      s(1, 'c', 40, 10),
      s(1, 'd', 80, 5),
      s(2, 'a', 60, 5), // séance précédente = la 2, pas la 1
      s(3, 'a', 62.5, 5),
      s(3, 'b', 50, 9),
      s(3, 'c', 40, 10),
      s(3, 'd', 75, 5),
      s(3, 'nouveau', 20, 12),
    ];
    const c = Object.fromEntries(comparaisonsDeLaSeance(toutes, 3).map((x) => [x.exerciseId, x]));
    expect(c.a).toMatchObject({ ecart: '+2,5 kg', sens: 'mieux' });
    expect(c.b).toMatchObject({ ecart: '+1 rep', sens: 'mieux' });
    expect(c.c).toMatchObject({ ecart: '=', sens: 'egal' });
    expect(c.d).toMatchObject({ ecart: '−5 kg', sens: 'moins' });
    expect(c.nouveau).toBeUndefined(); // jamais fait avant : pas de ligne
  });

  it('« dernière fois » = le MÊME programme seulement ; un autre cycle est signalé', () => {
    // Cycle 1 = POWER, cycles 2 et 3 = MASS CONGESTION ; même identifiant d'exercice.
    const programme = new Map([
      [1, 'power12'],
      [2, 'mass4'],
      [3, 'mass4'],
    ]);
    const memeProgramme = (s: SerieProgres) => programme.get(s.cycleId ?? -1) === 'mass4';
    const power = s(1, 'roman-side-bench', null, 12, { cycleId: 1 });
    const mass = s(5, 'roman-side-bench', null, 10, { cycleId: 3 });
    // Capture de Guillaume (16 décembre) : 1re fois sous MASS → aucune ligne.
    expect(comparaisonsDeLaSeance([power, mass], 5, undefined, memeProgramme)).toEqual([]);
    // Sans filtre, on retomberait sur POWER : c'était le « −2 reps ».
    expect(comparaisonsDeLaSeance([power, mass], 5)[0]).toMatchObject({ ecart: '−2 reps' });
    // Même programme, cycle précédent : la ligne existe ET le dit.
    const avant = s(4, 'roman-side-bench', null, 9, { cycleId: 2, doneAt: power.doneAt + 0.5 });
    expect(
      comparaisonsDeLaSeance([power, avant, mass], 5, undefined, memeProgramme)[0],
    ).toMatchObject({ ecart: '+1 rep', autreCycle: true });
    // Même cycle : rien à signaler.
    const meme = s(4, 'roman-side-bench', null, 9, { cycleId: 3, doneAt: power.doneAt + 0.5 });
    expect(
      comparaisonsDeLaSeance([power, meme, mass], 5, undefined, memeProgramme)[0],
    ).toMatchObject({ autreCycle: false });
  });

  it('sprint : plus court = mieux', () => {
    const c = comparaisonsDeLaSeance(
      [mesure(1, 'test-sprint-10m', 1.82, 's'), mesure(2, 'test-sprint-10m', 1.78, 's')],
      2,
    );
    expect(c[0]).toMatchObject({ ecart: '−0,04 s', sens: 'mieux' });
  });

  it('tonnage : séries chargées seulement, deuxième partie comprise', () => {
    expect(
      tonnage([
        s(1, 'a', 100, 5), // 500
        s(1, 'b', null, 12), // poids du corps : 0
        s(1, 'c', 60, 6, { secondReps: 10, secondKg: 40 }), // 360 + 400
        s(1, 'd', 50, 8, { secondReps: 3, secondKg: null }), // 400 + 150 (même charge)
      ]),
    ).toBe(1810);
  });

  it('le bilan complet', () => {
    const toutes = [s(1, 'squat', 100, 5), s(2, 'squat', 105, 5), s(2, 'squat', 105, 5)];
    const b = bilanDeSeance(toutes, {
      id: 2,
      startedAt: 1_000_000,
      finishedAt: 1_000_000 + 62 * 60000,
      seriesPrevues: 4,
    });
    expect(b).toMatchObject({ dureeMin: 62, seriesValidees: 2, seriesPrevues: 4, tonnageKg: 1050 });
    expect(b.records).toHaveLength(1);
    expect(b.comparaisons[0]).toMatchObject({ ecart: '+5 kg' });
  });

  it('durée inconnue = null, jamais 0', () => {
    expect(bilanDeSeance([], { id: 1, seriesPrevues: null }).dureeMin).toBeNull();
  });
});
