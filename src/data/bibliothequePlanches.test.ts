/**
 * La bibliothèque des planches « en attente d'un programme » (Guillaume,
 * 26 novembre : « garde-les dans la bibliothèque dès que ce mouvement fera
 * partie d'un programme ») : Landmine press assis, Wall ball, Copenhague
 * plank, et (27 novembre) Landmine single leg squat puis huit planches du brouillon
 * des remplacements.
 *
 * Ces tests figent :
 * - chaque planche est retrouvée par son NOM et ses ALIAS, casse et accents
 *   mis à part — en remplacement sous POWER comme à l'import d'un programme ;
 * - à l'import, la proposition se fait par nom strict : « Wall ball » trouve sa
 *   planche, « Wall » ne trouve rien ;
 * - une même planche sous plusieurs noms reste UNE planche proposable ;
 * - chaque mouvement a UNE clé désignable par un fichier de liens.
 */
import { describe, expect, it } from 'vitest';
import { ficheLibrePower, freeId } from '../engine/customExercise';
import { proposerFiches } from '../engine/perso/illustrations';
import {
  candidatesNatives,
  clesFichesNatives,
  ficheNative,
} from '../programmes/perso/fichesNatives';

const PLANCHES = [
  ['Landmine press assis', 'power12-landmine-press-assis', ['Seated landmine press']],
  ['Wall ball', 'power12-wall-ball', ['Wall balls']],
  ['Copenhague plank', 'power12-copenhague-plank', ['Copenhagen plank']],
  [
    'Landmine single leg squat',
    'power12-landmine-single-leg-squat',
    ['Landmine single-leg squat', 'Squat unijambiste landmine'],
  ],
  ['Good morning barre', 'power12-good-morning-barre', ['Good morning']],
  ['Fentes arrière haltères', 'power12-fentes-arriere-halteres', ['Dumbbell reverse lunge']],
  ['RDL haltères', 'power12-rdl-halteres', ['Dumbbell RDL']],
  ['Glute bridge barre au sol', 'power12-glute-bridge-barre', ['Pont fessier barre']],
  ['Pull-through à la poulie basse', 'power12-pull-through-poulie', ['Cable pull-through']],
  ['Leg curl allongé', 'power12-leg-curl-allonge', ['Lying leg curl']],
  ['Single-leg RDL au landmine', 'power12-single-leg-rdl-landmine', ['Landmine single leg RDL']],
  [
    'Développé haltère unilatéral à genou',
    'power12-developpe-haltere-genou',
    ['Half-kneeling dumbbell press'],
  ],
  [
    'Rowing haltère unilatéral sur banc',
    'power12-rowing-haltere-banc',
    // Même planche, autres consignes (Guillaume, 28 novembre).
    ['Rowing haltère unilatéral explosif'],
  ],
  ['Y-raise allongé sur banc incliné', 'power12-y-raise-incline', ['Prone Y raise']],
  ['Oiseau penché haltères', 'power12-oiseau-penche-halteres', ['Bent over reverse fly']],
  [
    'Rowing machine appui poitrine',
    'power12-rowing-machine-poitrine',
    ['Chest supported T-bar row'],
  ],
  ['Développé incliné barre', 'power12-developpe-incline-barre', ['Incline bench press']],
  ['Développé incliné Smith', 'power12-developpe-incline-smith', ['Incline Smith press']],
  [
    'Développé militaire haltère unilatéral debout',
    'power12-developpe-militaire-haltere-unilateral',
    ['Single arm dumbbell overhead press'],
  ],
  ['Glute-ham raise', 'power12-glute-ham-raise', ['Glute ham raise', 'GHR']],
  ['Rollout barre chargée', 'power12-rollout-barre', ['Barbell rollout', 'Rollout à la barre']],
  [
    'Planche sur swiss ball en cercles',
    'power12-planche-swiss-ball',
    ['Stir the pot', 'Planche sur swiss ball'],
  ],
  [
    'Dead bug haltère tenu bras tendus',
    'power12-dead-bug-haltere',
    ['Dead bug haltère', 'Dumbbell dead bug'],
  ],
  ['Hollow hold', 'power12-hollow-hold', ['Hollow body hold']],
  ['Pallof press, un genou au sol', 'power12-pallof-un-genou', ['Half-kneeling Pallof press']],
  [
    'Lancer rotatif de médecine-ball contre un mur',
    'power12-lancer-rotatif-mur',
    ['Rotational medicine ball throw', 'Lancer rotatif de médecine-ball'],
  ],
  ['Reverse crunch sur banc décliné', 'power12-reverse-crunch-decline', ['Decline reverse crunch']],
  [
    'Relevé de jambes à la chaise romaine',
    'power12-chaise-romaine',
    ["Captain's chair leg raise", 'Relevé de jambes chaise romaine'],
  ],
  [
    'Pallof isométrique bras tendus',
    'power12-pallof-isometrique',
    ['Pallof hold', 'Pallof press isométrique'],
  ],
  ['RDL en appui décalé haltères', 'power12-rdl-appui-decale', ['Kickstand RDL', 'B-stance RDL']],
  [
    'Tirage vertical poulie prise neutre',
    'power12-tirage-vertical-neutre',
    ['Neutral grip lat pulldown', 'Tirage vertical prise neutre'],
  ],
  ['Tractions supination', 'power12-tractions-supination', ['Chin-up', 'Tractions en supination']],
  [
    'Rowing unilatéral au landmine',
    'power12-rowing-unilateral-landmine',
    ['Single arm landmine row', 'Landmine row unilatéral'],
  ],
  [
    'Câble en rotation horizontale, debout',
    'power12-cable-rotation-horizontale',
    ['Cable horizontal rotation', 'Rotation horizontale au câble'],
  ],
  [
    "Rotation externe à l'élastique",
    'power12-rotation-externe-elastique',
    ['Band external rotation', 'Rotation externe élastique'],
  ],
  [
    'Rotation externe haltère, allongé sur le côté',
    'power12-rotation-externe-allonge',
    ['Side-lying external rotation', 'Rotation externe allongé sur le côté'],
  ],
  ['Pendlay row', 'power12-pendlay-row', ['Pendlay row, barre repartant du sol', 'Rowing Pendlay']],
  [
    'Marche avec deux kettlebells',
    'power12-marche-deux-kettlebells',
    ['Kettlebell farmer carry', 'Farmer carry kettlebells'],
  ],
  ['Marche à la trap bar', 'power12-marche-trap-bar', ['Trap bar carry', 'Trap bar farmer carry']],
  [
    'Side plank avec montée-descente du bassin',
    'power12-side-plank-bassin',
    ['Side plank hip dips', 'Side plank hip dip'],
  ],
  ['Side plank pieds sur un banc', 'power12-side-plank-pieds-banc', ['Feet elevated side plank']],
  [
    'Side plank genoux fléchis',
    'power12-side-plank-genoux',
    ['Kneeling side plank', 'Side plank sur les genoux'],
  ],
  [
    'Suitcase hold kettlebell, statique',
    'power12-suitcase-hold-kettlebell',
    ['Kettlebell suitcase hold', 'Suitcase hold statique'],
  ],
  [
    "Marche kettlebell en rack, d'un seul côté",
    'power12-marche-kettlebell-rack',
    ['Single arm kettlebell rack carry', 'Rack carry unilatéral'],
  ],
  [
    "Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté",
    'power12-marche-kettlebell-au-dessus-tete',
    ['Single arm overhead kettlebell carry', 'Waiter carry'],
  ],
] as const;

describe('bibliothèque : planches gardées pour les programmes à venir', () => {
  it('en remplacement sous POWER : nom, alias, casse et accents', () => {
    for (const [nom, fichier, alias] of PLANCHES) {
      const attendu = `fiches/${fichier}.webp`;
      for (const n of [nom, nom.toUpperCase(), ...alias]) {
        expect(ficheLibrePower(freeId(n)), n).toBe(attendu);
      }
    }
  });

  it('à l’import d’un programme : proposée sous le nom ET sous l’alias, une seule planche', () => {
    const exercices = [
      { id: 'a', nom: 'Landmine press assis' },
      { id: 'b', nom: 'Wall ball' },
      { id: 'c', nom: 'Copenhague plank' },
      { id: 'd', nom: 'Copenhagen plank' },
      { id: 'e', nom: 'Wall' },
      { id: 'f', nom: 'Landmine single leg squat' },
      { id: 'g', nom: 'Squat unijambiste landmine' },
      { id: 'h', nom: 'Landmine squat' },
    ];
    const p = proposerFiches(exercices, new Set(), candidatesNatives());
    const parExercice = Object.fromEntries(
      p.flatMap((x) => x.exercices.map((id) => [id, x.candidate.image])),
    );
    expect(parExercice).toEqual({
      a: 'fiches/power12-landmine-press-assis.webp',
      b: 'fiches/power12-wall-ball.webp',
      c: 'fiches/power12-copenhague-plank.webp',
      d: 'fiches/power12-copenhague-plank.webp',
      f: 'fiches/power12-landmine-single-leg-squat.webp',
      g: 'fiches/power12-landmine-single-leg-squat.webp',
    });
  });

  it('une clé par mouvement, désignable par un fichier de liens', () => {
    for (const [, fichier] of PLANCHES) {
      const cle = `power12-libre:${fichier.replace('power12-', '')}`;
      expect(clesFichesNatives().has(cle), cle).toBe(true);
      expect(ficheNative(cle)).toBe(`fiches/${fichier}.webp`);
    }
  });
});
