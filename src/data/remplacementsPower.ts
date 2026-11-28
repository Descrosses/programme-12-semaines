/**
 * Remplacements d'exercices d'un cycle à l'autre — POWER.
 *
 * Transcription de `regles-remplacements.md` (VALIDÉ par Guillaume le 28
 * novembre), §2 et §3, relue case par case par `remplacementsPower.test.ts` :
 * si ce fichier et le .md divergent, le test tombe.
 *
 * Aucune logique ici (règle du dossier `data/`). Le moteur est dans
 * `engine/remplacementsPower.ts`.
 *
 * Deux noms par remplaçant, et c'est voulu :
 * - `libelle` : la cellule du .md, mot pour mot (« Leg curl allongé, tempo
 *   4-0-1-0 ») ;
 * - `exercice` : le nom sous lequel il est ENREGISTRÉ, celui de la
 *   bibliothèque des planches (`BIBLIOTHEQUE_LIBRE_POWER`, nom ou alias).
 *   Son identifiant (`freeId`) est le même que celui du panneau
 *   « Remplacer » : un remplaçant choisi en fin de cycle et le même mouvement
 *   choisi un jour à la main partagent donc un seul historique de charges.
 *   Le rowing haltère unilatéral « explosif » garde son propre nom (même
 *   planche que la version sur banc, décision de Guillaume, mais pas la même
 *   charge : deux historiques).
 */

export interface Remplacant {
  /** La cellule du .md, sans « (planche ✓) ». */
  libelle: string;
  /** Le nom enregistré : une entrée (nom ou alias) de la bibliothèque des planches. */
  exercice: string;
}

export interface LigneRemplacable {
  /** Identifiant de l'exercice du programme (`EXERCISES`). */
  original: string;
  /** Le titre `###` du tableau qui la porte (§3), mot pour mot. */
  groupe: string;
  /** La colonne « Mouvement du programme », mot pour mot. */
  nom: string;
  /** La colonne « Fonction » (tableau du tronc et des portés seulement). */
  fonction?: string;
  /** La colonne « Jour », mot pour mot. */
  jour: string;
  /** Un ou deux remplaçants, dans l'ordre du .md. « — » = absent. */
  remplacants: readonly Remplacant[];
}

const r = (libelle: string, exercice: string = libelle): Remplacant => ({ libelle, exercice });

/** §3 — les remplaçants proposés, tableau par tableau, dans l'ordre du .md. */
export const REMPLACEMENTS_POWER: readonly LigneRemplacable[] = [
  // Bas du corps
  {
    original: 'bulgarian-split-squat',
    groupe: 'Bas du corps',
    nom: 'Bulgarian Split Squat',
    jour: 'Lundi',
    remplacants: [r('Landmine single leg squat'), r('Fentes arrière haltères')],
  },
  {
    original: 'rdl',
    groupe: 'Bas du corps',
    nom: 'Romanian Deadlift',
    jour: 'Lundi',
    remplacants: [r('RDL haltères'), r('Good morning barre')],
  },
  {
    original: 'hip-thrust',
    groupe: 'Bas du corps',
    nom: 'Hip Thrust',
    jour: 'Samedi',
    remplacants: [r('Glute bridge barre au sol'), r('Pull-through à la poulie basse')],
  },
  {
    original: 'nordic-curl',
    groupe: 'Bas du corps',
    nom: 'Nordic Curl',
    jour: 'Samedi',
    remplacants: [r('Leg curl allongé, tempo 4-0-1-0', 'Leg curl allongé'), r('Glute-ham raise')],
  },
  {
    original: 'single-leg-rdl',
    groupe: 'Bas du corps',
    nom: 'Single-Leg RDL haltère',
    jour: 'Samedi',
    remplacants: [r('RDL en appui décalé haltères'), r('Single-leg RDL au landmine')],
  },
  // Haut du corps — poussée
  {
    original: 'landmine-press-kneeling',
    groupe: 'Haut du corps — poussée',
    nom: 'Landmine Press half-kneeling',
    jour: 'Mercredi',
    remplacants: [r('Landmine press assis'), r('Développé haltère unilatéral à genou')],
  },
  {
    original: 'landmine-press-standing',
    groupe: 'Haut du corps — poussée',
    nom: 'Landmine Press debout',
    jour: 'Dimanche',
    remplacants: [r('Landmine press assis'), r('Développé militaire haltère unilatéral debout')],
  },
  {
    original: 'incline-db-press',
    groupe: 'Haut du corps — poussée',
    nom: 'Incline Dumbbell Press',
    jour: 'Dimanche',
    remplacants: [r('Développé incliné barre'), r('Développé incliné Smith')],
  },
  // Haut du corps — tirage et épaules
  {
    original: 'chest-supported-row',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'Chest-supported Dumbbell Row',
    jour: 'Mercredi',
    remplacants: [r('Rowing buste penché'), r('Rowing machine appui poitrine')],
  },
  {
    original: 'face-pull',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'Face Pull',
    jour: 'Mercredi',
    remplacants: [r('Oiseau penché haltères'), r('Y-raise allongé sur banc incliné')],
  },
  {
    original: 'cable-external-rotation',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'Rotation externe câble',
    jour: 'Mercredi',
    remplacants: [
      r('Rotation externe haltère, allongé sur le côté'),
      r("Rotation externe à l'élastique"),
    ],
  },
  {
    original: 'explosive-cable-row',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'Explosive Cable Row',
    jour: 'Vendredi',
    remplacants: [
      r('Pendlay row, barre repartant du sol', 'Pendlay row'),
      r('Rowing haltère unilatéral explosif'),
    ],
  },
  {
    original: 'neutral-grip-pullup',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'Tractions prise neutre',
    jour: 'Dimanche',
    remplacants: [r('Tirage vertical poulie prise neutre'), r('Tractions supination')],
  },
  {
    original: 'one-arm-cable-row',
    groupe: 'Haut du corps — tirage et épaules',
    nom: 'One-Arm Cable Row',
    jour: 'Dimanche',
    remplacants: [r('Rowing haltère unilatéral sur banc'), r('Rowing unilatéral au landmine')],
  },
  // Tronc et portés — même fonction que l'original
  {
    original: 'ab-wheel',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Ab Wheel',
    fonction: 'Anti-extension',
    jour: 'Lundi',
    remplacants: [r('Rollout barre chargée'), r('Planche sur swiss ball en cercles')],
  },
  {
    original: 'hanging-leg-raise',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Hanging Leg Raise strict',
    fonction: 'Anti-extension',
    jour: 'Dimanche',
    remplacants: [r('Relevé de jambes à la chaise romaine'), r('Reverse crunch sur banc décliné')],
  },
  {
    original: 'dead-bug-cable',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Dead Bug avec câble',
    fonction: 'Anti-extension',
    jour: 'Vendredi',
    remplacants: [r('Dead bug haltère tenu bras tendus'), r('Hollow hold')],
  },
  {
    original: 'pallof-press',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Pallof Press Step-Out',
    fonction: 'Anti-rotation',
    jour: 'Mercredi',
    remplacants: [r('Pallof press, un genou au sol'), r('Pallof isométrique bras tendus')],
  },
  {
    original: 'cable-chop',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Woodchop (poulie, haut → bas)',
    fonction: 'Rotation',
    jour: 'Dimanche',
    remplacants: [r('Lancer rotatif de médecine-ball contre un mur')],
  },
  {
    original: 'landmine-rotation',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Landmine Rotation',
    fonction: 'Rotation',
    jour: 'Vendredi',
    remplacants: [
      r('Câble en rotation horizontale, debout'),
      r('Lancer rotatif de médecine-ball contre un mur'),
    ],
  },
  {
    original: 'roman-side-bench',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Roman Side Bench',
    fonction: 'Flexion latérale',
    jour: 'Lundi, samedi',
    remplacants: [
      r('Side plank avec montée-descente du bassin'),
      r('Side plank pieds sur un banc'),
    ],
  },
  {
    original: 'copenhagen-plank',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Copenhagen Plank dynamique',
    fonction: 'Flexion latérale',
    jour: 'Vendredi',
    remplacants: [
      r('Copenhague plank statique', 'Copenhague plank'),
      r('Side plank genoux fléchis'),
    ],
  },
  {
    original: 'barbell-offset-hold',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Barbell Offset Hold',
    fonction: 'Flexion latérale',
    jour: 'Mercredi',
    remplacants: [r('Suitcase hold kettlebell, statique')],
  },
  {
    original: 'suitcase-carry',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Suitcase Carry',
    fonction: 'Flexion latérale',
    jour: 'Samedi',
    remplacants: [
      r("Marche kettlebell en rack, d'un seul côté"),
      r("Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté"),
    ],
  },
  {
    original: 'farmer-carry',
    groupe: "Tronc et portés — même fonction que l'original",
    nom: 'Farmer Carry',
    fonction: 'Porté symétrique',
    jour: 'Vendredi',
    remplacants: [r('Marche à la trap bar'), r('Marche avec deux kettlebells')],
  },
];

/**
 * §2 — ce qui ne se remplace jamais. Les noms sont ceux du .md, mot pour mot ;
 * l'identifiant est celui du programme. Les tests (S0, S8, S12) et le
 * conditioning sont nommés à part : ce sont des familles, pas des mouvements.
 */
export const JAMAIS_REMPLACABLES: readonly { nom: string; id: string }[] = [
  { nom: 'Back Squat', id: 'back-squat' },
  { nom: 'Pin Squat', id: 'pin-squat' },
  { nom: 'Bench Press', id: 'bench-press' },
  { nom: 'Tractions lestées', id: 'weighted-pullup' },
  { nom: 'Push Press', id: 'push-press' },
  { nom: 'Speed Squat', id: 'speed-squat' },
  { nom: 'Deadlift', id: 'deadlift' },
  { nom: 'Front Squat', id: 'front-squat' },
  { nom: 'Pogo Jumps', id: 'pogo-jumps' },
  { nom: 'Box Jump', id: 'box-jump' },
  { nom: 'Plyo Push-Up', id: 'plyo-push-up' },
  { nom: 'Broad Jump', id: 'broad-jump' },
  { nom: 'Lateral Bound', id: 'lateral-bound' },
  { nom: 'Jump Squat', id: 'jump-squat-db' },
  { nom: 'Hang High Pull', id: 'hang-high-pull' },
];
