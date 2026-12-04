/**
 * La bibliothèque des mouvements : groupes musculaires et muscles de chaque
 * planche de MAJK.
 *
 * Transcription de `regles-bibliotheque-mouvements.md` (VALIDÉ par Guillaume
 * le 4 décembre : groupes, cinq choix du §6, muscles des §4 et §5). Le .md
 * fait foi : `bibliothequeMouvements.test.ts` le relit case par case.
 *
 * - POWER, programme (40 planches) : les muscles NE SONT PAS recopiés ici,
 *   ils viennent de `musclesErreursPower12.ts` (tableau MAJK validé).
 * - MASS (46 planches) : recopiés des planches (« Muscles ciblés »), carré
 *   rouge = principal, tout le reste = secondaire.
 * - POWER, remplaçants (46 planches de `BIBLIOTHEQUE_LIBRE_POWER`) : écrits
 *   par Claude d'après l'anatomie, validés par Guillaume.
 *
 * Aucune logique ici : le rangement par groupe est dans
 * `engine/bibliothequeMouvements.ts`.
 */

/** §2 — les groupes, dans l'ordre de l'écran (choix de l'appli). */
export const GROUPES_MUSCULAIRES = [
  'Pectoraux',
  'Dos',
  'Épaules',
  'Biceps',
  'Triceps',
  'Avant-bras',
  'Abdos & tronc',
  'Fessiers',
  'Quadriceps',
  'Ischios',
  'Adducteurs',
  'Mollets',
] as const;

export type GroupeMusculaire = (typeof GROUPES_MUSCULAIRES)[number];

/**
 * §2 — « Le nom commence par » → groupe(s). Lu dans l'ordre : la première
 * ligne dont le début correspond l'emporte (« Triceps suraux » avant
 * « Triceps »). Un nom absent ne reçoit AUCUN groupe : on ne devine jamais.
 */
export const CORRESPONDANCE_GROUPES: readonly (readonly [string, readonly GroupeMusculaire[]])[] = [
  ['Grand pectoral', ['Pectoraux']],
  ['Grands pectoraux', ['Pectoraux']],
  ['Pectoraux', ['Pectoraux']],
  ['Haut du grand pectoral', ['Pectoraux']],
  ['Grand dorsal', ['Dos']],
  ['Grand rond', ['Dos']],
  ['Rhomboïdes', ['Dos']],
  ['Trapèze', ['Dos']],
  ['Haut du dos', ['Dos']],
  ['Dos', ['Dos']],
  ['Érecteurs du rachis', ['Dos', 'Abdos & tronc']],
  ['Lombaires', ['Dos', 'Abdos & tronc']],
  ['Deltoïde', ['Épaules']],
  ['Épaules', ['Épaules']],
  ['Arrière d’épaules', ['Épaules']],
  ['Infra-épineux', ['Épaules']],
  ['Petit rond', ['Épaules']],
  ['Rotateurs externes', ['Épaules']],
  ['Dentelé', ['Épaules']],
  ['Grand dentelé', ['Épaules']],
  ['Biceps', ['Biceps']],
  ['Brachial', ['Biceps']],
  ['Brachio-radial', ['Avant-bras']],
  ['Avant-bras', ['Avant-bras']],
  ['Triceps suraux', ['Mollets']],
  ['Triceps', ['Triceps']],
  ['Anconé', ['Triceps']],
  ['Grand droit', ['Abdos & tronc']],
  ['Transverse', ['Abdos & tronc']],
  ['Obliques', ['Abdos & tronc']],
  ['Sangle abdominale', ['Abdos & tronc']],
  ['Carré des lombes', ['Abdos & tronc']],
  ['Gainage', ['Abdos & tronc']],
  ['Fléchisseurs de hanche', ['Abdos & tronc']],
  ['Grands fessiers', ['Fessiers']],
  ['Grand fessier', ['Fessiers']],
  ['Moyen fessier', ['Fessiers']],
  ['Moyen et grand fessier', ['Fessiers']],
  ['Fessier moyen', ['Fessiers']],
  ['Fessiers', ['Fessiers']],
  ['Quadriceps', ['Quadriceps']],
  ['Vaste', ['Quadriceps']],
  ['Droit fémoral', ['Quadriceps']],
  ['Ischio-jambiers', ['Ischios']],
  ['Adducteurs', ['Adducteurs']],
  ['Mollets', ['Mollets']],
  ['Tendon d’Achille', ['Mollets']],
  ['Muscles du pied', ['Mollets']],
  ['Muscles stabilisateurs de la cheville', ['Mollets']],
];

/** §2 — noms écrits en entier qui mènent à plusieurs groupes (lus AVANT la table). */
export const NOMS_A_PLUSIEURS_GROUPES: Readonly<Record<string, readonly GroupeMusculaire[]>> = {
  'Jambes (quadriceps, fessiers, ischio-jambiers)': ['Quadriceps', 'Fessiers', 'Ischios'],
  Jambes: ['Quadriceps', 'Fessiers', 'Ischios'],
  'Épaules et bras (tenue de la barre)': ['Épaules'],
  'Épaules et bras (transmission seulement)': ['Épaules'],
};

export interface MusclesPlanche {
  principaux: readonly string[];
  secondaires: readonly string[];
}

export interface PlancheMass extends MusclesPlanche {
  /** Fichier de `public/fiches/`. */
  fichier: string;
  /** La colonne « Fiche » du §4, mot pour mot. */
  nom: string;
}

/** §4 — les 46 planches MASS, dans l'ordre du .md. */
export const PLANCHES_MASS: readonly PlancheMass[] = [
  {
    fichier: 'ab-wheel.webp',
    nom: 'Ab wheel',
    principaux: ['Grand droit'],
    secondaires: ['Obliques', 'Transverse', 'Lombaires'],
  },
  {
    fichier: 'back-extension.webp',
    nom: 'Relevé de buste',
    principaux: ['Lombaires (érecteurs du rachis)'],
    secondaires: ['Fessiers', 'Ischio-jambiers'],
  },
  {
    fichier: 'barbell-bench-press.webp',
    nom: 'Développé couché — barre',
    principaux: ['Pectoraux'],
    secondaires: ['Triceps', 'Épaules (deltoïde antérieur)'],
  },
  {
    fichier: 'barbell-row.webp',
    nom: 'Rowing buste penché — barre',
    principaux: ['Dos (épaisseur)', 'Grand dorsal'],
    secondaires: [],
  },
  {
    fichier: 'barbell-squat.webp',
    nom: 'Squat — barre libre',
    principaux: ['Quadriceps'],
    secondaires: ['Fessiers'],
  },
  {
    fichier: 'bench-dips.webp',
    nom: 'Dips sur banc',
    principaux: ['Triceps (chefs long, latéral, médial)'],
    secondaires: [],
  },
  {
    fichier: 'bench-rear-delt-fly.webp',
    nom: 'Oiseau sur banc incliné',
    principaux: ['Deltoïde postérieur'],
    secondaires: ['Trapèze moyen / inférieur', 'Rhomboïdes'],
  },
  {
    fichier: 'bulgarian-split-squat.webp',
    nom: 'Fentes bulgares',
    principaux: ['Quadriceps'],
    secondaires: ['Fessiers'],
  },
  {
    fichier: 'cable-fly-low-high.webp',
    nom: 'Écarté poulie basse',
    principaux: ['Pectoraux (haut)'],
    secondaires: ['Épaules (deltoïde antérieur)', 'Grand dentelé'],
  },
  {
    fichier: 'cable-pullover.webp',
    nom: 'Pull-over poulie haute',
    principaux: ['Grand dorsal'],
    secondaires: ['Grand rond', 'Grand pectoral', 'Triceps'],
  },
  {
    fichier: 'close-grip-cable-row.webp',
    nom: 'Tirage horizontal prise serrée',
    principaux: ['Grand dorsal'],
    secondaires: ['Grand rond', 'Rhomboïdes', 'Trapèze moyen / inférieur'],
  },
  {
    fichier: 'db-alternating-curl.webp',
    nom: 'Curl haltères alterné',
    principaux: ['Biceps brachial'],
    secondaires: ['Brachial', 'Brachio-radial'],
  },
  {
    fichier: 'db-bench-press.webp',
    nom: 'Développé couché haltères',
    principaux: ['Pectoraux'],
    secondaires: ['Triceps', 'Épaules (deltoïde antérieur)'],
  },
  {
    fichier: 'db-curl.webp',
    nom: 'Curl haltères debout alterné',
    principaux: ['Biceps brachial'],
    secondaires: ['Brachial', 'Brachio-radial'],
  },
  {
    fichier: 'db-fly.webp',
    nom: 'Écarté couché haltères',
    principaux: ['Pectoraux'],
    secondaires: ['Épaules (deltoïde antérieur)', 'Grand dentelé'],
  },
  {
    fichier: 'db-lunge.webp',
    nom: 'Fentes arrière haltères',
    principaux: ['Quadriceps'],
    secondaires: ['Fessiers', 'Ischio-jambiers', 'Adducteurs', 'Mollets'],
  },
  {
    fichier: 'db-lying-triceps-extension.webp',
    nom: 'Extension triceps allongé',
    principaux: ['Triceps'],
    secondaires: ['Anconé'],
  },
  {
    fichier: 'db-pullover.webp',
    nom: 'Pull-over haltère',
    principaux: ['Pectoraux (partie basse et interne)'],
    secondaires: ['Grand dorsal', 'Dentelé antérieur', 'Triceps'],
  },
  {
    fichier: 'db-row-elbow-out.webp',
    nom: 'Rowing bûcheron',
    principaux: ['Trapèze médian'],
    secondaires: ['Rhomboïdes', 'Deltoïde postérieur', 'Grand dorsal', 'Trapèze supérieur'],
  },
  {
    fichier: 'db-shrug.webp',
    nom: 'Shrugs haltères',
    principaux: ['Trapèze supérieur'],
    secondaires: ['Trapèze moyen', 'Trapèze inférieur'],
  },
  {
    fichier: 'ez-curl.webp',
    nom: 'Curl barre EZ',
    principaux: ['Biceps brachial'],
    secondaires: ['Brachial', 'Brachio-radial'],
  },
  {
    fichier: 'ez-skull-crusher.webp',
    nom: 'Barre au front (barre EZ)',
    principaux: ['Triceps (chef long)'],
    secondaires: ['Triceps (chefs latéral et médial)'],
  },
  {
    fichier: 'forward-lunge.webp',
    nom: 'Fentes avant haltères',
    principaux: ['Quadriceps'],
    secondaires: ['Fessiers'],
  },
  {
    fichier: 'front-raise.webp',
    nom: 'Élévations frontales',
    principaux: ['Deltoïde antérieur'],
    secondaires: ['Deltoïde latéral', 'Haut du grand pectoral'],
  },
  {
    fichier: 'incline-db-press.webp',
    nom: 'Développé incliné haltères',
    principaux: ['Pectoraux (haut)'],
    secondaires: ['Épaules (deltoïde antérieur)', 'Triceps'],
  },
  {
    fichier: 'lat-pulldown-cable.webp',
    nom: 'Tirage vertical — poulie',
    principaux: ['Grand dorsal'],
    secondaires: ['Biceps'],
  },
  {
    fichier: 'lat-pulldown-machine.webp',
    nom: 'Tirage vertical — machine guidée',
    principaux: ['Grand dorsal'],
    secondaires: ['Grand rond', 'Rhomboïdes', 'Trapèzes (bas)'],
  },
  {
    fichier: 'lateral-raise.webp',
    nom: 'Élévations latérales',
    principaux: ['Deltoïde latéral'],
    secondaires: ['Deltoïde antérieur', 'Deltoïde postérieur'],
  },
  {
    fichier: 'leg-curl.webp',
    nom: 'Leg curl allongé',
    principaux: ['Ischio-jambiers'],
    secondaires: ['Mollets', 'Grand fessier'],
  },
  {
    fichier: 'leg-extension.webp',
    nom: 'Leg extension',
    principaux: ['Quadriceps'],
    secondaires: ['Vaste externe', 'Vaste interne', 'Vaste intermédiaire', 'Droit fémoral'],
  },
  {
    fichier: 'machine-curl.webp',
    nom: 'Curl machine',
    principaux: ['Biceps brachial'],
    secondaires: ['Brachial', 'Brachio-radial'],
  },
  {
    fichier: 'push-press-barbell.webp',
    nom: 'Push press — barre libre',
    principaux: ['Épaules'],
    secondaires: ['Triceps', 'Jambes'],
  },
  {
    fichier: 'push-press-smith.webp',
    nom: 'Push press — Smith',
    principaux: ['Épaules (deltoïdes)'],
    secondaires: ['Triceps', 'Jambes (quadriceps, fessiers, ischio-jambiers)'],
  },
  {
    fichier: 'reverse-pec-deck.webp',
    nom: 'Oiseau à la machine',
    principaux: ['Deltoïde postérieur'],
    secondaires: ['Trapèze moyen / inférieur', 'Rhomboïdes'],
  },
  {
    fichier: 'roman-side-bench.webp',
    nom: 'Roman side bench',
    principaux: ['Obliques externes'],
    secondaires: ['Obliques internes', 'Transverse', 'Carré des lombes'],
  },
  {
    fichier: 'single-arm-pulldown.webp',
    nom: 'Tirage vertical unilatéral machine',
    principaux: ['Grand dorsal'],
    secondaires: ['Grand rond', 'Biceps brachial', 'Brachial'],
  },
  {
    fichier: 'skull-crusher.webp',
    nom: 'Barre au front (barre droite)',
    principaux: ['Triceps brachial'],
    secondaires: [],
  },
  {
    fichier: 'smith-bench-press.webp',
    nom: 'Développé couché — Smith',
    principaux: ['Pectoraux'],
    secondaires: ['Triceps', 'Épaules (deltoïde antérieur)'],
  },
  {
    fichier: 'smith-incline-press.webp',
    nom: 'Développé incliné Smith',
    principaux: ['Pectoraux (haut)'],
    secondaires: ['Épaules (deltoïde antérieur)', 'Triceps'],
  },
  {
    fichier: 'smith-military-press.webp',
    nom: 'Développé militaire Smith',
    principaux: ['Deltoïde antérieur'],
    secondaires: ['Deltoïde latéral', 'Triceps'],
  },
  {
    fichier: 'smith-squat.webp',
    nom: 'Squat — Smith',
    principaux: ['Quadriceps'],
    secondaires: ['Fessiers', 'Ischio-jambiers', 'Adducteurs'],
  },
  {
    fichier: 'suitcase-hold.webp',
    nom: 'Gainage debout (suitcase hold)',
    principaux: ['Obliques externes'],
    secondaires: ['Gainage (transverse et ligne abdominale)', 'Lombaires'],
  },
  {
    fichier: 'supinated-lat-pulldown.webp',
    nom: 'Tirage vertical supination — poulie',
    principaux: ['Grand dorsal'],
    secondaires: ['Grand rond', 'Biceps brachial', 'Brachial'],
  },
  {
    fichier: 'supinated-machine-pulldown.webp',
    nom: 'Tirage vertical supination — machine',
    principaux: ['Grand dorsal'],
    secondaires: ['Biceps'],
  },
  {
    fichier: 'triceps-pushdown.webp',
    nom: 'Extension triceps poulie',
    principaux: ['Triceps (chef latéral)'],
    secondaires: ['Triceps (chefs long et médial)'],
  },
  {
    fichier: 'wide-cable-row.webp',
    nom: 'Tirage horizontal large — poulie',
    principaux: ['Haut du dos (trapèzes moyens et inférieurs, rhomboïdes)'],
    secondaires: ['Arrière d’épaules (deltoïde postérieur)'],
  },
];

/**
 * §5 — les 46 planches de la bibliothèque des remplaçants POWER, par nom
 * d'entrée de `BIBLIOTHEQUE_LIBRE_POWER`.
 */
export const MUSCLES_REMPLACANTS_POWER: Readonly<Record<string, MusclesPlanche>> = {
  'Rowing buste penché': {
    principaux: ['Grand dorsal', 'Rhomboïdes', 'Trapèzes moyens'],
    secondaires: ['Deltoïdes postérieurs', 'Biceps', 'Érecteurs du rachis'],
  },
  'Landmine press assis': {
    principaux: ['Deltoïde antérieur', 'Triceps'],
    secondaires: ['Grand pectoral (faisceau haut)', 'Dentelé antérieur'],
  },
  'Wall ball': {
    principaux: ['Quadriceps', 'Grands fessiers', 'Deltoïdes'],
    secondaires: ['Triceps', 'Sangle abdominale', 'Mollets'],
  },
  'Copenhague plank': { principaux: ['Adducteurs'], secondaires: ['Obliques', 'Moyen fessier'] },
  'Landmine single leg squat': {
    principaux: ['Quadriceps', 'Grand fessier (jambe d’appui)'],
    secondaires: ['Moyen fessier', 'Adducteurs', 'Obliques'],
  },
  'Good morning barre': {
    principaux: ['Ischio-jambiers', 'Érecteurs du rachis'],
    secondaires: ['Grands fessiers', 'Adducteurs'],
  },
  'Fentes arrière haltères': {
    principaux: ['Quadriceps', 'Grands fessiers'],
    secondaires: ['Adducteurs', 'Ischio-jambiers', 'Moyen fessier'],
  },
  'RDL haltères': {
    principaux: ['Ischio-jambiers', 'Grands fessiers'],
    secondaires: ['Érecteurs du rachis', 'Avant-bras (préhension)'],
  },
  'Glute bridge barre au sol': {
    principaux: ['Grands fessiers'],
    secondaires: ['Ischio-jambiers', 'Moyen fessier'],
  },
  'Pull-through à la poulie basse': {
    principaux: ['Grands fessiers', 'Ischio-jambiers'],
    secondaires: ['Érecteurs du rachis'],
  },
  'Leg curl allongé': { principaux: ['Ischio-jambiers'], secondaires: ['Mollets'] },
  'Single-leg RDL au landmine': {
    principaux: ['Ischio-jambiers', 'Grand fessier (jambe d’appui)'],
    secondaires: ['Moyen fessier', 'Érecteurs du rachis'],
  },
  'Développé haltère unilatéral à genou': {
    principaux: ['Deltoïde antérieur', 'Triceps'],
    secondaires: ['Obliques', 'Dentelé antérieur', 'Sangle abdominale'],
  },
  'Rowing haltère unilatéral sur banc': {
    principaux: ['Grand dorsal', 'Rhomboïdes'],
    secondaires: ['Deltoïde postérieur', 'Biceps', 'Trapèzes moyens'],
  },
  'Y-raise allongé sur banc incliné': {
    principaux: ['Trapèze inférieur', 'Deltoïdes postérieurs'],
    secondaires: ['Rhomboïdes', 'Rotateurs externes (infra-épineux, petit rond)'],
  },
  'Oiseau penché haltères': {
    principaux: ['Deltoïdes postérieurs'],
    secondaires: ['Rhomboïdes', 'Trapèzes moyens'],
  },
  'Rowing machine appui poitrine': {
    principaux: ['Grand dorsal', 'Rhomboïdes', 'Trapèzes moyens'],
    secondaires: ['Deltoïdes postérieurs', 'Biceps'],
  },
  'Développé incliné barre': {
    principaux: ['Grand pectoral (faisceau haut)', 'Deltoïdes antérieurs'],
    secondaires: ['Triceps'],
  },
  'Développé incliné Smith': {
    principaux: ['Grand pectoral (faisceau haut)', 'Deltoïdes antérieurs'],
    secondaires: ['Triceps'],
  },
  'Développé militaire haltère unilatéral debout': {
    principaux: ['Deltoïdes', 'Triceps'],
    secondaires: ['Obliques', 'Trapèzes', 'Sangle abdominale'],
  },
  'Glute-ham raise': {
    principaux: ['Ischio-jambiers'],
    secondaires: ['Grands fessiers', 'Mollets'],
  },
  'Rollout barre chargée': {
    principaux: ['Grand droit de l’abdomen', 'Transverse'],
    secondaires: ['Obliques', 'Grand dorsal', 'Dentelés'],
  },
  'Planche sur swiss ball en cercles': {
    principaux: ['Grand droit de l’abdomen', 'Transverse'],
    secondaires: ['Obliques', 'Épaules (stabilisation)'],
  },
  'Dead bug haltère tenu bras tendus': {
    principaux: ['Transverse', 'Grand droit de l’abdomen'],
    secondaires: ['Obliques', 'Fléchisseurs de hanche'],
  },
  'Hollow hold': {
    principaux: ['Grand droit de l’abdomen', 'Transverse'],
    secondaires: ['Fléchisseurs de hanche', 'Obliques'],
  },
  'Pallof press, un genou au sol': {
    principaux: ['Obliques', 'Transverse (anti-rotation)'],
    secondaires: ['Grand droit', 'Fessiers', 'Épaules (stabilisation)'],
  },
  'Lancer rotatif de médecine-ball contre un mur': {
    principaux: ['Obliques', 'Fessiers (rotation des hanches)'],
    secondaires: ['Transverse', 'Grand dorsal', 'Épaules (bras)'],
  },
  'Reverse crunch sur banc décliné': {
    principaux: ['Grand droit de l’abdomen'],
    secondaires: ['Obliques', 'Fléchisseurs de hanche'],
  },
  'Relevé de jambes à la chaise romaine': {
    principaux: ['Grand droit de l’abdomen', 'Fléchisseurs de hanche'],
    secondaires: ['Obliques'],
  },
  'Pallof isométrique bras tendus': {
    principaux: ['Obliques', 'Transverse (anti-rotation)'],
    secondaires: ['Grand droit', 'Épaules (stabilisation)'],
  },
  'RDL en appui décalé haltères': {
    principaux: ['Ischio-jambiers', 'Grands fessiers'],
    secondaires: ['Érecteurs du rachis', 'Moyen fessier', 'Avant-bras (préhension)'],
  },
  'Tirage vertical poulie prise neutre': {
    principaux: ['Grand dorsal', 'Biceps', 'Brachial'],
    secondaires: ['Rhomboïdes', 'Trapèzes moyens et inférieurs'],
  },
  'Tractions supination': {
    principaux: ['Grand dorsal', 'Biceps'],
    secondaires: ['Brachial', 'Rhomboïdes', 'Avant-bras'],
  },
  'Rowing unilatéral au landmine': {
    principaux: ['Grand dorsal', 'Rhomboïdes'],
    secondaires: ['Deltoïde postérieur', 'Biceps', 'Érecteurs du rachis'],
  },
  'Câble en rotation horizontale, debout': {
    principaux: ['Obliques', 'Transverse'],
    secondaires: ['Fessiers', 'Épaules (stabilisation)'],
  },
  "Rotation externe à l'élastique": {
    principaux: ['Infra-épineux', 'Petit rond (rotateurs externes)'],
    secondaires: ['Deltoïde postérieur'],
  },
  'Rotation externe haltère, allongé sur le côté': {
    principaux: ['Infra-épineux', 'Petit rond (rotateurs externes)'],
    secondaires: ['Deltoïde postérieur'],
  },
  'Pendlay row': {
    principaux: ['Grand dorsal', 'Rhomboïdes', 'Trapèzes moyens'],
    secondaires: ['Deltoïdes postérieurs', 'Biceps', 'Érecteurs du rachis'],
  },
  'Marche avec deux kettlebells': {
    principaux: ['Avant-bras (préhension)', 'Trapèzes'],
    secondaires: ['Sangle abdominale', 'Fessiers', 'Mollets'],
  },
  'Marche à la trap bar': {
    principaux: ['Avant-bras (préhension)', 'Trapèzes'],
    secondaires: ['Sangle abdominale', 'Fessiers', 'Mollets'],
  },
  'Side plank avec montée-descente du bassin': {
    principaux: ['Obliques', 'Carré des lombes'],
    secondaires: ['Moyen fessier', 'Transverse'],
  },
  'Side plank pieds sur un banc': {
    principaux: ['Obliques', 'Carré des lombes'],
    secondaires: ['Moyen fessier', 'Transverse'],
  },
  'Side plank genoux fléchis': {
    principaux: ['Obliques', 'Carré des lombes'],
    secondaires: ['Transverse'],
  },
  'Suitcase hold kettlebell, statique': {
    principaux: ['Obliques', 'Carré des lombes (côté opposé à la charge)'],
    secondaires: ['Avant-bras (préhension)', 'Trapèzes'],
  },
  "Marche kettlebell en rack, d'un seul côté": {
    principaux: ['Obliques', 'Transverse'],
    secondaires: ['Avant-bras (préhension)', 'Épaules (stabilisation)', 'Carré des lombes'],
  },
  "Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté": {
    principaux: ['Obliques', 'Deltoïdes'],
    secondaires: ['Trapèzes', 'Dentelé antérieur', 'Transverse'],
  },
};
