/**
 * §12 — Combines, et §8 semaine 12 — Taper + tests.
 *
 * Ces séances ne se déduisent d'aucune trame : elles sont écrites en toutes
 * lettres dans le programme, donc transcrites en toutes lettres ici.
 *
 * COMBINE INITIAL — six jours, semaine 0 (décision de Guillaume, après une
 * première version à trois jours).
 *
 * Le problème de la version à trois jours : elle enchaînait tractions lestées
 * 1RM et tractions strictes max sur deux jours consécutifs, sans récupération
 * de la préhension ni du dos entre deux efforts maximaux.
 *
 * La règle qui a produit la répartition ci-dessous : jamais deux efforts de
 * tirage ou de préhension à moins de 48 h.
 *
 *   lundi    sauts, sprints, SQUAT 1RM
 *   mardi    TRACTIONS LESTÉES 1RM, puis PUSH PRESS 1RM
 *   mercredi repos
 *   jeudi    DEADLIFT 1RM, seul            ← 48 h après les tractions lestées
 *   vendredi BENCH 1RM, ab wheel max
 *   samedi   tractions strictes max, leg raise max  ← 48 h après le deadlift
 *   dimanche repos complet
 *   lundi    début de la semaine 1, à froid
 *
 * Le push press est venu se poser au mardi, derrière les tractions : c'est le
 * seul jour qui ne fatigue pas d'avance son verrouillage. Le raisonnement
 * complet est au-dessus de `COMBINE_MARDI`.
 *
 * Le deadlift est le mieux protégé des quatre : un jour de repos complet la
 * veille. C'est voulu — son 1RM alimente tout le tableau de charges du §9, et
 * l'écart deadlift − squat est le critère central du §13. Le tester bas
 * fausserait douze semaines.
 *
 * LE FARMER CARRY N'EST PLUS TESTÉ (décision de Guillaume). Il mesurait une
 * distance parcourue avec 2 × 40 kg, et cette distance ne décidait de rien :
 * aucune charge du §9 n'en dépendait, aucune séance ne s'y recalait, et le
 * Farmer Carry lui-même sort du programme à partir de la semaine 5. On
 * mesurait donc tous les trois mois un chiffre que personne ne lisait, au
 * prix d'une préhension cramée en fin de combine. L'exercice reste au
 * vendredi des semaines 1-4 : c'est le TEST qui part, pas le mouvement.
 *
 * Le poids de corps ne figure dans AUCUNE de ces séances : §12 demande « une
 * moyenne de 3 matins, à jeun », un relevé fait à la maison sur plusieurs
 * jours. Il se saisit dans Réglages et se reporte dans l'écran Combine.
 */

import {
  attempts,
  bodyweight,
  dbPair,
  maxSet,
  noLoad,
  reps,
  rpe,
  type DayIndex,
  type LiftDuCombine,
  type PalierRelatif,
  type RampStep,
  type SessionBlueprint,
  type Slot,
  type WeekIndex,
} from './types';

// ---------------------------------------------------------------------------
// Paliers de montée de charge (§12, test initial)
// ---------------------------------------------------------------------------

const w = (kg: number, r: number): RampStep => ({ kg, reps: r });
const a = (kg: number, optional = false): RampStep => ({ kg, reps: 1, attempt: true, optional });

/*
 * Deux jeux de paliers, et c'est volontaire.
 *
 * Ceux du test INITIAL sont ceux du §12, transcrits tels quels. Ils avaient été
 * écrits sur des maxima estimés avant le combine — un squat supposé à 140, un
 * deadlift à 130. Ce sont les paliers qui ont réellement été montés ce jour-là :
 * les réécrire après coup reviendrait à réécrire la séance qui a produit les
 * mesures.
 *
 * Ceux du test FINAL sont recalculés sur les maxima MESURÉS. Réutiliser les
 * premiers en semaine 12 ferait monter le squat par 100 / 115 / 130 pour un 1RM
 * mesuré à 110 : trois séries au-dessus du maximum avant le premier essai.
 * C'est ce que faisait l'appli jusqu'ici.
 *
 * Méthode, identique à celle du §9 et du §13 : les mêmes rapports de montée que
 * le §12, appliqués au maximum mesuré, arrondis au 2,5 kg. Les essais vont du
 * record personnel à la cible du §13.
 */

// --- Test initial (§12) — maxima estimés d'avant combine ---------------------

/** « 60×5 / 80×3 / 100×2 / 115×1 / 130×1 / 142,5 / 147,5 si rapide » */
export const RAMP_SQUAT: RampStep[] = [
  w(60, 5),
  w(80, 3),
  w(100, 2),
  w(115, 1),
  w(130, 1),
  a(142.5),
  a(147.5, true),
];

/** « 60×5 / 80×3 / 95×1 / 107,5×1 / 117,5 / 122,5 / 125 » */
export const RAMP_BENCH: RampStep[] = [
  w(60, 5),
  w(80, 3),
  w(95, 1),
  w(107.5, 1),
  a(117.5),
  a(122.5),
  a(125, true),
];

/** « 60×5 / 80×3 / 100×2 / 115×1 / 130×1 / 137,5 / 142,5 / 147,5 selon vitesse » */
export const RAMP_DEADLIFT: RampStep[] = [
  w(60, 5),
  w(80, 3),
  w(100, 2),
  w(115, 1),
  w(130, 1),
  a(137.5),
  a(142.5, true),
  a(147.5, true),
];

/** « +20×3 / +30×1 / +36×1 / +40 / +42,5 » */
export const RAMP_PULLUP: RampStep[] = [
  { kg: 20, reps: 3, added: true },
  { kg: 30, reps: 1, added: true },
  { kg: 36, reps: 1, added: true },
  { kg: 40, reps: 1, added: true, attempt: true },
  { kg: 42.5, reps: 1, added: true, attempt: true, optional: true },
];

/**
 * « 40×5 / 50×3 / 57,5×2 / 65×1 / 72,5×1 / 77,5 / 82,5 / 85 selon le verrou »
 *
 * LE SEUL DES SIX DONT LE MAXIMUM N'A JAMAIS ÉTÉ ESTIMÉ PAR LE PROGRAMME. Le
 * §12 ne testait pas le push press ; la colonne §9 était écrite en kilos
 * absolus, sans jamais dire de quel maximum ils venaient.
 *
 * Point de départ : le rapport push press / bench, qui vaut 0,65 à 0,75 chez
 * à peu près tout le monde. Bench mesuré à 115 → push press autour de 77,5.
 * C'est ce que la colonne §9 supposait sans le dire, et on le vérifie plus
 * loin (voir `mainLiftTable.ts`) : ses douze cases retombent au 2,5 kg près
 * sur les kilos d'origine quand on les applique à 77,5.
 *
 * Le dernier palier d'échauffement est à 93 % du maximum supposé, comme celui
 * du deadlift recalé : un maximum ne se soulève pas à l'échauffement.
 */
export const RAMP_PUSH_PRESS: RampStep[] = [
  w(40, 5),
  w(50, 3),
  w(57.5, 2),
  w(65, 1),
  w(72.5, 1),
  a(77.5),
  a(82.5, true),
  a(85, true),
];

export const RAMPS = {
  'back-squat': RAMP_SQUAT,
  'bench-press': RAMP_BENCH,
  deadlift: RAMP_DEADLIFT,
  'weighted-pullup': RAMP_PULLUP,
  'push-press': RAMP_PUSH_PRESS,
} as const;

// --- Test final (semaine 12) — en % du maximum MESURÉ ----------------------

/*
 * Les paliers du test final sont écrits en POURCENTAGE du 1RM mesuré au
 * combine initial (§12), et convertis en kilos par le moteur
 * (`engine/paliersCombine.ts`), arrondis au 2,5 kg.
 *
 * Ils étaient écrits en kilos, calés sur les maxima de l'auteur (squat 110,
 * bench 115, deadlift 140, tractions +45) : tout le monde montait le squat
 * à 102,5 kg avant son premier essai, et le push press à 72,5 kg. Les % ont
 * été choisis pour redonner EXACTEMENT ces kilos-là sur ces maxima-là (un
 * test le vérifie) : le combine de l'auteur ne change pas d'un kilo.
 *
 * Même méthode qu'avant : les rapports de montée du test initial, un
 * dernier échauffement sous 95 % (un maximum ne se soulève pas à
 * l'échauffement), un premier essai au-dessus du record, un dernier qui
 * atteint la cible du §13.
 */

/** Les 1RM du combine initial DE L'AUTEUR : l'exemple du §12, qui vérifie les %. */
export const MESURES_COMBINE = {
  'back-squat': 110,
  'bench-press': 115,
  deadlift: 140,
  'weighted-pullup': 45,
} as const;

const p = (pct: number, r: number): PalierRelatif => ({ pct, reps: r });
const e = (pct: number, optional = false): PalierRelatif => ({
  pct,
  reps: 1,
  attempt: true,
  ...(optional ? { optional: true } : {}),
});
const lest = (x: PalierRelatif): PalierRelatif => ({ ...x, added: true });

/**
 * « 43 %×5 / 57 %×3 / 70 %×2 / 82 %×1 / 93 %×1, puis essais 102 / 107 / 111 % »
 *
 * La push press n'avait pas de paliers recalés : son maximum n'était jamais
 * mesuré. Le combine initial le mesure désormais (§12) : il est recalé comme
 * les autres, sur les rapports de montée de son test initial (52 / 74 / 93 %
 * puis 102 / 106 / 110 %), ses deux derniers essais restant facultatifs.
 */
export const PALIERS_S12: Readonly<Record<LiftDuCombine, readonly PalierRelatif[]>> = {
  'back-squat': [
    p(43, 5),
    p(57, 3),
    p(70, 2),
    p(82, 1),
    p(93, 1),
    e(102),
    e(107, true),
    e(111, true),
  ],
  'bench-press': [p(50, 5), p(67, 3), p(78, 1), p(89, 1), e(102), e(104, true), e(106, true)],
  deadlift: [p(46, 5), p(61, 3), p(77, 2), p(89, 1), p(93, 1), e(105), e(111, true), e(116, true)],
  'weighted-pullup': [p(44, 3), p(67, 1), p(89, 1), e(105), e(111, true), e(117, true)].map(lest),
  'push-press': [p(52, 5), p(74, 2), p(93, 1), e(102), e(106, true), e(110, true)],
};

// ---------------------------------------------------------------------------

const t = (exId: string, work: Slot['work'], restSec: number, note?: string): Slot => ({
  exId,
  sets: 1,
  work,
  load: noLoad(),
  targetRPE: null,
  restSec,
  ...(note ? { note } : {}),
});

const oneRM = (exId: string, ramp: RampStep[], note?: string): Slot => ({
  exId,
  sets: 1,
  work: attempts(ramp.filter((r) => r.attempt).length),
  load: noLoad(),
  targetRPE: null,
  restSec: 300,
  ramp,
  ...(note ? { note } : {}),
});

/** Un test 1RM de la semaine 12 : paliers en % du maximum mesuré. */
const oneRMS12 = (exId: string, lift: LiftDuCombine, note?: string): Slot => ({
  exId,
  sets: 1,
  work: attempts(PALIERS_S12[lift].filter((r) => r.attempt).length),
  load: noLoad(),
  targetRPE: null,
  restSec: 300,
  paliers: { lift, liste: PALIERS_S12[lift] },
  ...(note ? { note } : {}),
});

const fromTable = (exId: string, liftId: Slot['liftId'], restSec: number, note?: string): Slot => ({
  exId,
  liftId,
  sets: 0,
  work: reps(0),
  load: noLoad(),
  targetRPE: null,
  restSec,
  ...(note ? { note } : {}),
});

// ---------------------------------------------------------------------------
// Semaine 0 — combine initial, cinq séances sur six jours
// ---------------------------------------------------------------------------

/** Lundi — le jour qui fixe la référence de readiness pour les 12 semaines. */
const COMBINE_LUNDI: SessionBlueprint = {
  day: 0,
  title: 'Combine initial — sauts, sprints, squat 1RM',
  durationLabel: '65-75 min',
  intensity: 'TEST',
  warmup: 'lower',
  readinessTest: false,
  notes: [
    'Même lieu, mêmes chaussures, même protocole, idéalement même heure — c’est ce qui rendra les trois combines comparables.',
    'Ton meilleur broad jump d’aujourd’hui devient ta référence de readiness pour les 12 semaines.',
    'Sauts et sprints avant le squat : peu fatigants, et ils préparent le système nerveux.',
    'Le poids de corps ne se prend pas ici : c’est une moyenne de 3 matins à jeun, à saisir dans Réglages.',
  ],
  slots: [
    t('test-broad-jump', attempts(3), 180),
    t('test-vertical-jump', attempts(5), 90),
    t('test-sprint-10m', attempts(4), 240, 'Si la surface ne s’y prête pas, saute ce test.'),
    t('test-sprint-20m', attempts(4), 240),
    oneRM('test-squat-1rm', RAMP_SQUAT, '147,5 seulement si 142,5 passe proprement.'),
  ],
};

/**
 * Mardi — tractions lestées, puis push press.
 *
 * ── Pourquoi le push press est ici, et pas ailleurs ───────────────────────
 *
 * Il fallait un jour où rien ne fatigue d'abord le VERROUILLAGE, qui est ce
 * qui limite un push press maximal. Les six jours du combine se lisent alors
 * tout seuls :
 *
 *   lundi    squat 1RM → le passer avant coûterait le squat
 *   mercredi repos, et ce repos protège le deadlift de jeudi (§12)
 *   jeudi    deadlift 1RM, rien d'autre, c'est la règle
 *   vendredi bench 1RM → 24 h avant ou après, le triceps est cuit
 *   samedi   lendemain du bench, même problème
 *
 * Reste le mardi. Une traction lestée maximale charge le dos et les biceps,
 * pas le verrou au-dessus de la tête : le push press passe APRÈS, donc il ne
 * peut pas abîmer le test prioritaire de la journée, et il n'arrive pas
 * lui-même sur des épaules déjà travaillées.
 *
 * Les jambes, elles, sortent du squat 1RM de la veille. C'est assumé : le dip
 * d'un push press est un quart de squat à 77,5 kg pour quelqu'un qui en
 * squatte 110 — la jambe n'est pas ce qui décide, et 24 h suffisent largement
 * pour ça.
 *
 * Conséquence sur la règle des 48 h : le mardi reste un seul jour de
 * préhension. Le push press se tient en front rack, pas dans les doigts.
 */
const COMBINE_MARDI: SessionBlueprint = {
  day: 1,
  title: 'Combine initial — tractions lestées 1RM + push press 1RM',
  durationLabel: '70-90 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: [
    'Deux tests, dans cet ordre : les tractions d’abord, c’est le prioritaire.',
    'Repos 4 min entre les tentatives. Dead hang, menton franchement au-dessus.',
    'Le push press fixe ta colonne du vendredi pour les douze semaines : ne le bâcle pas.',
  ],
  slots: [
    oneRM('test-weighted-pullup-1rm', RAMP_PULLUP),
    oneRM(
      'test-push-press-1rm',
      RAMP_PUSH_PRESS,
      '82,5 et 85 seulement si le 77,5 verrouille vite.',
    ),
  ],
};

/** Jeudi — le lift prioritaire du programme, précédé d'un repos complet. */
const COMBINE_JEUDI: SessionBlueprint = {
  day: 3,
  title: 'Combine initial — deadlift 1RM',
  durationLabel: '55-60 min',
  intensity: 'TEST',
  warmup: 'lower',
  readinessTest: false,
  notes: [
    'Jamais squat et deadlift 1RM le même jour — ici trois jours les séparent.',
    'Le mercredi de repos est là pour ce test : c’est ton 1RM le plus important, il alimente tout le tableau de charges.',
    'Rien d’autre aujourd’hui. Si la barre ralentit franchement, c’est le max.',
  ],
  slots: [oneRM('test-deadlift-1rm', RAMP_DEADLIFT)],
};

/** Vendredi — le bench ne touche ni la préhension ni les lats. */
const COMBINE_VENDREDI: SessionBlueprint = {
  day: 4,
  title: 'Combine initial — bench 1RM + ab wheel',
  durationLabel: '50-60 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: [
    'Le bench ne fatigue ni la préhension ni le dos : il ne compromet pas le test de demain.',
  ],
  slots: [oneRM('test-bench-1rm', RAMP_BENCH), t('test-ab-wheel-max', maxSet(), 0)],
};

/**
 * Samedi — les deux tests « jusqu'à l'épuisement », aucun 1RM.
 *
 * L'ordre est fixe et le même aux trois combines : tractions d'abord, c'est le
 * test prioritaire.
 */
const COMBINE_SAMEDI: SessionBlueprint = {
  day: 5,
  title: 'Combine initial — tractions max, leg raise',
  durationLabel: '15-25 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: [
    '48 h après le deadlift : ta préhension et ton dos sont récupérés.',
    'Ordre imposé, et le même aux trois combines : tractions, puis leg raise.',
    'Demain, repos complet. La semaine 1 démarre lundi, à froid.',
  ],
  slots: [
    t('test-strict-pullup-max', maxSet(), 0, 'Poitrine à la barre.'),
    t('test-leg-raise-max', maxSet(), 0),
  ],
};

// ---------------------------------------------------------------------------
// Semaine 8 — combine intermédiaire (samedi + dimanche), sans 1RM
// ---------------------------------------------------------------------------

/**
 * Ordre décidé avec Guillaume : les tests d'abord, à froid, puis le travail de
 * deload. §8 précise « les lifts restent à 70 % » (au pluriel) : le deadlift ET
 * le front squat du tableau sont donc conservés en fin de séance.
 */
const COMBINE_S8_SAMEDI: SessionBlueprint = {
  day: 5,
  title: 'Combine intermédiaire',
  durationLabel: '40-50 min',
  intensity: 'TEST',
  warmup: 'lower',
  readinessTest: false,
  notes: [
    'Pas de 1RM cette semaine : les tests athlétiques seulement.',
    'Tests d’abord, à froid. Le travail de deload vient après.',
  ],
  slots: [
    t('test-broad-jump', attempts(3), 180),
    t('test-vertical-jump', attempts(5), 90),
    t('test-sprint-10m', attempts(3), 240),
    t('test-sprint-20m', attempts(3), 240),
    t('test-strict-pullup-max', maxSet(), 0),
    fromTable('deadlift', 'deadlift', 180, 'Deload : RPE 5, vitesse de barre.'),
    fromTable('front-squat', 'front-squat', 120, 'Deload : RPE 5.'),
  ],
};

const COMBINE_S8_DIMANCHE: SessionBlueprint = {
  day: 6,
  title: 'Combine intermédiaire (suite) + haut du corps',
  durationLabel: '25-35 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: ['Tests d’abord, puis la séance du dimanche en version deload.'],
  slots: [
    t('test-ab-wheel-max', maxSet(), 0),
    t('test-leg-raise-max', maxSet(), 0),
    {
      exId: 'incline-db-press',
      sets: 2,
      work: reps(8),
      load: dbPair(24),
      targetRPE: rpe(6),
      restSec: 90,
    },
    {
      exId: 'one-arm-cable-row',
      sets: 2,
      work: reps(10, true),
      load: noLoad(),
      targetRPE: rpe(6),
      restSec: 75,
    },
    /*
     * Le Woodchop, et non la Landmine Rotation : depuis que celle-ci vit au
     * vendredi, la programmer ici la ferait apparaître deux fois dans la
     * même semaine — ce que §11 lit mal, et qu'un test du programme
     * interdit explicitement en dehors du Broad Jump.
     */
    {
      exId: 'cable-chop',
      sets: 2,
      work: reps(5, true),
      load: noLoad(),
      targetRPE: rpe(6),
      restSec: 60,
      note: 'Deload : rotation lente et contrôlée, aucune série à l’échec.',
    },
  ],
};

// ---------------------------------------------------------------------------
// Semaine 12 — Taper + combine final (§8)
// ---------------------------------------------------------------------------

/**
 * Seule vraie séance d'entraînement de la semaine 12. Elle absorbe le bench
 * 3×2×85 et le push press 3×2×50 que le tableau §9 prescrit sans leur donner
 * de séance (décision de Guillaume) : mercredi, vendredi, samedi et dimanche
 * restent strictement dédiés aux tests, sans fatigue résiduelle avant un 1RM.
 *
 * Repos : 2 min sur les deux ajouts. §10 donnerait 3 min au bench, mais à
 * RPE ≤ 6 sur 2 reps ça n'a pas de sens d'allonger une séance de taper.
 */
const S12_LUNDI: SessionBlueprint = {
  day: 0,
  title: 'Taper — séance complète légère',
  durationLabel: '45-55 min',
  intensity: 'LÉGER',
  warmup: 'lower',
  readinessTest: true,
  notes: [
    'Semaine de taper. Tu sors frais, pas fatigué. Vitesse de barre, rien de plus.',
    'Seule séance d’entraînement de la semaine : les quatre autres jours sont des tests.',
  ],
  slots: [
    { exId: 'box-jump', sets: 3, work: reps(2), load: noLoad(), targetRPE: null, restSec: 120 },
    fromTable('back-squat', 'back-squat', 180),
    {
      exId: 'bulgarian-split-squat',
      sets: 2,
      work: reps(5, true, 'jambe'),
      load: { kind: 'autoreg', seed: 12, step: 2, as: 'dbPair' },
      targetRPE: rpe(5),
      restSec: 60,
      note: 'Léger.',
    },
    {
      exId: 'ab-wheel',
      sets: 2,
      work: reps(6),
      load: bodyweight(),
      targetRPE: rpe(5),
      restSec: 60,
    },
    fromTable(
      'bench-press',
      'bench-press',
      120,
      'Léger, vitesse de barre. Aucune progression automatique en taper.',
    ),
    fromTable(
      'push-press',
      'push-press',
      120,
      'Léger, vitesse de barre. Aucune progression automatique en taper.',
    ),
  ],
};

const S12_MERCREDI: SessionBlueprint = {
  day: 2,
  title: 'TEST Deadlift 1RM',
  durationLabel: '55-60 min',
  intensity: 'TEST',
  warmup: 'lower',
  readinessTest: false,
  notes: [
    'Rien d’autre aujourd’hui.',
    'Paliers calculés sur ton 1RM du combine initial : au-delà du dernier essai, monte à la sensation et à la vitesse de barre.',
  ],
  slots: [
    oneRMS12('test-deadlift-1rm', 'deadlift', 'Si la barre ralentit franchement, c’est le max.'),
  ],
};

/*
 * Semaine 12 — CALQUÉE SUR LE COMBINE INITIAL (décision de Guillaume, 30
 * novembre, « go S12 calquée sur S0 »). Le §12 exige « même protocole » :
 * chaque séance de test reprend celle du combine initial, dans le même
 * ordre, pour que les deux mesures se comparent.
 *
 *   lundi    taper léger (inchangé)
 *   mercredi DEADLIFT 1RM seul         ← mardi de repos (combine : jeudi)
 *   vendredi TRACTIONS LESTÉES puis PUSH PRESS 1RM   (combine : mardi)
 *   samedi   sauts, sprints, SQUAT 1RM (combine : lundi)
 *   dimanche BENCH 1RM + ab wheel, puis tractions max + leg raise
 *            (combine : vendredi + samedi)
 *
 * Les règles du combine tiennent : tirage et préhension à 48 h d'écart
 * (deadlift mercredi, tractions lestées vendredi, tractions strictes
 * dimanche) ; le push press à 48 h du bench, derrière les tractions
 * lestées. Coût assumé : le squat vient le lendemain du push press — au
 * combine initial, c'est le push press qui venait le lendemain du squat,
 * et le dip n'est qu'un quart de squat.
 */
const S12_VENDREDI: SessionBlueprint = {
  day: 4,
  title: 'TEST Tractions lestées 1RM + Push Press 1RM',
  durationLabel: '75-95 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: [
    'La même séance que le mardi du combine initial : tractions d’abord, c’est le prioritaire.',
    'Paliers calculés sur tes 1RM du combine initial. Push press : au-delà du dernier essai, monte à la sensation et au verrouillage.',
    'Speed squat léger en fin de séance (décision de Guillaume) : il prépare le squat de demain.',
  ],
  slots: [
    oneRMS12(
      'test-weighted-pullup-1rm',
      'weighted-pullup',
      'Repos 4 min. Dead hang, menton franchement au-dessus.',
    ),
    oneRMS12('test-push-press-1rm', 'push-press'),
    fromTable(
      'speed-squat',
      'speed-squat',
      90,
      'Charge légère, juste pour garder la sensation de mouvement.',
    ),
  ],
};

const S12_SAMEDI: SessionBlueprint = {
  day: 5,
  title: 'TESTS sauts, sprints + Back Squat 1RM',
  durationLabel: '65-75 min',
  intensity: 'TEST',
  warmup: 'lower',
  readinessTest: false,
  notes: [
    'La même séance que le lundi du combine initial : mêmes chaussures, même lieu, même ordre.',
    'Sauts et sprints avant le squat : peu fatigants, et ils préparent le système nerveux.',
    'Un squat propre vaut plus qu’un grinder hideux quelques kilos plus haut.',
  ],
  slots: [
    t('test-broad-jump', attempts(3), 180),
    t('test-vertical-jump', attempts(5), 90),
    t('test-sprint-10m', attempts(4), 240, 'Si la surface ne s’y prête pas, saute ce test.'),
    t('test-sprint-20m', attempts(4), 240),
    oneRMS12('test-squat-1rm', 'back-squat'),
  ],
};

const S12_DIMANCHE: SessionBlueprint = {
  day: 6,
  title: 'TEST Bench 1RM + tronc + tractions max',
  durationLabel: '60-70 min',
  intensity: 'TEST',
  warmup: 'upper',
  readinessTest: false,
  notes: [
    'Le vendredi puis le samedi du combine initial, dans cet ordre.',
    '48 h après les tractions lestées : ta préhension est récupérée.',
    'Dernière séance du programme. Note tout.',
  ],
  slots: [
    oneRMS12('test-bench-1rm', 'bench-press'),
    t('test-ab-wheel-max', maxSet(), 0, 'Arrêt à la perte de rétroversion.'),
    t('test-strict-pullup-max', maxSet(), 0, 'Poitrine à la barre.'),
    t('test-leg-raise-max', maxSet(), 0),
  ],
};

// ---------------------------------------------------------------------------

export interface SpecialSession {
  week: WeekIndex;
  day: DayIndex;
  blueprint: SessionBlueprint;
}

export const SPECIAL_SESSIONS: SpecialSession[] = [
  { week: 0, day: 0, blueprint: COMBINE_LUNDI },
  { week: 0, day: 1, blueprint: COMBINE_MARDI },
  { week: 0, day: 3, blueprint: COMBINE_JEUDI },
  { week: 0, day: 4, blueprint: COMBINE_VENDREDI },
  { week: 0, day: 5, blueprint: COMBINE_SAMEDI },
  { week: 8, day: 5, blueprint: COMBINE_S8_SAMEDI },
  { week: 8, day: 6, blueprint: COMBINE_S8_DIMANCHE },
  { week: 12, day: 0, blueprint: S12_LUNDI },
  { week: 12, day: 2, blueprint: S12_MERCREDI },
  { week: 12, day: 4, blueprint: S12_VENDREDI },
  { week: 12, day: 5, blueprint: S12_SAMEDI },
  { week: 12, day: 6, blueprint: S12_DIMANCHE },
];

/** Séance écrite en toutes lettres pour cette case du calendrier, sinon `null`. */
export function specialSession(week: number, day: DayIndex): SessionBlueprint | null {
  return SPECIAL_SESSIONS.find((s) => s.week === week && s.day === day)?.blueprint ?? null;
}

/**
 * Jour de combine ? Sert au rappel de poids de corps sur l'écran Aujourd'hui :
 * la moyenne de 3 matins doit être prête AVANT, pas relevée sur place.
 */
export function isCombineDay(week: number, day: DayIndex): boolean {
  return specialSession(week, day)?.title.startsWith('Combine') ?? false;
}

/** Les mesures relevées à chaque combine (§12), dans l'ordre d'affichage. */
export const COMBINE_METRICS = [
  'test-bodyweight',
  'test-broad-jump',
  'test-vertical-jump',
  'test-sprint-10m',
  'test-sprint-20m',
  'test-squat-1rm',
  'test-bench-1rm',
  'test-deadlift-1rm',
  'test-weighted-pullup-1rm',
  'test-push-press-1rm',
  'test-strict-pullup-max',
  'test-ab-wheel-max',
  'test-leg-raise-max',
] as const;

/** §12 : le combine intermédiaire ne teste aucun 1RM. */
export const COMBINE_S8_METRICS = COMBINE_METRICS.filter((m) => !m.endsWith('-1rm'));

/** §13 — objectifs à 12 semaines, pour l'écran Progression. */
/**
 * §13 — cibles à 12 semaines, transcrites du .md.
 *
 * Les départs sont ceux du COMBINE INITIAL et non les estimations d'avant test.
 * Le squat avait été estimé à 140 pour 110 réels : garder l'ancienne cible de
 * 150-155 kg revenait à demander +40 kg en douze semaines.
 *
 * Chaque cible garde la progression relative que le programme visait, appliquée
 * au vrai départ — squat +7 à +11 %, bench +4 à +6 %, tractions lestées +13 %,
 * deadlift +15 à +19 %.
 */
/**
 * Un objectif de fin de programme.
 *
 * ── Pourquoi deux formes ───────────────────────────────────────────────────
 *
 * Le §13 écrit ses cibles de deux façons, et la différence est fondamentale
 * dès qu'il y a plus d'un utilisateur.
 *
 * Les cibles RELATIVES — « +5 à 8 % de broad jump », « −2 à 4 % sur 10 m » —
 * sont la méthode du programme. Elles valent pour n'importe qui et s'affichent
 * telles quelles.
 *
 * Les cibles ABSOLUES — « 117,5-122,5 kg au squat » — sont la méthode
 * appliquée AUX MAXIMA DE GUILLAUME. Les servir à quelqu'un d'autre n'a aucun
 * sens : un débutant à 70 kg de squat ne vise pas 122,5 kg en douze semaines,
 * et un powerlifter à 200 kg ne vise pas une régression. Seul le GAIN est
 * transposable, et il ne se calcule qu'une fois la performance initiale
 * connue.
 *
 * ── Et quand il n'y a pas de règle ─────────────────────────────────────────
 *
 * `kind: 'aucune'` n'est pas un oubli. Le §13 ne donne pas de cible pour le
 * sprint 20 m, et le poids de corps n'en reçoit plus : une bande 77-80 kg est
 * l'objectif personnel de Guillaume, pas une recommandation de santé qu'on
 * impose à un inconnu. Un objectif qu'on ne sait pas justifier ne s'invente
 * pas — il s'affiche « à définir ».
 */
export type Cible =
  /** Texte du programme, valable pour tout le monde. */
  | { kind: 'relatif'; label: string }
  /**
   * Gain à appliquer à la performance initiale de l'utilisateur.
   *
   * Les bornes viennent des cibles §13 divisées par les maxima que Guillaume
   * a mesurés : 117,5 ÷ 110 et 122,5 ÷ 110 donnent +6,8 % et +11,4 %. Ce ne
   * sont donc pas des nombres inventés, c'est la même méthode exprimée dans
   * la seule unité qui voyage d'un utilisateur à l'autre.
   */
  | { kind: 'gain'; minPct: number; maxPct: number; unite: 'kg' | 'reps'; lest?: boolean }
  /** Aucune cible chiffrable : le programme n'en donne pas. */
  | { kind: 'aucune' };

/*
 * Les gains visés en douze semaines, décidés par Guillaume.
 *
 * ── Pourquoi ils ne sont plus dérivés du §13 ───────────────────────────────
 *
 * Les cibles du §13 n'avaient jamais été pensées en pourcentage. La version
 * d'origine du programme, écrite AVANT le combine, visait le même nombre pour
 * le deadlift et le squat — 150-155 kg pour les deux — parce que l'auteur
 * croyait squatter 140 et tirer 130, et voulait que le second rejoigne le
 * premier. Le « +15 à +19 % » du deadlift n'était que l'arithmétique de cette
 * convergence : 130 → 150.
 *
 * Le combine a inversé la prémisse — deadlift 140, squat 110 — mais le recalage
 * a conservé les pourcentages au lieu de l'intention. Le deadlift traînait
 * donc un objectif de rattrapage d'un squat qui n'existe pas, deux fois plus
 * exigeant que les autres lifts.
 *
 * Ces quatre fourchettes remplacent cette dérive. Elles ne se déduisent plus
 * d'aucun calcul : ce sont les valeurs que Guillaume a fixées pour tous les
 * utilisateurs de l'application.
 */
export const TARGETS_12_WEEKS: Record<string, Cible> = {
  'test-squat-1rm': { kind: 'gain', minPct: 7, maxPct: 11, unite: 'kg' },
  'test-bench-1rm': { kind: 'gain', minPct: 3, maxPct: 6, unite: 'kg' },
  'test-deadlift-1rm': { kind: 'gain', minPct: 4, maxPct: 7, unite: 'kg' },
  /* Le gain porte sur le LEST, pas sur poids de corps + lest. */
  'test-weighted-pullup-1rm': { kind: 'gain', minPct: 3, maxPct: 5, unite: 'kg', lest: true },
  /*
   * Le push press est le seul des six à être mesuré deux fois dans des états
   * différents : frais derrière des tractions au combine initial, derrière un
   * squat 1RM en semaine 12. Le second sera donc un peu bas, et la fourchette
   * en tient compte — 5 à 8 %, soit moins que le squat alors que c'est un
   * mouvement que Guillaume découvre et où les premiers kilos viennent de la
   * technique. C'est une mesure prudente, pas une mesure pessimiste.
   */
  'test-push-press-1rm': { kind: 'gain', minPct: 5, maxPct: 8, unite: 'kg' },
  /*
   * Seul gain encore hérité du §13 : Guillaume n'a pas eu à le revoir, il
   * porte sur un nombre de répétitions et non sur une barre chargée.
   */
  'test-strict-pullup-max': { kind: 'gain', minPct: 11.1, maxPct: 27.8, unite: 'reps' },
  'test-broad-jump': { kind: 'relatif', label: '+5 à 8 %' },
  'test-vertical-jump': { kind: 'relatif', label: '+4 à 6 cm' },
  'test-sprint-10m': { kind: 'relatif', label: '−2 à 4 %' },
  /* Libellé recopié mot pour mot du §13 : « reps », pas « de reps ». */
  'test-ab-wheel-max': { kind: 'relatif', label: '+20-30 % reps' },
  /* Le §13 n'en donne pas. Ne pas confondre avec « pas encore mesuré ». */
  'test-sprint-20m': { kind: 'aucune' },
  'test-bodyweight': { kind: 'aucune' },
};

/**
 * L'objectif affiché pour une mesure, sachant ce que l'utilisateur a fait au
 * combine initial.
 *
 * `null` en entrée — rien de mesuré — donne `null` en sortie : on ne calcule
 * pas un objectif sur une performance qu'on n'a pas. L'écran affiche alors
 * « à définir », et c'est la bonne réponse, pas un pis-aller.
 */
export function cibleFor(id: string, initial: number | null): string | null {
  const c = TARGETS_12_WEEKS[id];
  if (!c || c.kind === 'aucune') return null;
  if (c.kind === 'relatif') return c.label;
  if (initial === null || !Number.isFinite(initial) || initial <= 0) return null;

  const pas = c.unite === 'reps' ? 1 : 2.5;
  const arrondi = (v: number) => Math.round(v / pas) * pas;
  const bas = arrondi(initial * (1 + c.minPct / 100));
  const haut = arrondi(initial * (1 + c.maxPct / 100));
  const signe = c.lest ? '+' : '';
  const unite = c.unite === 'reps' ? '' : ' kg';
  const nb = (v: number) => String(v).replace('.', ',');

  return bas === haut ? `${signe}${nb(bas)}${unite}` : `${signe}${nb(bas)}-${nb(haut)}${unite}`;
}
