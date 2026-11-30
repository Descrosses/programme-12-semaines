/**
 * `getSession` — le générateur de séances.
 *
 * On vérifie que chaque bloc du programme produit bien la séance décrite dans
 * le .md, et que le feu tricolore modifie réellement la séance (défaut n°4 du
 * prototype).
 */

import { describe, expect, it } from 'vitest';
import { getSession, hasSession, type ResolvedExercise } from './getSession';
import { readiness } from './readiness';
import { EMPTY_CONTEXT, type Occurrence, type SessionContext } from './types';
import type { DayIndex, WeekIndex } from '../data/types';
import { specialSession } from '../data/testSessions';

/** Les 1RM réellement mesurés au combine initial. */
const ONE_RM = {
  'back-squat': 110,
  'bench-press': 115,
  deadlift: 140,
  'weighted-pullup': 45,
  // Jamais mesuré : c'est la base que la colonne §9 supposait quand elle
  // était écrite en kilos. Elle redonne donc les kilos d'origine.
  'push-press': 77.5,
} as const;

/*
 * Le passé d'un utilisateur de test, pas une prescription du programme.
 *
 * Les charges d'accessoires ne sont plus écrites dans les données : elles
 * viennent de ce que l'utilisateur a réellement soulevé. Les règles qui les
 * MODIFIENT — deload à 80 %, readiness orange à −5 %, +10 % en force max —
 * n'ont donc rien à modifier tant qu'aucune séance n'a eu lieu.
 *
 * Ces trois lignes donnent à ces règles de quoi mordre. Semaine 1 : toutes les
 * assertions portent sur des semaines ultérieures, et une séance ne peut pas
 * se référencer elle-même.
 */
/**
 * Une occurrence conforme au plan : charge réelle = charge annoncée.
 *
 * Push Press et RDL ne s'affichent qu'une fois le mouvement soulevé — leur
 * kilo au tableau est une FORME, pas une prescription. Ces deux occurrences
 * posent l'ancre sans décaler quoi que ce soit : réel = plan, décalage nul,
 * donc les semaines suivantes montrent exactement le tableau.
 */
const conforme = (exerciseId: string, week: number, day: number, kg: number): Occurrence => ({
  exerciseId,
  week,
  day: day as Occurrence['day'],
  kg,
  rpe: null,
  plannedKg: kg,
  failed: false,
  targetRPE: null,
  completed: true,
});

const ACCESSOIRES_PASSES: Record<string, Occurrence[]> = {
  rdl: [conforme('rdl', 1, 0, 80)],
  'push-press': [conforme('push-press', 1, 4, 50)],
  'bulgarian-split-squat': [
    {
      exerciseId: 'bulgarian-split-squat',
      week: 1,
      day: 0,
      kg: 18,
      rpe: null,
      plannedKg: null,
      failed: false,
      targetRPE: null,
      completed: true,
    },
  ],
  'hip-thrust': [
    {
      exerciseId: 'hip-thrust',
      week: 1,
      day: 5,
      kg: 100,
      rpe: null,
      plannedKg: null,
      failed: false,
      targetRPE: null,
      completed: true,
    },
  ],
  'incline-db-press': [
    {
      exerciseId: 'incline-db-press',
      week: 1,
      day: 2,
      kg: 30,
      rpe: null,
      plannedKg: null,
      failed: false,
      targetRPE: null,
      completed: true,
    },
  ],
  'chest-supported-row': [
    {
      exerciseId: 'chest-supported-row',
      week: 1,
      day: 2,
      kg: 30,
      rpe: null,
      plannedKg: null,
      failed: false,
      targetRPE: null,
      completed: true,
    },
  ],
};

function ctx(over: Partial<SessionContext> = {}): SessionContext {
  return {
    ...EMPTY_CONTEXT,
    settings: {
      startDate: '2026-01-03',
      broadJumpBaselineCm: 240,
      oneRM: { ...ONE_RM },
      tableauOrigine: false,
    },
    history: ACCESSOIRES_PASSES,
    ...over,
  };
}

function session(week: number, day: number, c: SessionContext = ctx()) {
  const s = getSession(week as WeekIndex, day as DayIndex, c);
  if (!s) throw new Error(`Pas de séance en S${week} jour ${day}`);
  return s;
}

const ids = (ex: ResolvedExercise[]) => ex.map((e) => e.id);
const find = (s: { exercises: ResolvedExercise[] }, id: string) => {
  const ex = s.exercises.find((e) => e.id === id);
  if (!ex) throw new Error(`${id} absent de la séance : ${ids(s.exercises).join(', ')}`);
  return ex;
};

// ---------------------------------------------------------------------------

describe('calendrier des séances', () => {
  it('la semaine 0 porte les cinq jours du combine, mercredi et dimanche exclus', () => {
    expect(hasSession(0, 0)).toBe(true); // lundi
    expect(hasSession(0, 1)).toBe(true); // mardi
    expect(hasSession(0, 3)).toBe(true); // jeudi
    expect(hasSession(0, 4)).toBe(true); // vendredi
    expect(hasSession(0, 5)).toBe(true); // samedi
    expect(hasSession(0, 2)).toBe(false); // mercredi : repos avant le deadlift
    expect(hasSession(0, 6)).toBe(false); // dimanche : repos avant la semaine 1
    expect(getSession(0, 2, ctx())).toBeNull();
  });

  it('la semaine 1 est une semaine pleine', () => {
    expect(hasSession(1, 0)).toBe(true); // lundi
    expect(hasSession(1, 1)).toBe(false); // mardi
    expect(hasSession(1, 3)).toBe(false); // jeudi
  });

  it('le lundi de la semaine 0 ouvre le combine par les sauts et le squat', () => {
    const s = session(0, 0);
    expect(s.title).toContain('sauts, sprints, squat');
    expect(ids(s.exercises)).toEqual([
      'test-broad-jump',
      'test-vertical-jump',
      'test-sprint-10m',
      'test-sprint-20m',
      'test-squat-1rm',
    ]);
  });

  it('le deadlift du jeudi est seul — c’est tout l’intérêt du jour', () => {
    const s = session(0, 3);
    expect(ids(s.exercises)).toEqual(['test-deadlift-1rm']);
    expect(find(s, 'test-deadlift-1rm').ramp?.length).toBe(8);
  });

  it('le mardi teste les tractions lestées, puis le push press', () => {
    /*
     * L'ORDRE EST LA MOITIÉ DU TEST. Les tractions d'abord, parce qu'elles
     * sont prioritaires et qu'une barre poussée au-dessus de la tête avant
     * elles les abîmerait. Le push press ensuite, sur un verrouillage que
     * rien n'a fatigué — c'est tout l'intérêt de ce jour-là.
     */
    expect(ids(session(0, 1).exercises)).toEqual([
      'test-weighted-pullup-1rm',
      'test-push-press-1rm',
    ]);
  });

  it('le push press ne se teste jamais la veille ni le lendemain du bench', () => {
    // Ce qui limite un push press maximal, c'est le verrouillage. Le bench
    // est le seul autre test qui le charge.
    const jour = (id: string) =>
      [0, 1, 2, 3, 4, 5, 6].find((d) => {
        const bp = specialSession(0, d as DayIndex);
        return bp?.slots.some((x) => x.exId === id) ?? false;
      });
    const pp = jour('test-push-press-1rm')!;
    const bench = jour('test-bench-1rm')!;
    expect(Math.abs(pp - bench), 'push press et bench à moins de 48 h').toBeGreaterThanOrEqual(2);
  });

  it('le samedi regroupe les deux tests à l’épuisement, dans un ordre fixe', () => {
    expect(ids(session(0, 5).exercises)).toEqual(['test-strict-pullup-max', 'test-leg-raise-max']);
  });
});

describe('bloc accumulation (S1-3)', () => {
  it('mercredi S1 sort les charges du tableau', () => {
    const s = session(1, 2);
    expect(s.blockName).toBe('Accumulation');
    expect(find(s, 'bench-press').loadLine).toBe('5 × 5 × 85 kg');
    expect(find(s, 'bench-press').restSec).toBe(180);
    expect(find(s, 'bench-press').targetRPE?.label).toBe('RPE 7');
    expect(find(s, 'weighted-pullup').loadLine).toBe('4 × 5 × +20 kg');
  });

  it('lundi S2 : squat 5 × 5 × 82,5 et RDL 3 × 8 × 85', () => {
    const s = session(2, 0);
    expect(find(s, 'back-squat').loadLine).toBe('5 × 5 × 82,5 kg');
    expect(find(s, 'rdl').loadLine).toBe('3 × 8 × 85 kg');
    expect(find(s, 'bulgarian-split-squat').loadLine).toBe('3 × 8 / jambe — 2 × 18 kg');
  });

  it('l’échauffement est une liste cochable, pas un paragraphe', () => {
    const s = session(2, 0);
    expect(s.warmup?.id).toBe('lower');
    expect(s.warmup?.items.length).toBe(7);
    expect(s.warmup?.items[0]).toMatchObject({ id: 'wl-velo', label: 'Vélo' });
  });

  it('le readiness test n’est prévu que les jours jambes', () => {
    expect(session(2, 0).readinessTest).toBe(true); // lundi
    expect(session(2, 2).readinessTest).toBe(false); // mercredi
    expect(session(2, 4).readinessTest).toBe(true); // vendredi
    expect(session(2, 5).readinessTest).toBe(true); // samedi
    expect(session(2, 6).readinessTest).toBe(false); // dimanche
  });
});

describe('bloc force maximale (S5-7) — §8', () => {
  it('les repos passent à 4 min sur squat et deadlift', () => {
    // S5-7 : le Pin Squat tient la place du squat, avec ses 4 min.
    expect(find(session(5, 0), 'pin-squat').restSec).toBe(240);
    expect(find(session(5, 5), 'deadlift').restSec).toBe(240);
    expect(find(session(5, 2), 'bench-press').restSec).toBe(210);
    expect(find(session(5, 2), 'weighted-pullup').restSec).toBe(180);
  });

  it('box jump 4 × 2, Bulgarian 4 × 5 RPE 8, hip thrust 4 × 6', () => {
    const lundi = session(5, 0);
    expect(find(lundi, 'box-jump').sets).toBe(4);
    expect(find(lundi, 'box-jump').work).toMatchObject({ reps: 2 });
    expect(find(lundi, 'bulgarian-split-squat').sets).toBe(4);
    expect(find(lundi, 'bulgarian-split-squat').targetRPE?.label).toBe('RPE 8');
    expect(find(session(5, 5), 'hip-thrust').sets).toBe(4);
  });

  it('les accessoires haut passent à 3 × 6 avec +10 %', () => {
    const row = find(session(5, 2), 'chest-supported-row');
    expect(row.sets).toBe(3);
    expect(row.work).toMatchObject({ reps: 6 });
    expect(row.load.kg).toBe(34); // 30 kg + 10 % = 33, arrondi au pas de 2 kg des haltères
  });

  it('dimanche passe tout à 3 séries et le conditioning à 6 × 20 s / 100 s', () => {
    const s = session(5, 6);
    expect(find(s, 'incline-db-press').sets).toBe(3);
    expect(find(s, 'conditioning').work).toMatchObject({ rounds: 6, easySec: 100 });
  });
});

describe('bloc puissance (S9-11) — contraste', () => {
  it('lundi : pogos et box jumps de début supprimés, contraste sur le squat', () => {
    const s = session(9, 0);
    expect(ids(s.exercises)).not.toContain('pogo-jumps');
    expect(ids(s.exercises)).not.toContain('box-jump');
    const squat = find(s, 'back-squat');
    expect(squat.contrast?.explosive).toBe('box-jump');
    expect(squat.contrast?.restAfterHeavySec).toBe(90);
    expect(squat.loadLine).toBe('4 × 2 × 92,5 kg');
  });

  it('mercredi : contraste bench / plyo push-up, 90 s après le bench (§10)', () => {
    const s = session(9, 2);
    expect(ids(s.exercises)).not.toContain('plyo-push-up');
    expect(find(s, 'bench-press').contrast).toMatchObject({
      explosive: 'plyo-push-up',
      explosiveReps: 3,
      restAfterHeavySec: 90,
    });
  });

  it('samedi : contraste deadlift / broad jump', () => {
    const s = session(9, 5);
    expect(ids(s.exercises)).not.toContain('broad-jump');
    expect(find(s, 'deadlift').contrast?.explosive).toBe('broad-jump');
    expect(find(s, 'nordic-curl').sets).toBe(2);
  });

  it('vendredi : pogos ajoutés, plus de cable row ni de Farmer Carry', () => {
    const s = session(9, 4);
    expect(ids(s.exercises)).toContain('pogo-jumps');
    expect(ids(s.exercises)).not.toContain('explosive-cable-row');
    expect(ids(s.exercises)).not.toContain('farmer-carry');
    /*
     * Le Dead Bug ne disparaît plus du bloc puissance. §8 le supprimait quand
     * le vendredi n'avait qu'un exercice de tronc ; depuis que la Landmine
     * Rotation y vit, le retirer laisserait la séance à un seul. Il reste, en
     * volume réduit.
     */
    expect(find(s, 'dead-bug-cable').loadLine).toBe('2 × 5 / côté');
    // Vendredi plafonné à 3 séries, Push Press et Speed Squat à 4 (Guillaume).
    expect(find(s, 'speed-squat').loadLine).toBe('4 × 2 × 65 kg');
    expect(find(s, 'push-press').sets).toBe(4);
    expect(find(s, 'broad-jump').sets).toBe(3);
    expect(find(s, 'jump-squat-db').loadLine).toBe('3 × 3 — 1 haltère/main, 5-7 % du 1RM squat');
  });

  it('aucune progression automatique : le tableau tient, la vitesse pilote', () => {
    const historique: Occurrence[] = [
      {
        exerciseId: 'back-squat',
        week: 7,
        day: 0,
        kg: 97.5,
        plannedKg: 97.5,
        rpe: 6,
        failed: false,
        targetRPE: { min: 9, max: 9, label: 'RPE 9' },
        completed: true,
      },
    ];
    const s = session(9, 0, ctx({ history: { 'back-squat': historique } }));
    expect(find(s, 'back-squat').suggestion?.case).toBeNull();
    expect(find(s, 'back-squat').load.kg).toBe(92.5);
  });
});

describe('deload (S4) — §8', () => {
  it('les lifts tabulés prennent la valeur du tableau, pas la formule', () => {
    expect(find(session(4, 0), 'back-squat').loadLine).toBe('3 × 3 × 70 kg');
    expect(find(session(4, 5), 'front-squat').loadLine).toBe('2 × 5 × 50 kg');
  });

  it('sauf le RDL, pour qui le programme ÉCRIT la formule', () => {
    /*
     * « Deload : 80 % de la semaine 3 » est écrit noir sur blanc au §8 pour
     * ce mouvement-là, et pour lui seul parmi les lifts tabulés. 80 % de la
     * dernière charge réelle hors deload — 80 kg ici — donne 64, arrondi à
     * 65. Le 72,5 du tableau n'était que 80 % d'un prévisionnel.
     */
    expect(find(session(4, 0), 'rdl').loadLine).toBe('2 × 8 × 65 kg');
  });

  it('les accessoires non tabulés passent à 2 séries et 80 % de la charge réelle', () => {
    const bulgarian = find(session(4, 0), 'bulgarian-split-squat');
    expect(bulgarian.sets).toBe(2);
    expect(bulgarian.load.kg).toBe(14); // 18 × 0,8 = 14,4 → 14 (pas de 2 kg)

    const historique: Occurrence[] = [
      {
        exerciseId: 'hip-thrust',
        week: 3,
        day: 0,
        kg: 120,
        plannedKg: 100,
        rpe: 7,
        failed: false,
        targetRPE: { min: 8, max: 8, label: 'RPE 8' },
        completed: true,
      },
    ];
    const hip = find(session(4, 5, ctx({ history: { 'hip-thrust': historique } })), 'hip-thrust');
    expect(hip.load.kg).toBe(95); // 120 réels × 0,8 = 96 → 95
    expect(hip.sets).toBe(2);
  });

  it('le volume de sauts est divisé par deux', () => {
    const s = session(4, 0);
    expect(find(s, 'pogo-jumps').sets).toBe(2); // 3 → 2
    expect(find(s, 'box-jump').sets).toBe(2); // 4 → 2
    expect(find(session(4, 4), 'broad-jump').sets).toBe(2); // 4 → 2 (vendredi plafonné à 4)
  });

  it('ni Nordic ni conditioning', () => {
    expect(ids(session(4, 5).exercises)).not.toContain('nordic-curl');
    expect(ids(session(4, 6).exercises)).not.toContain('conditioning');
  });

  it('aucune cible au-dessus de RPE 6', () => {
    for (const day of [0, 2, 4, 5, 6]) {
      for (const ex of session(4, day).exercises) {
        if (ex.targetRPE) expect(ex.targetRPE.max, `${ex.id}`).toBeLessThanOrEqual(6);
      }
    }
  });
});

describe('semaine 8 — combine intermédiaire', () => {
  it('samedi : tests d’abord, deadlift et front squat de deload ensuite', () => {
    const s = session(8, 5);
    expect(ids(s.exercises)).toEqual([
      'test-broad-jump',
      'test-vertical-jump',
      'test-sprint-10m',
      'test-sprint-20m',
      'test-strict-pullup-max',
      'deadlift',
      'front-squat',
    ]);
    expect(find(s, 'deadlift').loadLine).toBe('3 × 3 × 97,5 kg');
    expect(find(s, 'front-squat').loadLine).toBe('2 × 4 × 55 kg');
  });

  it('mercredi S8 reste une séance de deload normale', () => {
    expect(find(session(8, 2), 'bench-press').loadLine).toBe('3 × 3 × 82,5 kg');
  });
});

describe('semaine 12 — taper', () => {
  it('lundi accueille le bench et le push press du tableau', () => {
    const s = session(12, 0);
    expect(find(s, 'bench-press').loadLine).toBe('3 × 2 × 82,5 kg');
    // 65 % de 77,5 : la même charge qu'avant, par un autre chemin.
    expect(find(s, 'push-press').loadLine).toBe('3 × 2 × 50 kg');
    expect(find(s, 'back-squat').loadLine).toBe('3 × 2 × 77,5 kg');
  });

  it('mercredi est le test deadlift, et rien d’autre', () => {
    const s = session(12, 2);
    expect(ids(s.exercises)).toEqual(['test-deadlift-1rm']);
  });

  it('calquée sur le combine initial : vendredi tractions lestées puis push press', () => {
    const s = session(12, 4);
    expect(ids(s.exercises)).toEqual([
      'test-weighted-pullup-1rm',
      'test-push-press-1rm',
      'speed-squat',
    ]);
    expect(find(s, 'speed-squat').loadLine).toBe('2 × 2 × 55 kg');
  });

  it('samedi : sauts et sprints, puis squat 1RM (le lundi du combine initial)', () => {
    expect(ids(session(12, 5).exercises)).toEqual([
      'test-broad-jump',
      'test-vertical-jump',
      'test-sprint-10m',
      'test-sprint-20m',
      'test-squat-1rm',
    ]);
  });

  it('dimanche : bench et ab wheel, puis tractions strictes et leg raise', () => {
    expect(ids(session(12, 6).exercises)).toEqual([
      'test-bench-1rm',
      'test-ab-wheel-max',
      'test-strict-pullup-max',
      'test-leg-raise-max',
    ]);
  });

  it('les règles du combine tiennent : tirage à 48 h, push press loin du bench', () => {
    const jourDe = (id: string) =>
      [0, 2, 4, 5, 6].filter((d) => ids(session(12, d as DayIndex).exercises).includes(id));
    // Tirage et préhension : deadlift, tractions lestées, tractions strictes, à 48 h au moins.
    const tirage = ['test-deadlift-1rm', 'test-weighted-pullup-1rm', 'test-strict-pullup-max']
      .map((id) => jourDe(id)[0]!)
      .sort((a, b) => a - b);
    for (let i = 1; i < tirage.length; i++)
      expect(tirage[i]! - tirage[i - 1]!).toBeGreaterThanOrEqual(2);
    // Push press : ni la veille, ni le lendemain, ni le jour du bench.
    const pp = jourDe('test-push-press-1rm')[0]!;
    const bench = jourDe('test-bench-1rm')[0]!;
    expect(Math.abs(pp - bench)).toBeGreaterThanOrEqual(2);
    // Et derrière les tractions lestées, le même jour.
    expect(jourDe('test-weighted-pullup-1rm')[0]).toBe(pp);
  });

  it('le front squat disparaît de la semaine 12 (« — » au tableau)', () => {
    for (const day of [0, 2, 4, 5, 6]) {
      expect(ids(session(12, day).exercises), `jour ${day}`).not.toContain('front-squat');
    }
  });
});

// ---------------------------------------------------------------------------
// §4 — le feu tricolore modifie réellement la séance
// ---------------------------------------------------------------------------

describe('readiness ORANGE', () => {
  const orange = ctx({ readiness: readiness(240, 230) }); // −4,2 %

  it('−5 % sur les gros mouvements, arrondi au 2,5 kg', () => {
    // Back squat en S3 (en S5-7, c'est le Pin Squat, testé juste dessous).
    expect(find(session(3, 0, orange), 'back-squat').load.kg).toBe(
      Math.round((110 * 0.8 * 0.95) / 2.5) * 2.5,
    );
    const s = session(5, 0, orange);
    expect(find(s, 'rdl').load.kg).toBe(85); // 90 × 0,95 = 85,5 → 85
  });

  it('−5 % au Bulgarian, absorbé par le pas de 2 kg', () => {
    /*
     * 20 kg en entrée, pas 18 : la charge vient de l'historique (18 kg en
     * semaine 1) et l'entrée en bloc force maximale la monte de 10 % (§8),
     * 19,8 → 20. Ce +10 % ne s'applique QUE sur une charge réelle ; tant que
     * le programme portait une amorce de 18 kg, il ne se déclenchait jamais
     * et ce test observait un cas qu'aucun utilisateur ne rencontrait.
     *
     * Puis l'orange retire 5 % : 20 × 0,95 = 19, qui retombe sur 20 au pas de
     * 2 kg. C'est le propos du test — une correction plus petite que le pas
     * ne change pas la charge.
     */
    const bulgarian = find(session(5, 0, orange), 'bulgarian-split-squat');
    expect(bulgarian.load.kg).toBe(20);
  });

  it('une série de moins sur les accessoires', () => {
    const vert = session(5, 0);
    const o = session(5, 0, orange);
    expect(find(vert, 'bulgarian-split-squat').sets).toBe(4);
    expect(find(o, 'bulgarian-split-squat').sets).toBe(3);
  });

  it('la séance dit ce qu’elle a changé', () => {
    const s = session(3, 0, orange);
    expect(s.adjustments.some((a) => a.source === 'orange')).toBe(true);
    expect(find(s, 'back-squat').adjustments.some((a) => a.source === 'orange')).toBe(true);
  });

  it('la suggestion de progression est allégée elle aussi', () => {
    const historique: Occurrence[] = [
      {
        exerciseId: 'back-squat',
        week: 2,
        day: 0,
        kg: 82.5,
        plannedKg: 82.5,
        rpe: 3,
        failed: false,
        targetRPE: { min: 7.5, max: 7.5, label: 'RPE 7,5' },
        completed: true,
      },
    ];
    // Back squat en S3 (en S5-7, c'est le Pin Squat ; S9 n'a pas de RPE cible).
    const s = session(
      3,
      0,
      ctx({ readiness: readiness(240, 230), history: { 'back-squat': historique } }),
    );
    const squat = find(s, 'back-squat');
    expect(squat.suggestion?.case).toBe(2);
    // 87,5 + 5 = 92,5, puis −5 % = 87,875 → 87,5
    expect(squat.suggestion?.suggestedKg).toBe(87.5);
  });
});

describe('readiness ROUGE', () => {
  const rouge = ctx({ readiness: readiness(240, 220) }); // −8,3 %

  it('le lift principal devient 3 × 3 à 65 % du 1RM testé', () => {
    const squat = find(session(5, 0, rouge), 'back-squat');
    expect(squat.sets).toBe(3);
    expect(squat.work).toMatchObject({ reps: 3 });
    expect(squat.load.kg).toBe(72.5); // 110 × 0,65 = 71,5 → 72,5
    expect(squat.loadLine).toBe('3 × 3 × 72,5 kg');
    expect(squat.targetRPE).toBeNull();
  });

  it('il ne reste que le lift principal, le tronc et la mobilité', () => {
    expect(ids(session(5, 0, rouge).exercises)).toEqual([
      'back-squat',
      'ab-wheel',
      'roman-side-bench',
    ]);
    /*
     * LE SAMEDI ROUGE GARDE LE DEADLIFT ET LE ROMAN SIDE BENCH.
     *
     * Le feu tricolore garde « le lift principal, le tronc et la mobilité »
     * et fait tomber les MARCHES CHARGÉES. Le Suitcase Carry tombe donc, et
     * le Zercher March tombait déjà pour la même raison avant d'être
     * déprogrammé. Le Roman Side Bench, lui, reste : il est au poids du
     * corps, à l'arrêt, et c'est précisément du tronc.
     *
     * C'est cohérent avec le lundi rouge juste au-dessus, qui garde lui
     * aussi son Ab Wheel et son Roman Side Bench. En revanche les semaines
     * 1 à 4, dont le samedi n'a pour tout tronc qu'un porté, se retrouvent
     * bien au deadlift seul — c'est la ligne suivante, et la différence est
     * voulue : elle vient de ce que ces semaines-là programment, pas d'une
     * exception du feu tricolore.
     */
    expect(ids(session(5, 5, rouge).exercises)).toEqual(['deadlift', 'roman-side-bench']);
    expect(ids(session(3, 5, rouge).exercises)).toEqual(['deadlift']);
    // Plus aucun exercice suspendu : le Copenhagen a été repris et déplacé
    // au vendredi. La mécanique de suspension, elle, reste en place.
    expect(session(5, 5, rouge).suspended).toEqual([]);
  });

  it('aucun mouvement explosif ne survit', () => {
    // Les trois jours jambes, ceux qui portent un readiness test : lundi,
    // vendredi, samedi.
    for (const day of [0, 4, 5]) {
      for (const ex of session(5, day, rouge).exercises) {
        expect(ex.def.explosive, `${ex.id}`).not.toBe(true);
      }
    }
  });

  it('sans 1RM renseigné, l’appli le dit au lieu d’inventer une charge', () => {
    const sansRM = ctx({ readiness: readiness(240, 220) });
    sansRM.settings = { ...sansRM.settings, oneRM: {} };
    const squat = find(session(5, 0, sansRM), 'back-squat');
    expect(squat.load.kg).toBeNull();
    expect(squat.notes.join(' ')).toContain('Renseigne ton 1RM');
  });

  it('aucune suggestion de progression un jour rouge', () => {
    expect(find(session(5, 0, rouge), 'back-squat').suggestion).toBeNull();
  });
});

describe('readiness VERT', () => {
  it('ne change strictement rien', () => {
    const vert = ctx({ readiness: readiness(240, 245) });
    expect(session(5, 0, vert).exercises.map((e) => e.loadLine)).toEqual(
      session(5, 0).exercises.map((e) => e.loadLine),
    );
  });
});

describe('§11 cas 7 — sauts en baisse', () => {
  const decline = ctx({ explosiveDecline: true });

  it('les lifts principaux passent à 3 séries', () => {
    // S5 : c'est le Pin Squat qui porte le lift principal du lundi.
    expect(find(session(5, 0), 'pin-squat').sets).toBe(5);
    expect(find(session(5, 0, decline), 'pin-squat').sets).toBe(3);
  });

  it('le conditioning disparaît', () => {
    expect(ids(session(5, 6).exercises)).toContain('conditioning');
    expect(ids(session(5, 6, decline).exercises)).not.toContain('conditioning');
  });

  it('les accessoires ne sont pas touchés', () => {
    expect(find(session(5, 0, decline), 'bulgarian-split-squat').sets).toBe(4);
  });
});

// ---------------------------------------------------------------------------

describe('robustesse — toutes les séances du programme', () => {
  it('se construisent sans erreur, avec une ligne de charge non vide', () => {
    for (let week = 0; week <= 12; week++) {
      for (const day of [0, 2, 4, 5, 6] as DayIndex[]) {
        if (!hasSession(week as WeekIndex, day)) continue;
        const s = getSession(week as WeekIndex, day, ctx())!;
        expect(s, `S${week} jour ${day}`).not.toBeNull();
        expect(s.exercises.length, `S${week} jour ${day}`).toBeGreaterThan(0);
        for (const ex of s.exercises) {
          expect(ex.loadLine.length, `S${week} j${day} ${ex.id}`).toBeGreaterThan(0);
          expect(ex.restSec, `S${week} j${day} ${ex.id}`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('résistent aux trois états du feu tricolore', () => {
    for (const cm of [245, 230, 215]) {
      const c = ctx({ readiness: readiness(240, cm) });
      for (let week = 1; week <= 12; week++) {
        for (const day of [0, 2, 4, 5, 6] as DayIndex[]) {
          if (!hasSession(week as WeekIndex, day)) continue;
          expect(() => getSession(week as WeekIndex, day, c)).not.toThrow();
        }
      }
    }
  });
});
