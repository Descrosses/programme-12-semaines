/**
 * Les fiches de mouvement de POWER 12 : quel mouvement montre quelle planche.
 *
 * ── Ce que sont ces fiches ────────────────────────────────────────────────
 *
 * Trente-six planches produites par Guillaume, un athlète dans un même décor,
 * chacune en trois temps : position de départ, contraction ou étirement,
 * position finale (le Broad Jump montre quatre phases sur une image, le
 * Suitcase Carry deux).
 * Contrairement à celles de MASS 4, elles ne portent aucun texte : elles
 * montrent la posture, les consignes restent celles de la carte.
 *
 * Elles sont livrées AVEC l'application, dans `public/fiches/`, et
 * pré-cachées par le même motif que celles de MASS 4 (`vite.config.ts`).
 *
 * ── Pourquoi une table écrite à la main ───────────────────────────────────
 *
 * Même raison que pour MASS 4 : une fiche rattachée au mauvais mouvement ne
 * casse rien et montre un faux geste. Chaque ligne a été vérifiée en
 * regardant la planche, pas son nom de fichier.
 *
 * Le préfixe `power12-` sépare ces fichiers de ceux de MASS 4, qui ont des
 * mouvements homonymes (`ab-wheel.webp`, `roman-side-bench.webp`) mais une
 * autre planche.
 *
 * ── Ce qui n'en a pas ─────────────────────────────────────────────────────
 *
 * Les autres mouvements du catalogue n'ont pas de planche : la carte garde
 * alors son comportement actuel (photo d'ambiance et « Ajouter la fiche
 * technique »). Une fiche déposée par la personne reste prioritaire sur la
 * planche livrée — voir `FicheTechnique.tsx`.
 */

export const FICHES_POWER12: Readonly<Record<string, string>> = {
  // ------------------------------------------------------------ lundi ---
  'back-squat': 'power12-back-squat.webp',
  'pogo-jumps': 'power12-pogo-jumps.webp',
  'box-jump': 'power12-box-jump.webp',
  'bulgarian-split-squat': 'power12-bulgarian-split-squat.webp',
  rdl: 'power12-rdl.webp',
  'ab-wheel': 'power12-ab-wheel.webp',
  'roman-side-bench': 'power12-roman-side-bench.webp',

  // --------------------------------------------------------- mercredi ---
  'plyo-push-up': 'power12-plyo-push-up.webp',
  'bench-press': 'power12-bench-press.webp',
  'weighted-pullup': 'power12-weighted-pullup.webp',
  'landmine-press-kneeling': 'power12-landmine-press-kneeling.webp',
  'chest-supported-row': 'power12-chest-supported-row.webp',
  'face-pull': 'power12-face-pull.webp',
  'pallof-press': 'power12-pallof-press.webp',
  'barbell-offset-hold': 'power12-barbell-offset-hold.webp', // un maintien : une pose, UN disque (voulu)
  'cable-external-rotation': 'power12-cable-external-rotation.webp',

  // --------------------------------------------------------- vendredi ---
  'broad-jump': 'power12-broad-jump.webp', // une image, quatre phases
  'hang-high-pull': 'power12-hang-high-pull.webp',
  'push-press': 'power12-push-press.webp',
  'jump-squat-db': 'power12-jump-squat-db.webp',
  'explosive-cable-row': 'power12-explosive-cable-row.webp', // tirage assis, poulie basse
  'farmer-carry': 'power12-farmer-carry.webp',
  'lateral-bound': 'power12-lateral-bound.webp',
  'dead-bug-cable': 'power12-dead-bug-cable.webp',
  // Planche de Guillaume (28 novembre) : un seul côté, départ → milieu → fin,
  // bras tendus. Six petites marques (chaussettes, short) effacées.
  'landmine-rotation': 'power12-landmine-rotation.webp',

  // ----------------------------------------------------------- samedi ---
  deadlift: 'power12-deadlift.webp',
  'front-squat': 'power12-front-squat.webp',
  'hip-thrust': 'power12-hip-thrust.webp',
  'nordic-curl': 'power12-nordic-curl.webp',
  'single-leg-rdl': 'power12-single-leg-rdl.webp',
  'copenhagen-plank': 'power12-copenhagen-plank.webp',
  'suitcase-carry': 'power12-suitcase-carry.webp', // deux temps

  // ---------------------------------------------------------- dimanche ---
  'incline-db-press': 'power12-incline-db-press.webp',
  'neutral-grip-pullup': 'power12-neutral-grip-pullup.webp',
  'one-arm-cable-row': 'power12-one-arm-cable-row.webp',
  'landmine-press-standing': 'power12-landmine-press-standing.webp',
  'cable-chop': 'power12-cable-chop.webp', // woodchop haut → bas
  'hanging-leg-raise': 'power12-hanging-leg-raise.webp',

  // ---------------------------------------------------------- combiné ---
  // Deux tests du combiné (§12) n'ont aucun mouvement de séance derrière
  // eux : leur planche est la leur, rattachée directement à leur identifiant.
  'test-vertical-jump': 'power12-vertical-jump.webp', // trois temps : impulsion, élan des bras, apex
  'test-strict-pullup-max': 'power12-strict-pullup.webp', // poids de corps, de la suspension au menton
};

/**
 * Les exercices du combiné (§12) portent des identifiants à eux (`test-…`)
 * pour que leur historique reste séparé de celui des séances. Le MOUVEMENT,
 * lui, est le même : « Back Squat 1RM » est un back squat. Cette table dit,
 * pour chaque test, de quel mouvement il emprunte la planche.
 *
 * La planche n'est pas recopiée : le test lit celle du mouvement, donc les
 * deux ne peuvent pas diverger (une planche remplacée suit partout).
 *
 * Deux tests ont leur propre planche (Vertical Jump, Tractions strictes max)
 * et figurent directement dans `FICHES_POWER12`. Pour les tractions strictes,
 * on ne reprend pas la planche des tractions lestées : elle montre une ceinture
 * et un disque de 20 kg, ce n'est pas le geste du test — on ne rattache pas
 * la voisine.
 *
 * Sans planche : Sprint 10 m, Sprint 20 m, Poids de corps (rien à montrer).
 */
export const MOUVEMENT_DU_TEST: Readonly<Record<string, string>> = {
  'test-squat-1rm': 'back-squat',
  'test-bench-1rm': 'bench-press',
  'test-deadlift-1rm': 'deadlift',
  'test-weighted-pullup-1rm': 'weighted-pullup',
  'test-push-press-1rm': 'push-press',
  'test-broad-jump': 'broad-jump',
  'test-ab-wheel-max': 'ab-wheel',
  'test-leg-raise-max': 'hanging-leg-raise',
};

/**
 * Un mouvement de séance qui partage le GESTE d'un autre, et donc sa planche.
 *
 * Le Speed Squat est un back squat — plus léger (≈ 60 %), remontée à vitesse
 * maximale. La planche que Guillaume y avait déposée sur son téléphone était
 * celle du back squat, au pixel près : elle est désormais livrée à tous, sans
 * second fichier (une planche remplacée suit partout).
 */
export const MEME_GESTE: Readonly<Record<string, string>> = {
  'speed-squat': 'back-squat',
};

/**
 * La bibliothèque des exercices LIBRES de POWER : ceux qu'on tape à la main
 * pour remplacer un exercice (« Remplacer cet exercice »). Un nom reconnu —
 * le nom ou un de ses alias, casse et accents ignorés — reçoit sa planche.
 *
 * Décision de Guillaume (22 novembre) : « on étoffe la bibliothèque dès qu'on
 * peut ». Chaque entrée est une planche fournie et vérifiée (geste, matériel,
 * prise) ; elle ne s'affiche que sous un cycle POWER — jamais une image d'une
 * famille chez l'autre.
 */
export interface ExerciceLibre {
  nom: string;
  fichier: string;
  alias?: readonly string[];
}

export const BIBLIOTHEQUE_LIBRE_POWER: readonly ExerciceLibre[] = [
  {
    nom: 'Rowing buste penché',
    fichier: 'power12-rowing-buste-penche.webp', // barre, prise pronation, buste ≈ 45°
    alias: [
      'Rowing barre buste penché',
      'Rowing buste penché barre',
      'Rowing buste penché à la barre',
      'Bent over row',
      'Barbell bent over row',
    ],
  },
  /*
   * Planches fournies par Guillaume le 26 novembre, « garde-les dans la
   * bibliothèque dès que ce mouvement fera partie d'un programme ». Vérifiées
   * à l'œil : geste, matériel, aucun logo NFL (virgule Nike sur les
   * chaussures, comme toutes les planches POWER).
   */
  {
    nom: 'Landmine press assis',
    fichier: 'power12-landmine-press-assis.webp', // assis au sol, jambes tendues, un bras
    alias: ['Landmine press assise', 'Seated landmine press', 'Landmine press seated'],
  },
  {
    nom: 'Wall ball',
    fichier: 'power12-wall-ball.webp', // squat, poussée, lancer vers la cible
    alias: ['Wall balls', 'Wall ball shot', 'Wall ball shots'],
  },
  {
    nom: 'Copenhague plank',
    fichier: 'power12-copenhague-plank.webp', // gainage latéral sur avant-bras, pied sur le banc
    alias: ['Copenhagen plank', 'Copenhague planche', 'Copenhagen planche'],
  },
  /*
   * Planche du 27 novembre (générée par Guillaume d'après des photos du
   * mouvement, qui n'ont servi que de repère). Vérifiée : barre sur le CÔTÉ,
   * avant-bras croisés sur son bout, appui sur la jambe la plus éloignée de
   * la barre, jambe libre côté barre et en l'air, corps penché vers la barre
   * (buste à angle droit avec elle). Marques des chaussettes et du short
   * effacées par retouche locale ; aucun logo NFL.
   */
  {
    nom: 'Landmine single leg squat',
    fichier: 'power12-landmine-single-leg-squat.webp',
    alias: [
      'Landmine single-leg squat',
      'Single leg landmine squat',
      'Squat unijambiste landmine',
      'Squat unijambiste au landmine',
    ],
  },
  /*
   * Huit planches du 27 novembre (Guillaume), générées pour le brouillon des
   * remplacements (`regles-remplacements.md`) et gardées ici en attendant :
   * proposées tout de suite en remplacement sous POWER et à l'import.
   * Vérifiées une à une (geste, matériel) ; virgules Nike effacées sur le
   * good morning, les fentes, le RDL haltères et le glute bridge.
   */
  {
    nom: 'Good morning barre',
    fichier: 'power12-good-morning-barre.webp', // barre sur le haut du dos, charnière de hanche
    alias: ['Good morning', 'Barbell good morning'],
  },
  {
    nom: 'Fentes arrière haltères',
    fichier: 'power12-fentes-arriere-halteres.webp', // un haltère dans chaque main
    alias: ['Fente arrière haltères', 'Reverse lunge haltères', 'Dumbbell reverse lunge'],
  },
  {
    nom: 'RDL haltères',
    fichier: 'power12-rdl-halteres.webp', // haltères le long des cuisses jusqu'aux genoux
    alias: [
      'Romanian deadlift haltères',
      'Soulevé de terre roumain haltères',
      'Dumbbell RDL',
      'Dumbbell romanian deadlift',
    ],
  },
  {
    nom: 'Glute bridge barre au sol',
    fichier: 'power12-glute-bridge-barre.webp', // dos au sol, barre sur les hanches
    alias: ['Glute bridge barre', 'Barbell glute bridge', 'Pont fessier barre'],
  },
  {
    nom: 'Pull-through à la poulie basse',
    fichier: 'power12-pull-through-poulie.webp', // dos à la poulie, corde entre les jambes
    alias: ['Pull-through poulie', 'Cable pull-through', 'Pull through poulie'],
  },
  {
    nom: 'Leg curl allongé',
    fichier: 'power12-leg-curl-allonge.webp', // machine, à plat ventre
    alias: ['Lying leg curl', 'Leg curl couché'],
  },
  {
    nom: 'Single-leg RDL au landmine',
    fichier: 'power12-single-leg-rdl-landmine.webp', // une main sur le bout de la barre, jambe libre tendue derrière
    alias: ['Landmine single leg RDL', 'Landmine single-leg RDL', 'Single leg RDL landmine'],
  },
  {
    nom: 'Développé haltère unilatéral à genou',
    fichier: 'power12-developpe-haltere-genou.webp', // genou au sol du côté du bras qui pousse
    alias: [
      'Half-kneeling dumbbell press',
      'Half kneeling single arm dumbbell press',
      'Développé unilatéral haltère à genou',
    ],
  },
  /*
   * Sept planches du 28 novembre (Guillaume), même usage. Le rowing haltère
   * unilatéral sur banc et sa version explosive partagent UNE planche (« la
   * même fiche, juste pas les mêmes consignes ») : deux noms, donc deux
   * historiques, une image. Le développé incliné Smith n'est pas dans le
   * brouillon des remplacements ; « Développé incliné Smith » existe aussi
   * chez MASS CONGESTION : à l'import, ce nom exact ne propose rien.
   * Marques des chaussettes et des chaussures effacées.
   */
  {
    nom: 'Rowing haltère unilatéral sur banc',
    fichier: 'power12-rowing-haltere-banc.webp', // genou et main sur le banc
    alias: [
      'Rowing haltère unilatéral explosif',
      'Rowing unilatéral haltère',
      'One-arm dumbbell row',
      'Single arm dumbbell row',
    ],
  },
  {
    nom: 'Y-raise allongé sur banc incliné',
    fichier: 'power12-y-raise-incline.webp', // à plat ventre, bras montés en Y
    alias: ['Y-raise', 'Y raise incliné', 'Incline Y raise', 'Prone Y raise'],
  },
  {
    nom: 'Oiseau penché haltères',
    fichier: 'power12-oiseau-penche-halteres.webp', // debout, buste penché, bras ouverts
    alias: ['Oiseau buste penché', 'Bent over reverse fly', 'Reverse fly haltères'],
  },
  {
    nom: 'Rowing machine appui poitrine',
    fichier: 'power12-rowing-machine-poitrine.webp', // T-bar à appui poitrine, disque
    alias: ['Chest supported T-bar row', 'T-bar row appui poitrine', 'Rowing T-bar appui poitrine'],
  },
  {
    nom: 'Développé incliné barre',
    fichier: 'power12-developpe-incline-barre.webp', // barre libre, banc incliné dans un rack
    alias: ['Développé incliné à la barre', 'Incline bench press', 'Incline barbell bench press'],
  },
  {
    nom: 'Développé incliné Smith',
    fichier: 'power12-developpe-incline-smith.webp', // barre guidée
    alias: ['Incline Smith press', 'Smith incline bench press'],
  },
  {
    nom: 'Développé militaire haltère unilatéral debout',
    fichier: 'power12-developpe-militaire-haltere-unilateral.webp', // un bras, debout
    alias: [
      'Développé épaule haltère unilatéral debout',
      'Single arm dumbbell overhead press',
      'One-arm dumbbell shoulder press',
    ],
  },
  /*
   * Glute-ham raise (Guillaume, 28 novembre, 3e essai) : DEUX vignettes, le
   * départ et l'arrivée. Celle du milieu a été retirée : le buste s'y
   * relevait en pliant les hanches, l'erreur même du mouvement (seuls les
   * genoux plient, le corps reste droit des genoux à la tête).
   */
  {
    nom: 'Glute-ham raise',
    fichier: 'power12-glute-ham-raise.webp', // machine GHD, genoux juste derrière le coussin
    alias: ['Glute ham raise', 'GHR'],
  },
  /*
   * Six planches du tronc (Guillaume, 28 novembre), remplaçants du brouillon
   * `regles-remplacements.md`. Icônes des chaussettes effacées.
   * Planche sur swiss ball : les cercles ne se voient pas sur une image
   * fixe, c'est la consigne qui les portera. Pallof : UN GENOU AU SOL
   * (genou intérieur, côté poulie), pas à genoux dressé.
   */
  {
    nom: 'Rollout barre chargée',
    fichier: 'power12-rollout-barre.webp', // à genoux sur un tapis, disques au sol
    alias: ['Barbell rollout', 'Rollout à la barre'],
  },
  {
    nom: 'Planche sur swiss ball en cercles',
    fichier: 'power12-planche-swiss-ball.webp',
    alias: ['Stir the pot', 'Planche sur swiss ball'],
  },
  {
    nom: 'Dead bug haltère tenu bras tendus',
    fichier: 'power12-dead-bug-haltere.webp',
    alias: ['Dead bug haltère', 'Dumbbell dead bug'],
  },
  {
    nom: 'Hollow hold',
    fichier: 'power12-hollow-hold.webp', // 1re vignette = mise en place, allongé
    alias: ['Hollow body hold'],
  },
  {
    nom: 'Pallof press, un genou au sol',
    fichier: 'power12-pallof-un-genou.webp',
    alias: ['Half-kneeling Pallof press'],
  },
  {
    nom: 'Lancer rotatif de médecine-ball contre un mur',
    fichier: 'power12-lancer-rotatif-mur.webp',
    alias: ['Rotational medicine ball throw', 'Lancer rotatif de médecine-ball'],
  },
  /*
   * Deux planches du 28 novembre (soir). Reverse crunch : le bassin
   * s'enroule et décolle du banc en 3e vignette ; les rouleaux de pieds de
   * la 1re vignette manquent ensuite (accepté, le geste est juste).
   * REFUSÉE le même jour : Pallof isométrique bras tendus (bras dans l'axe
   * du câble, buste de profil : plus aucune anti-rotation).
   */
  {
    nom: 'Reverse crunch sur banc décliné',
    fichier: 'power12-reverse-crunch-decline.webp',
    alias: ['Decline reverse crunch'],
  },
  {
    nom: 'Relevé de jambes à la chaise romaine',
    fichier: 'power12-chaise-romaine.webp',
    alias: ["Captain's chair leg raise", 'Relevé de jambes chaise romaine'],
  },
  /*
   * Pallof isométrique, 2e essai (28 novembre) : torse face à l'objectif
   * sur les trois vignettes, bras tendus droit devant le sternum, câble
   * perpendiculaire. Les vignettes 2 et 3 sont la même tenue : c'est voulu.
   */
  {
    nom: 'Pallof isométrique bras tendus',
    fichier: 'power12-pallof-isometrique.webp',
    alias: ['Pallof hold', 'Pallof press isométrique'],
  },
  /*
   * RDL en appui décalé, 2e essai (28 novembre) : le pied arrière sert de
   * béquille (orteils à hauteur du talon avant, talon levé), pas un grand
   * pas en arrière — le 1er essai montrait un RDL en fente. Icônes des
   * chaussettes et logo du short effacés.
   */
  {
    nom: 'RDL en appui décalé haltères',
    fichier: 'power12-rdl-appui-decale.webp',
    alias: ['Kickstand RDL', 'B-stance RDL'],
  },
  /*
   * Deux planches du 28 novembre (soir). Virgules des chaussettes et logo
   * du short effacés ; le « P » de POWER sur le t-shirt et le short reste
   * (la marque de l'appli). L'athlète n'est pas tout à fait celui des
   * autres planches, comme pour le landmine single leg squat.
   */
  {
    nom: 'Tirage vertical poulie prise neutre',
    fichier: 'power12-tirage-vertical-neutre.webp', // poignée en V, assis, cuisses calées
    alias: ['Neutral grip lat pulldown', 'Tirage vertical prise neutre'],
  },
  {
    nom: 'Tractions supination',
    fichier: 'power12-tractions-supination.webp',
    alias: ['Chin-up', 'Tractions en supination'],
  },
  /*
   * Rowing unilatéral au landmine (28 novembre) : demandé comme Meadows row,
   * livré face à l'ancrage, barre dans l'axe du corps. C'est le rowing
   * unilatéral au landmine, juste, pas un Meadows row (qui se fait de
   * côté, la barre perpendiculaire au buste) : rangé sous son vrai nom.
   */
  {
    nom: 'Rowing unilatéral au landmine',
    fichier: 'power12-rowing-unilateral-landmine.webp',
    alias: ['Single arm landmine row', 'Landmine row unilatéral'],
  },
  /*
   * Câble en rotation horizontale (28 novembre, 2e essai) : bras TENDUS sur
   * les trois vignettes, c'est le buste qui tourne, de la poulie au côté
   * opposé. Le 1er essai ramenait les mains au sternum (un développé).
   */
  {
    nom: 'Câble en rotation horizontale, debout',
    fichier: 'power12-cable-rotation-horizontale.webp',
    alias: ['Cable horizontal rotation', 'Rotation horizontale au câble'],
  },
  /*
   * Rotation externe à l'élastique (28 novembre, 2e essai) : élastique
   * attaché du côté OPPOSÉ au bras qui travaille (le 1er essai l'attachait
   * du même côté : c'était une rotation interne), coude collé au flanc sur
   * une serviette roulée, seul l'avant-bras tourne. Refaite le même jour
   * dans le style des autres planches (athlète, salle, lumière), même nom
   * de fichier.
   */
  {
    nom: "Rotation externe à l'élastique",
    fichier: 'power12-rotation-externe-elastique.webp',
    alias: ['Band external rotation', 'Rotation externe élastique'],
  },
  /*
   * Rotation externe haltère allongé sur le côté (28 novembre, 2e essai) :
   * coude posé sur le flanc avec la serviette roulée, seul l'avant-bras
   * monte (le 1er essai décollait le coude). Athlète de la série du RDL en
   * appui décalé.
   */
  {
    nom: 'Rotation externe haltère, allongé sur le côté',
    fichier: 'power12-rotation-externe-allonge.webp',
    alias: ['Side-lying external rotation', 'Rotation externe allongé sur le côté'],
  },
  /*
   * Pendlay row (28 novembre, 4e essai) : buste à 10-13° de l'horizontale
   * sur les trois vignettes (mesuré), seuls les bras bougent ; la barre
   * repart du sol. Les trois premiers essais redressaient le buste au
   * tirage. Virgules des chaussures effacées. Remplacera l'Explosive Cable
   * Row dans POWER CYCLE 2 (décision de Guillaume).
   */
  {
    nom: 'Pendlay row',
    fichier: 'power12-pendlay-row.webp',
    alias: ['Pendlay row, barre repartant du sol', 'Rowing Pendlay'],
  },
  /*
   * Six planches du 28 novembre (soir). Le suitcase hold est livré avec une
   * KETTLEBELL, pas l'haltère du brouillon : rangé sous ce nom. Side planks
   * pieds sur un banc, genoux fléchis et suitcase hold : UNE pose (un
   * maintien), comme le Barbell Offset Hold. Virgules et icônes effacées.
   * REFUSÉES le même jour : marche kettlebell en rack et marche kettlebell
   * au-dessus de la tête, livrées avec DEUX kettlebells (le brouillon veut
   * un seul côté : c'est ce qui fait la flexion latérale).
   */
  {
    nom: 'Marche avec deux kettlebells',
    fichier: 'power12-marche-deux-kettlebells.webp',
    alias: ['Kettlebell farmer carry', 'Farmer carry kettlebells'],
  },
  {
    nom: 'Marche à la trap bar',
    fichier: 'power12-marche-trap-bar.webp',
    alias: ['Trap bar carry', 'Trap bar farmer carry'],
  },
  {
    nom: 'Side plank avec montée-descente du bassin',
    fichier: 'power12-side-plank-bassin.webp',
    alias: ['Side plank hip dips', 'Side plank hip dip'],
  },
  {
    nom: 'Side plank pieds sur un banc',
    fichier: 'power12-side-plank-pieds-banc.webp',
    alias: ['Feet elevated side plank'],
  },
  {
    nom: 'Side plank genoux fléchis',
    fichier: 'power12-side-plank-genoux.webp',
    alias: ['Kneeling side plank', 'Side plank sur les genoux'],
  },
  {
    nom: 'Suitcase hold kettlebell, statique',
    fichier: 'power12-suitcase-hold-kettlebell.webp',
    alias: ['Kettlebell suitcase hold', 'Suitcase hold statique'],
  },
  /*
   * Marches kettlebell d'UN seul côté (28 novembre, 2e essai) : une seule
   * kettlebell, en rack puis bras tendu au-dessus de la tête — c'est le
   * côté chargé qui fait la flexion latérale. Le 1er essai en portait deux.
   */
  {
    nom: "Marche kettlebell en rack, d'un seul côté",
    fichier: 'power12-marche-kettlebell-rack.webp',
    alias: ['Single arm kettlebell rack carry', 'Rack carry unilatéral'],
  },
  {
    nom: "Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté",
    fichier: 'power12-marche-kettlebell-au-dessus-tete.webp',
    alias: ['Single arm overhead kettlebell carry', 'Waiter carry'],
  },
];

/** Le chemin servi pour un mouvement, ou `undefined` s'il n'a pas de fiche. */
export function fichePower12(exerciceId: string): string | undefined {
  const fichier =
    FICHES_POWER12[MOUVEMENT_DU_TEST[exerciceId] ?? MEME_GESTE[exerciceId] ?? exerciceId];
  return fichier === undefined ? undefined : `fiches/${fichier}`;
}
