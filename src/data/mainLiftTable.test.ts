/**
 * Vérifie que `mainLiftTable.ts` est une transcription exacte du tableau §9.
 *
 * Trois filets :
 *  1. le .md est relu et analysé, puis comparé case par case au tableau typé ;
 *  2. une recopie manuelle du tableau est comparée au .md (si les deux
 *     divergent, c'est ma lecture du programme qui est fausse) ;
 *  3. des vérifications de structure (12 semaines, arrondis, cohérence RPE).
 */

import { describe, expect, it } from 'vitest';
import { parseSection9, type ParsedCell } from './__fixtures__/parseProgramMd';
import { MAIN_LIFT_TABLE, prescriptionFor } from './mainLiftTable';
import { TABLE_LIFTS, type MainLiftId, type WeekPrescription } from './types';

const { headers, rows } = parseSection9();

// ---------------------------------------------------------------------------
// 1. Le tableau du .md, recopié à la main. Sert de garde-fou de lecture.
// ---------------------------------------------------------------------------

const RECOPIE_MANUELLE: string[][] = [
  [
    '1',
    '5×5×70 % – RPE 7',
    '5×5×74 % – RPE 7',
    '4×5×70 % – RPE 7',
    '4×5×44 %',
    '4×3×65 %',
    '3×6×55 %',
    '4×2×55 %',
  ],
  [
    '2',
    '5×5×75 % – RPE 7,5',
    '5×5×76 % – RPE 7,5',
    '4×5×75 % – RPE 7,5',
    '4×5×50 %',
    '4×3×68 %',
    '3×6×55 %',
    '4×2×55 %',
  ],
  [
    '3',
    '5×4×80 % – RPE 8',
    '5×4×78 % – RPE 8',
    '4×4×80 % – RPE 8',
    '4×4×56 %',
    '4×2×71 %',
    '3×6×57 %',
    '4×2×55 %',
  ],
  [
    '4',
    '3×3×64 % – RPE 5',
    '3×3×67 % – RPE 5',
    '3×3×64 % – RPE 5',
    '3×3×22 %',
    '3×3×58 %',
    '2×5×45 %',
    '4×2×50 %',
  ],
  [
    '5',
    '—', // Pin Squat en S5-7 (§8)
    '5×3×83 % – RPE 8',
    '4×3×82 % – RPE 8',
    '4×3×67 %',
    '4×2×71 %',
    '4×5×59 %',
    '4×2×60 %',
  ],
  [
    '6',
    '—', // Pin Squat en S5-7 (§8)
    '4×3×85 % – RPE 8,5',
    '3×3×86 % – RPE 8,5',
    '4×3×72 %',
    '4×2×74 %',
    '4×4×64 %',
    '4×2×60 %',
  ],
  [
    '7',
    '—', // Pin Squat en S5-7 (§8)
    '4×2×89 % – RPE 9',
    '3×2×89 % – RPE 9',
    '4×2×78 %',
    '4×2×77 %',
    '4×4×64 %',
    '4×2×60 %',
  ],
  [
    '8',
    '3×3×70 % – RPE 5',
    '3×3×72 % – RPE 5',
    '3×3×70 % – RPE 5',
    '3×2×33 %',
    '3×2×58 %',
    '2×4×50 %',
    '4×2×50 %',
  ],
  [
    '9',
    '4×2×84 % + contraste',
    '4×2×83 % + contraste',
    '3×2×84 % + contraste',
    '3×3×67 %',
    '4×2×74 %',
    '3×3×64 %',
    '4×2×60 %',
  ],
  [
    '10',
    '4×2×86 % + contraste',
    '4×2×85 % + contraste',
    '3×2×86 % + contraste',
    '3×3×72 %',
    '4×2×77 %',
    '3×3×66 %',
    '4×2×60 %',
  ],
  [
    '11',
    '4×1-2×89 % + contraste',
    '4×1-2×89 % + contraste',
    '3×1-2×89 % + contraste',
    '3×2×78 %',
    '4×2×81 %',
    '3×3×68 %',
    '4×2×60 %',
  ],
  [
    '12',
    '3×2×70 % puis TEST sam',
    '3×2×72 % puis TEST dim',
    'TEST mer',
    'TEST ven',
    '3×2×65 %',
    '—',
    '2×2×50 %',
  ],
];

describe('§9 — lecture du fichier source', () => {
  it('les colonnes sont dans l’ordre attendu', () => {
    expect(headers).toEqual([
      'Sem',
      'Back Squat (lun)',
      'Bench (mer)',
      'Deadlift (sam)',
      'Tractions lestées (mer)',
      'Push Press (ven)',
      'Front Squat (sam)',
      'Speed Squat (ven)',
    ]);
    expect(headers.length - 1).toBe(TABLE_LIFTS.length);
  });

  it('le tableau contient les 12 semaines', () => {
    expect(rows.map((r) => r.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('ma recopie manuelle correspond au fichier, cellule par cellule', () => {
    const duFichier = rows.map((r) => [String(r.week), ...r.cells.map((c) => c.raw)]);
    expect(duFichier).toEqual(RECOPIE_MANUELLE);
  });
});

// ---------------------------------------------------------------------------
// 2. Chaque case du .md vs `mainLiftTable.ts`
// ---------------------------------------------------------------------------

function attendu(cell: ParsedCell, presc: WeekPrescription | null, quoi: string) {
  if (cell.kind === 'absent') {
    expect(presc, `${quoi} devrait être absent`).toBeNull();
    return;
  }

  expect(presc, `${quoi} devrait exister`).not.toBeNull();
  const p = presc!;

  if (cell.kind === 'test') {
    expect(p.isTest, `${quoi} est une semaine de test`).toBe(true);
    expect(p.load, `${quoi} ne doit pas avoir de charge planifiée`).toBeNull();
    return;
  }

  // séries et répétitions
  expect(p.sets, `${quoi} — séries`).toBe(cell.sets);
  expect(p.work.kind).toBe('reps');
  if (p.work.kind === 'reps') {
    expect(p.work.reps, `${quoi} — répétitions`).toEqual(cell.reps);
  }

  // charge
  expect(p.load, `${quoi} — charge`).not.toBeNull();
  const load = p.load!;
  if (cell.pct) {
    /*
     * Une case en pourcentage ne porte PAS de kilo : le kilo se calcule sur le
     * maximum de celui qui s'entraîne. Le `kgOrigine` à côté n'est pas la
     * charge du programme, c'est ce que la case valait quand le tableau était
     * écrit en kilos — il ne sert qu'aux installations qui tournaient déjà
     * dessus, et il est vérifié séparément.
     */
    expect(load.kind, `${quoi} — type de charge`).toBe('pct1RM');
    if (load.kind === 'pct1RM') {
      expect(load.pct, `${quoi} — pourcentage`).toBe(cell.valeur);
    }
  } else {
    /*
     * Une case en kilos est soit une charge telle quelle, soit une FORME —
     * Push Press et RDL, dont le kilo est celui de l'auteur et dont seule la
     * progression est transposable. Dans les deux cas le chiffre du .md doit
     * s'y retrouver : c'est lui qui donne la forme.
     */
    expect(load.kind, `${quoi} — type de charge`).toBe(
      cell.added ? 'added' : cell.forme ? 'forme' : 'barbell',
    );
    if (load.kind === 'added' || load.kind === 'barbell' || load.kind === 'forme') {
      expect(load.kg, `${quoi} — kg`).toBe(cell.valeur);
    }
  }

  // RPE : présent dans la cellule ⇒ cible exacte dans le code
  if (cell.rpe !== null) {
    expect(p.targetRPE, `${quoi} — RPE cible`).not.toBeNull();
    expect(p.targetRPE!.min, `${quoi} — RPE min`).toBe(cell.rpe);
    expect(p.targetRPE!.max, `${quoi} — RPE max`).toBe(cell.rpe);
  }

  // contraste
  expect(Boolean(p.contrast), `${quoi} — contraste`).toBe(cell.contrast);
}

describe('§9 — transcription dans mainLiftTable.ts', () => {
  for (const row of rows) {
    describe(`semaine ${row.week}`, () => {
      TABLE_LIFTS.forEach((lift, col) => {
        const cell = row.cells[col]!;
        it(`${lift} : « ${cell.raw} »`, () => {
          attendu(cell, prescriptionFor(lift, row.week), `S${row.week} ${lift}`);
        });
      });
    });
  }
});

// ---------------------------------------------------------------------------
// 3. Ligne RDL — hors tableau §9, valeurs de §7, §8 et des règles validées
// ---------------------------------------------------------------------------

describe('RDL (hors tableau §9)', () => {
  const attenduRdl: Array<[number, number, number, number] | null> = [
    // [semaine, séries, reps, kg]
    [1, 3, 8, 80],
    [2, 3, 8, 85],
    [3, 3, 8, 90],
    [4, 2, 8, 72.5], // deload : 80 % de 90, arrondi au 2,5
    [5, 3, 6, 90],
    [6, 4, 5, 92.5],
    [7, 4, 5, 95],
    [8, 2, 5, 75], // deload : 80 % de 95, arrondi prudent vers le bas
    [9, 3, 5, 90],
    [10, 3, 5, 90],
    [11, 3, 5, 90],
    null, // absent du taper
  ];

  attenduRdl.forEach((att, i) => {
    const week = i + 1;
    it(`semaine ${week}`, () => {
      const p = prescriptionFor('rdl', week);
      if (att === null) {
        expect(p).toBeNull();
        return;
      }
      const [, sets, r, kg] = att;
      expect(p).not.toBeNull();
      expect(p!.sets).toBe(sets);
      expect(p!.work).toMatchObject({ kind: 'reps', reps: r, perSide: false });
      // Le RDL est une FORME : son kilo donne la progression, pas la charge
      // à mettre sur la barre — il ne s'affiche qu'une fois que l'utilisateur
      // a soulevé le mouvement une première fois.
      expect(p!.load).toMatchObject({ kind: 'forme', kg });
    });
  });

  // « Plafond assumé à 95 kg » était une décision de l'auteur, pour lui
  // (Guillaume, 30 novembre) : plus de plafond, le RPE 7 borne la charge.
  it('S9-11 : aucun plafond en kilos, aucune note en kilos', () => {
    for (const week of [9, 10, 11]) {
      const p = prescriptionFor('rdl', week)!;
      expect(p.load).toMatchObject({ kind: 'forme', kg: 90 });
      expect(p.load).not.toHaveProperty('kgMax');
      expect(JSON.stringify(p)).not.toMatch(/Plafond|95 kg/);
    }
  });
});

// ---------------------------------------------------------------------------
// 4. Structure
// ---------------------------------------------------------------------------

describe('structure du tableau', () => {
  const lifts = Object.keys(MAIN_LIFT_TABLE) as MainLiftId[];

  it('chaque mouvement couvre exactement 12 semaines', () => {
    for (const lift of lifts) {
      expect(MAIN_LIFT_TABLE[lift], lift).toHaveLength(12);
    }
  });

  it('toute charge en barre s’arrondit au pas de 2,5 kg', () => {
    for (const lift of lifts) {
      for (const p of MAIN_LIFT_TABLE[lift]) {
        if (!p?.load) continue;
        if (p.load.kind === 'barbell' || p.load.kind === 'added') {
          expect(p.load.step, `${lift} : pas d’arrondi`).toBe(2.5);
          expect(p.load.kg % 2.5, `${lift} : ${p.load.kg} kg n’est pas un multiple de 2,5`).toBe(0);
        }
      }
    }
  });

  it('aucune cible de RPE incohérente (min ≤ max)', () => {
    for (const lift of lifts) {
      for (const p of MAIN_LIFT_TABLE[lift]) {
        if (!p?.targetRPE) continue;
        expect(p.targetRPE.min).toBeLessThanOrEqual(p.targetRPE.max);
      }
    }
  });

  it('prescriptionFor renvoie null hors des semaines 1-12', () => {
    expect(prescriptionFor('back-squat', 0)).toBeNull();
    expect(prescriptionFor('back-squat', 13)).toBeNull();
  });

  it('toute prescription du tableau a une séance qui l’accueille', () => {
    // Le tableau ne doit jamais prescrire du travail que le calendrier ignore.
    for (const lift of lifts) {
      for (const [i, p] of MAIN_LIFT_TABLE[lift].entries()) {
        expect(p?.unscheduled, `${lift} S${i + 1}`).not.toBe(true);
      }
    }
  });

  /*
   * LA PREUVE QUE LA COLONNE PUSH PRESS N'A PAS CHANGÉ DE CONTENU.
   *
   * Elle est passée des kilos aux pourcentages sur une base lue dans le
   * programme : la semaine 11, « 6 × 2 à RPE 6-7 », vaut 81 % d'un maximum,
   * et 62,5 kg à 81 % donnent 77,5. Si ce raisonnement est juste, alors les
   * douze pourcentages appliqués à 77,5 kg doivent redonner les douze kilos
   * que le programme écrivait — sinon la conversion a inventé quelque chose.
   *
   * Ce test échouera si quelqu'un retouche un pourcentage sans retoucher le
   * kilo d'origine à côté, ou l'inverse.
   */
  it('la colonne Push Press rend les kilos d’origine sur une base de 77,5 kg', () => {
    const BASE = 77.5;
    const ORIGINE = [50, 52.5, 55, 45, 55, 57.5, 60, 45, 57.5, 60, 62.5, 50];

    MAIN_LIFT_TABLE['push-press'].forEach((p, i) => {
      const load = p!.load!;
      expect(load.kind, `S${i + 1}`).toBe('pct1RM');
      if (load.kind !== 'pct1RM') return;

      expect(load.lift, `S${i + 1}`).toBe('push-press');
      // Le kilo d'origine écrit à côté du pourcentage.
      expect(load.kgOrigine, `S${i + 1} — kgOrigine`).toBe(ORIGINE[i]);
      // Et le pourcentage le reproduit, au pas de 2,5 kg.
      const calcule = Math.round((BASE * load.pct) / 100 / 2.5) * 2.5;
      expect(calcule, `S${i + 1} — ${String(load.pct)} % de ${String(BASE)}`).toBe(ORIGINE[i]);
    });
  });

  /*
   * La forme de la colonne, elle non plus, n'a pas bougé : les rapports de
   * semaine à semaine sont ceux que le programme écrivait en kilos.
   */
  it('la colonne Push Press garde sa progression relative d’origine', () => {
    const FORME = [1, 1.05, 1.1, 0.9, 1.1, 1.15, 1.2, 0.9, 1.15, 1.2, 1.25, 1];
    const s1 = (MAIN_LIFT_TABLE['push-press'][0]!.load as { pct: number }).pct;

    MAIN_LIFT_TABLE['push-press'].forEach((p, i) => {
      const pct = (p!.load as { pct: number }).pct;
      /*
       * Tolérance de 2 %. Les douze pourcentages sont arrondis à l'entier, et
       * un demi-point sur 65 fait déjà 0,8 % sur le rapport — la semaine 7
       * tombe à 1,54 %. Plus serré, ce test échouerait sur l'arrondi et non
       * sur une vraie déformation de la colonne ; plus large, il laisserait
       * passer un 2,5 kg d'écart, que l'autre test attrape de toute façon.
       */
      expect(Math.abs(pct / s1 - FORME[i]!), `S${i + 1}`).toBeLessThan(0.02);
    });
  });

  it('les tractions lestées suivent la cible de RPE du bench de la semaine', () => {
    // Décision de Guillaume : même séance, même schéma, donc même cible.
    for (let week = 1; week <= 11; week++) {
      const bench = prescriptionFor('bench-press', week)!.targetRPE;
      const pull = prescriptionFor('weighted-pullup', week)!.targetRPE;
      expect(pull, `S${week}`).toEqual(bench);
    }
  });
});
