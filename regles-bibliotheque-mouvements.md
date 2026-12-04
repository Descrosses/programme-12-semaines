# Bibliothèque des mouvements — règles

> **BROUILLON** (« go brouillon », 4 décembre). Les groupes et les cinq choix
> du §6 sont VALIDÉS par Guillaume le 4 décembre (lombaires dans Dos ET dans
> Abdos & tronc). Rien n'est codé. Une fois tout validé, ce fichier sera la
> source de vérité de la bibliothèque, et un test le relira case par case.

## 0. Ce que fait la bibliothèque

- Une carte sur l'Accueil, « Bibliothèque des mouvements », ouvre un écran à
  part (maquettes du 4 décembre) : recherche par nom, pastilles de groupes
  musculaires, filtre Tous / POWER / MASS, grille des fiches, fiche ouverte.
- **Une fiche = une planche de MAJK** (132 planches) : 40 du programme POWER,
  46 de la bibliothèque des remplaçants POWER, 46 de MASS (FORCE et
  CONGESTION). Une même planche servie à plusieurs exercices n'a qu'une carte.
- **N'y entrent pas** : les illustrations des programmes importés (contenus de
  tiers), les fiches déposées à la main par l'utilisateur, LADIES (aucune
  planche livrée pour l'instant).
- **Lecture seule** : la bibliothèque n'écrit rien en base et ne change
  aucune séance.
- **La fiche ouverte** montre la planche entière, les muscles principaux et
  secondaires, les erreurs à éviter QUAND elles existent (les 40 planches du
  programme POWER, tableau MAJK validé), et « Au programme de … » (le
  programme et le jour où la planche sert), calculé par l'appli.

## 1. D'où viennent les muscles

| Planches                | Source                                                                                                                                                                    | Statut                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| POWER, programme (40)   | Tableau « MAJK — Fiches techniques POWER 12 », révision 5 (`musclesErreursPower12.ts`)                                                                                    | Validé (21 novembre)                       |
| MASS (46)               | **Recopié de la planche** : chaque planche MASS imprime « Muscles ciblés ». Carré rouge = principal ; tout le reste (secondaire, assistance, stabilisation…) = secondaire | À vérifier (relu par Claude le 4 décembre) |
| POWER, remplaçants (46) | **Écrit par Claude** d'après l'anatomie et la consigne de chaque mouvement, comme pour la Landmine Rotation : aucune étude EMG ne couvre ces mouvements un par un         | **À valider ligne par ligne**              |

## 2. Les groupes musculaires

**Choix de l'appli** (pas une classification scientifique) : 12 groupes,
dans cet ordre à l'écran, plus « Tous » :

Pectoraux, Dos, Épaules, Biceps, Triceps, Avant-bras, Abdos & tronc, Fessiers, Quadriceps, Ischios, Adducteurs, Mollets.

- Une fiche appartient à un groupe **principal** si l'un de ses muscles
  principaux y mène, **secondaire** sinon (si l'un de ses muscles secondaires
  y mène).
- Filtrer un groupe montre d'abord les fiches où il est principal, puis
  celles où il est secondaire, et la carte le dit (« Fessiers · principal »).

### Correspondance nom écrit → groupe

Le nom écrit est lu par son début (« Grand fessier (jambe d'appui) » commence
par « Grand fessier »). Un nom absent de ce tableau bloque le test : on ne
devine jamais un groupe.

| Le nom commence par                            | Groupe                        |
| ---------------------------------------------- | ----------------------------- |
| Grand pectoral                                 | Pectoraux                     |
| Grands pectoraux                               | Pectoraux                     |
| Pectoraux                                      | Pectoraux                     |
| Haut du grand pectoral                         | Pectoraux                     |
| Grand dorsal                                   | Dos                           |
| Grand rond                                     | Dos                           |
| Rhomboïdes                                     | Dos                           |
| Trapèze                                        | Dos                           |
| Haut du dos                                    | Dos                           |
| Dos                                            | Dos                           |
| Érecteurs du rachis                            | Dos, Abdos & tronc            |
| Lombaires                                      | Dos, Abdos & tronc            |
| Deltoïde                                       | Épaules                       |
| Épaules                                        | Épaules                       |
| Arrière d’épaules                              | Épaules                       |
| Infra-épineux                                  | Épaules                       |
| Petit rond                                     | Épaules                       |
| Rotateurs externes                             | Épaules                       |
| Dentelé                                        | Épaules                       |
| Grand dentelé                                  | Épaules                       |
| Biceps                                         | Biceps                        |
| Brachial                                       | Biceps                        |
| Brachio-radial                                 | Avant-bras                    |
| Avant-bras                                     | Avant-bras                    |
| Triceps suraux                                 | Mollets                       |
| Triceps                                        | Triceps                       |
| Anconé                                         | Triceps                       |
| Grand droit                                    | Abdos & tronc                 |
| Transverse                                     | Abdos & tronc                 |
| Obliques                                       | Abdos & tronc                 |
| Sangle abdominale                              | Abdos & tronc                 |
| Carré des lombes                               | Abdos & tronc                 |
| Gainage                                        | Abdos & tronc                 |
| Fléchisseurs de hanche                         | Abdos & tronc                 |
| Grands fessiers                                | Fessiers                      |
| Grand fessier                                  | Fessiers                      |
| Moyen fessier                                  | Fessiers                      |
| Moyen et grand fessier                         | Fessiers                      |
| Fessier moyen                                  | Fessiers                      |
| Fessiers                                       | Fessiers                      |
| Quadriceps                                     | Quadriceps                    |
| Vaste                                          | Quadriceps                    |
| Droit fémoral                                  | Quadriceps                    |
| Ischio-jambiers                                | Ischios                       |
| Adducteurs                                     | Adducteurs                    |
| Mollets                                        | Mollets                       |
| Tendon d’Achille                               | Mollets                       |
| Muscles du pied                                | Mollets                       |
| Muscles stabilisateurs de la cheville          | Mollets                       |
| Jambes (quadriceps, fessiers, ischio-jambiers) | Quadriceps, Fessiers, Ischios |
| Jambes                                         | Quadriceps, Fessiers, Ischios |
| Épaules et bras (tenue de la barre)            | Épaules                       |
| Épaules et bras (transmission seulement)       | Épaules                       |

**Choix VALIDÉS** (Guillaume, 4 décembre) :

- **Lombaires et érecteurs du rachis → Dos ET Abdos & tronc** (Guillaume : « on
  met les lombaires dans dos et dans abdos & tronc »). Conséquence : le
  deadlift et le relevé de buste sortent sous les deux.
- **Carré des lombes → Abdos & tronc** (il travaille en gainage latéral, avec
  les obliques).
- **Fléchisseurs de hanche → Abdos & tronc** (ils ne servent ici que dans les
  relevés de jambes et le hollow hold).
- **Dentelé, rotateurs externes (infra-épineux, petit rond) → Épaules**.
- **Brachio-radial → Avant-bras** (les planches MASS l'écrivent « avant-bras »),
  **brachial → Biceps**.
- **Tendon d'Achille, muscles du pied et de la cheville → Mollets**.

### Combien de fiches par groupe (avec ce brouillon)

| Groupe        | Principal | Secondaire | Total |
| ------------- | --------- | ---------- | ----- |
| Pectoraux     | 13        | 5          | 18    |
| Dos           | 33        | 27         | 60    |
| Épaules       | 24        | 33         | 57    |
| Biceps        | 9         | 12         | 21    |
| Triceps       | 13        | 15         | 28    |
| Avant-bras    | 3         | 17         | 20    |
| Abdos & tronc | 31        | 30         | 61    |
| Fessiers      | 24        | 28         | 52    |
| Quadriceps    | 18        | 7          | 25    |
| Ischios       | 12        | 15         | 27    |
| Adducteurs    | 2         | 8          | 10    |
| Mollets       | 1         | 16         | 17    |

## 3. POWER — mouvements du programme (40, validés)

| Fiche                         | Planche                                | Muscles principaux                                                    | Muscles secondaires                                                                                | Groupes (**principaux** · secondaires)                                   |
| ----------------------------- | -------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Back Squat                    | `power12-back-squat.webp`              | Quadriceps, Grands fessiers                                           | Adducteurs, Ischio-jambiers, Érecteurs du rachis, Sangle abdominale                                | **Quadriceps, Fessiers** · Adducteurs, Ischios, Dos, Abdos & tronc       |
| Pogo Jumps                    | `power12-pogo-jumps.webp`              | Triceps suraux (mollets), Tendon d’Achille                            | Quadriceps, Muscles du pied et de la cheville                                                      | **Mollets** · Quadriceps                                                 |
| Box Jump                      | `power12-box-jump.webp`                | Quadriceps, Grands fessiers                                           | Ischio-jambiers, Mollets, Sangle abdominale                                                        | **Quadriceps, Fessiers** · Ischios, Mollets, Abdos & tronc               |
| Bulgarian Split Squat         | `power12-bulgarian-split-squat.webp`   | Quadriceps, Grand fessier (jambe avant)                               | Adducteurs, Moyen fessier, Ischio-jambiers, Fléchisseurs de hanche de la jambe arrière (étirement) | **Quadriceps, Fessiers** · Adducteurs, Ischios, Abdos & tronc            |
| Romanian Deadlift             | `power12-rdl.webp`                     | Ischio-jambiers, Grands fessiers                                      | Érecteurs du rachis, Grand dorsal (barre proche), Avant-bras                                       | **Ischios, Fessiers** · Dos, Abdos & tronc, Avant-bras                   |
| Ab Wheel                      | `power12-ab-wheel.webp`                | Grand droit de l’abdomen, Transverse                                  | Obliques, Grand dorsal, Dentelés, Triceps                                                          | **Abdos & tronc** · Dos, Épaules, Triceps                                |
| Roman Side Bench              | `power12-roman-side-bench.webp`        | Carré des lombes, Obliques interne et externe                         | Moyen fessier du côté haut                                                                         | **Abdos & tronc** · Fessiers                                             |
| Plyo Push-Up                  | `power12-plyo-push-up.webp`            | Grands pectoraux, Triceps                                             | Deltoïdes antérieurs, Dentelés, Sangle abdominale                                                  | **Pectoraux, Triceps** · Épaules, Abdos & tronc                          |
| Bench Press                   | `power12-bench-press.webp`             | Grands pectoraux, Triceps                                             | Deltoïdes antérieurs, Grand dorsal (stabilisation)                                                 | **Pectoraux, Triceps** · Épaules, Dos                                    |
| Tractions lestées             | `power12-weighted-pullup.webp`         | Grand dorsal, Biceps                                                  | Rhomboïdes, Trapèzes moyens et inférieurs, Brachial, Avant-bras                                    | **Dos, Biceps** · Avant-bras                                             |
| Landmine Press half-kneeling  | `power12-landmine-press-kneeling.webp` | Deltoïde antérieur, Triceps                                           | Grand pectoral (faisceau haut), Dentelé antérieur, Sangle abdominale, Fessiers                     | **Épaules, Triceps** · Pectoraux, Abdos & tronc, Fessiers                |
| Chest-supported Dumbbell Row  | `power12-chest-supported-row.webp`     | Grand dorsal, Rhomboïdes, Trapèzes moyens                             | Deltoïdes postérieurs, Biceps                                                                      | **Dos** · Épaules, Biceps                                                |
| Face Pull                     | `power12-face-pull.webp`               | Deltoïdes postérieurs, Rotateurs externes (infra-épineux, petit rond) | Trapèzes moyens et inférieurs, Rhomboïdes                                                          | **Épaules** · Dos                                                        |
| Pallof Press Step-Out         | `power12-pallof-press.webp`            | Obliques, Transverse (anti-rotation)                                  | Grand droit, Fessiers, Épaules (stabilisation)                                                     | **Abdos & tronc** · Fessiers, Épaules                                    |
| Barbell Offset Hold           | `power12-barbell-offset-hold.webp`     | Obliques, Carré des lombes (côté opposé à la charge)                  | Transverse, Fessier moyen, Avant-bras (préhension), Trapèzes                                       | **Abdos & tronc** · Fessiers, Avant-bras, Dos                            |
| Rotation externe câble        | `power12-cable-external-rotation.webp` | Infra-épineux, Petit rond (rotateurs externes)                        | Deltoïde postérieur, Trapèze inférieur                                                             | **Épaules** · Dos                                                        |
| Broad Jump                    | `power12-broad-jump.webp`              | Grands fessiers, Quadriceps                                           | Ischio-jambiers, Mollets, Sangle abdominale                                                        | **Fessiers, Quadriceps** · Ischios, Mollets, Abdos & tronc               |
| Hang High Pull                | `power12-hang-high-pull.webp`          | Grands fessiers, Quadriceps, Trapèzes                                 | Ischio-jambiers, Mollets, Deltoïdes, Érecteurs du rachis                                           | **Fessiers, Quadriceps, Dos** · Ischios, Mollets, Épaules, Abdos & tronc |
| Push Press                    | `power12-push-press.webp`              | Deltoïdes, Triceps                                                    | Quadriceps, Fessiers (drive), Trapèzes, Sangle abdominale                                          | **Épaules, Triceps** · Quadriceps, Fessiers, Dos, Abdos & tronc          |
| Jump Squat haltères           | `power12-jump-squat-db.webp`           | Quadriceps, Grands fessiers                                           | Mollets, Ischio-jambiers                                                                           | **Quadriceps, Fessiers** · Mollets, Ischios                              |
| Explosive Cable Row           | `power12-explosive-cable-row.webp`     | Grand dorsal, Rhomboïdes                                              | Deltoïdes postérieurs, Biceps, Érecteurs du rachis                                                 | **Dos** · Épaules, Biceps, Abdos & tronc                                 |
| Farmer Carry                  | `power12-farmer-carry.webp`            | Avant-bras (préhension), Trapèzes                                     | Sangle abdominale, Fessiers, Mollets                                                               | **Avant-bras, Dos** · Abdos & tronc, Fessiers, Mollets                   |
| Lateral Bound                 | `power12-lateral-bound.webp`           | Moyen et grand fessier, Quadriceps                                    | Adducteurs, Mollets, Muscles stabilisateurs de la cheville                                         | **Fessiers, Quadriceps** · Adducteurs, Mollets                           |
| Dead Bug avec câble           | `power12-dead-bug-cable.webp`          | Transverse, Grand droit de l’abdomen (anti-extension)                 | Fléchisseurs de hanche, Obliques                                                                   | **Abdos & tronc**                                                        |
| Landmine Rotation             | `power12-landmine-rotation.webp`       | Obliques, Transverse, Fessiers (rotation des hanches)                 | Grand dorsal, Érecteurs du rachis (stabilisation), Épaules et bras (tenue de la barre)             | **Abdos & tronc, Fessiers** · Dos, Épaules                               |
| Deadlift conventionnel        | `power12-deadlift.webp`                | Ischio-jambiers, Grands fessiers, Érecteurs du rachis                 | Quadriceps, Grand dorsal, Trapèzes, Avant-bras                                                     | **Ischios, Fessiers, Dos, Abdos & tronc** · Quadriceps, Avant-bras       |
| Front Squat                   | `power12-front-squat.webp`             | Quadriceps, Grands fessiers                                           | Érecteurs du rachis, Haut du dos, Sangle abdominale                                                | **Quadriceps, Fessiers** · Dos, Abdos & tronc                            |
| Hip Thrust                    | `power12-hip-thrust.webp`              | Grands fessiers                                                       | Ischio-jambiers, Quadriceps, Moyen fessier                                                         | **Fessiers** · Ischios, Quadriceps                                       |
| Nordic Curl                   | `power12-nordic-curl.webp`             | Ischio-jambiers (excentrique)                                         | Grands fessiers, Mollets                                                                           | **Ischios** · Fessiers, Mollets                                          |
| Single-Leg RDL haltère        | `power12-single-leg-rdl.webp`          | Ischio-jambiers, Grand fessier (jambe d’appui)                        | Moyen fessier, Érecteurs du rachis, Muscles du pied                                                | **Ischios, Fessiers** · Dos, Abdos & tronc, Mollets                      |
| Copenhagen Plank dynamique    | `power12-copenhagen-plank.webp`        | Adducteurs                                                            | Obliques, Moyen fessier                                                                            | **Adducteurs** · Abdos & tronc, Fessiers                                 |
| Suitcase Carry                | `power12-suitcase-carry.webp`          | Obliques, Carré des lombes (anti-inclinaison)                         | Avant-bras, Trapèzes, Moyen fessier                                                                | **Abdos & tronc** · Avant-bras, Dos, Fessiers                            |
| Incline Dumbbell Press        | `power12-incline-db-press.webp`        | Grand pectoral (faisceau haut), Deltoïdes antérieurs                  | Triceps                                                                                            | **Pectoraux, Épaules** · Triceps                                         |
| Tractions prise neutre        | `power12-neutral-grip-pullup.webp`     | Grand dorsal, Biceps, Brachial                                        | Rhomboïdes, Trapèzes moyens et inférieurs, Avant-bras                                              | **Dos, Biceps** · Avant-bras                                             |
| One-Arm Cable Row             | `power12-one-arm-cable-row.webp`       | Grand dorsal, Rhomboïdes                                              | Deltoïde postérieur, Biceps, Obliques                                                              | **Dos** · Épaules, Biceps, Abdos & tronc                                 |
| Landmine Press debout         | `power12-landmine-press-standing.webp` | Deltoïde antérieur, Triceps                                           | Grand pectoral, Dentelé antérieur, Fessiers, Quadriceps                                            | **Épaules, Triceps** · Pectoraux, Fessiers, Quadriceps                   |
| Woodchop (poulie, haut → bas) | `power12-cable-chop.webp`              | Obliques, Transverse, Grand dorsal, Fessiers                          | Épaules et bras (transmission seulement)                                                           | **Abdos & tronc, Dos, Fessiers** · Épaules                               |
| Hanging Leg Raise strict      | `power12-hanging-leg-raise.webp`       | Grand droit de l’abdomen, Fléchisseurs de hanche                      | Obliques, Avant-bras (préhension)                                                                  | **Abdos & tronc** · Avant-bras                                           |
| Vertical Jump — test          | `power12-vertical-jump.webp`           | Grands fessiers, Quadriceps                                           | Mollets, Ischio-jambiers, Épaules (bras)                                                           | **Fessiers, Quadriceps** · Mollets, Ischios, Épaules                     |
| Tractions strictes max        | `power12-strict-pullup.webp`           | Grand dorsal, Biceps                                                  | Rhomboïdes, Trapèzes, Avant-bras, Sangle abdominale                                                | **Dos, Biceps** · Avant-bras, Abdos & tronc                              |

## 4. MASS — recopié des planches (46, à vérifier)

| Fiche                                | Planche                           | Muscles principaux                                      | Muscles secondaires                                              | Groupes (**principaux** · secondaires)                  |
| ------------------------------------ | --------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| Ab wheel                             | `ab-wheel.webp`                   | Grand droit                                             | Obliques, Transverse, Lombaires                                  | **Abdos & tronc** · Dos                                 |
| Relevé de buste                      | `back-extension.webp`             | Lombaires (érecteurs du rachis)                         | Fessiers, Ischio-jambiers                                        | **Dos, Abdos & tronc** · Fessiers, Ischios              |
| Développé couché — barre             | `barbell-bench-press.webp`        | Pectoraux                                               | Triceps, Épaules (deltoïde antérieur)                            | **Pectoraux** · Triceps, Épaules                        |
| Rowing buste penché — barre          | `barbell-row.webp`                | Dos (épaisseur), Grand dorsal                           | —                                                                | **Dos**                                                 |
| Squat — barre libre                  | `barbell-squat.webp`              | Quadriceps                                              | Fessiers                                                         | **Quadriceps** · Fessiers                               |
| Dips sur banc                        | `bench-dips.webp`                 | Triceps (chefs long, latéral, médial)                   | —                                                                | **Triceps**                                             |
| Oiseau sur banc incliné              | `bench-rear-delt-fly.webp`        | Deltoïde postérieur                                     | Trapèze moyen / inférieur, Rhomboïdes                            | **Épaules** · Dos                                       |
| Fentes bulgares                      | `bulgarian-split-squat.webp`      | Quadriceps                                              | Fessiers                                                         | **Quadriceps** · Fessiers                               |
| Écarté poulie basse                  | `cable-fly-low-high.webp`         | Pectoraux (haut)                                        | Épaules (deltoïde antérieur), Grand dentelé                      | **Pectoraux** · Épaules                                 |
| Pull-over poulie haute               | `cable-pullover.webp`             | Grand dorsal                                            | Grand rond, Grand pectoral, Triceps                              | **Dos** · Pectoraux, Triceps                            |
| Tirage horizontal prise serrée       | `close-grip-cable-row.webp`       | Grand dorsal                                            | Grand rond, Rhomboïdes, Trapèze moyen / inférieur                | **Dos**                                                 |
| Curl haltères alterné                | `db-alternating-curl.webp`        | Biceps brachial                                         | Brachial, Brachio-radial                                         | **Biceps** · Avant-bras                                 |
| Développé couché haltères            | `db-bench-press.webp`             | Pectoraux                                               | Triceps, Épaules (deltoïde antérieur)                            | **Pectoraux** · Triceps, Épaules                        |
| Curl haltères debout alterné         | `db-curl.webp`                    | Biceps brachial                                         | Brachial, Brachio-radial                                         | **Biceps** · Avant-bras                                 |
| Écarté couché haltères               | `db-fly.webp`                     | Pectoraux                                               | Épaules (deltoïde antérieur), Grand dentelé                      | **Pectoraux** · Épaules                                 |
| Fentes arrière haltères              | `db-lunge.webp`                   | Quadriceps                                              | Fessiers, Ischio-jambiers, Adducteurs, Mollets                   | **Quadriceps** · Fessiers, Ischios, Adducteurs, Mollets |
| Extension triceps allongé            | `db-lying-triceps-extension.webp` | Triceps                                                 | Anconé                                                           | **Triceps**                                             |
| Pull-over haltère                    | `db-pullover.webp`                | Pectoraux (partie basse et interne)                     | Grand dorsal, Dentelé antérieur, Triceps                         | **Pectoraux** · Dos, Épaules, Triceps                   |
| Rowing bûcheron                      | `db-row-elbow-out.webp`           | Trapèze médian                                          | Rhomboïdes, Deltoïde postérieur, Grand dorsal, Trapèze supérieur | **Dos** · Épaules                                       |
| Shrugs haltères                      | `db-shrug.webp`                   | Trapèze supérieur                                       | Trapèze moyen, Trapèze inférieur                                 | **Dos**                                                 |
| Curl barre EZ                        | `ez-curl.webp`                    | Biceps brachial                                         | Brachial, Brachio-radial                                         | **Biceps** · Avant-bras                                 |
| Barre au front (barre EZ)            | `ez-skull-crusher.webp`           | Triceps (chef long)                                     | Triceps (chefs latéral et médial)                                | **Triceps**                                             |
| Fentes avant haltères                | `forward-lunge.webp`              | Quadriceps                                              | Fessiers                                                         | **Quadriceps** · Fessiers                               |
| Élévations frontales                 | `front-raise.webp`                | Deltoïde antérieur                                      | Deltoïde latéral, Haut du grand pectoral                         | **Épaules** · Pectoraux                                 |
| Développé incliné haltères           | `incline-db-press.webp`           | Pectoraux (haut)                                        | Épaules (deltoïde antérieur), Triceps                            | **Pectoraux** · Épaules, Triceps                        |
| Tirage vertical — poulie             | `lat-pulldown-cable.webp`         | Grand dorsal                                            | Biceps                                                           | **Dos** · Biceps                                        |
| Tirage vertical — machine guidée     | `lat-pulldown-machine.webp`       | Grand dorsal                                            | Grand rond, Rhomboïdes, Trapèzes (bas)                           | **Dos**                                                 |
| Élévations latérales                 | `lateral-raise.webp`              | Deltoïde latéral                                        | Deltoïde antérieur, Deltoïde postérieur                          | **Épaules**                                             |
| Leg curl allongé                     | `leg-curl.webp`                   | Ischio-jambiers                                         | Mollets, Grand fessier                                           | **Ischios** · Mollets, Fessiers                         |
| Leg extension                        | `leg-extension.webp`              | Quadriceps                                              | Vaste externe, Vaste interne, Vaste intermédiaire, Droit fémoral | **Quadriceps**                                          |
| Curl machine                         | `machine-curl.webp`               | Biceps brachial                                         | Brachial, Brachio-radial                                         | **Biceps** · Avant-bras                                 |
| Push press — barre libre             | `push-press-barbell.webp`         | Épaules                                                 | Triceps, Jambes                                                  | **Épaules** · Triceps, Quadriceps, Fessiers, Ischios    |
| Push press — Smith                   | `push-press-smith.webp`           | Épaules (deltoïdes)                                     | Triceps, Jambes (quadriceps, fessiers, ischio-jambiers)          | **Épaules** · Triceps, Quadriceps, Fessiers, Ischios    |
| Oiseau à la machine                  | `reverse-pec-deck.webp`           | Deltoïde postérieur                                     | Trapèze moyen / inférieur, Rhomboïdes                            | **Épaules** · Dos                                       |
| Roman side bench                     | `roman-side-bench.webp`           | Obliques externes                                       | Obliques internes, Transverse, Carré des lombes                  | **Abdos & tronc**                                       |
| Tirage vertical unilatéral machine   | `single-arm-pulldown.webp`        | Grand dorsal                                            | Grand rond, Biceps brachial, Brachial                            | **Dos** · Biceps                                        |
| Barre au front (barre droite)        | `skull-crusher.webp`              | Triceps brachial                                        | —                                                                | **Triceps**                                             |
| Développé couché — Smith             | `smith-bench-press.webp`          | Pectoraux                                               | Triceps, Épaules (deltoïde antérieur)                            | **Pectoraux** · Triceps, Épaules                        |
| Développé incliné Smith              | `smith-incline-press.webp`        | Pectoraux (haut)                                        | Épaules (deltoïde antérieur), Triceps                            | **Pectoraux** · Épaules, Triceps                        |
| Développé militaire Smith            | `smith-military-press.webp`       | Deltoïde antérieur                                      | Deltoïde latéral, Triceps                                        | **Épaules** · Triceps                                   |
| Squat — Smith                        | `smith-squat.webp`                | Quadriceps                                              | Fessiers, Ischio-jambiers, Adducteurs                            | **Quadriceps** · Fessiers, Ischios, Adducteurs          |
| Gainage debout (suitcase hold)       | `suitcase-hold.webp`              | Obliques externes                                       | Gainage (transverse et ligne abdominale), Lombaires              | **Abdos & tronc** · Dos                                 |
| Tirage vertical supination — poulie  | `supinated-lat-pulldown.webp`     | Grand dorsal                                            | Grand rond, Biceps brachial, Brachial                            | **Dos** · Biceps                                        |
| Tirage vertical supination — machine | `supinated-machine-pulldown.webp` | Grand dorsal                                            | Biceps                                                           | **Dos** · Biceps                                        |
| Extension triceps poulie             | `triceps-pushdown.webp`           | Triceps (chef latéral)                                  | Triceps (chefs long et médial)                                   | **Triceps**                                             |
| Tirage horizontal large — poulie     | `wide-cable-row.webp`             | Haut du dos (trapèzes moyens et inférieurs, rhomboïdes) | Arrière d’épaules (deltoïde postérieur)                          | **Dos** · Épaules                                       |

## 5. POWER — bibliothèque des remplaçants (46, ÉCRIT PAR CLAUDE, à valider)

| Fiche                                                             | Planche                                               | Muscles principaux                                   | Muscles secondaires                                                | Groupes (**principaux** · secondaires)                              |
| ----------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Rowing buste penché                                               | `power12-rowing-buste-penche.webp`                    | Grand dorsal, Rhomboïdes, Trapèzes moyens            | Deltoïdes postérieurs, Biceps, Érecteurs du rachis                 | **Dos** · Épaules, Biceps, Abdos & tronc                            |
| Landmine press assis                                              | `power12-landmine-press-assis.webp`                   | Deltoïde antérieur, Triceps                          | Grand pectoral (faisceau haut), Dentelé antérieur                  | **Épaules, Triceps** · Pectoraux                                    |
| Wall ball                                                         | `power12-wall-ball.webp`                              | Quadriceps, Grands fessiers, Deltoïdes               | Triceps, Sangle abdominale, Mollets                                | **Quadriceps, Fessiers, Épaules** · Triceps, Abdos & tronc, Mollets |
| Copenhague plank                                                  | `power12-copenhague-plank.webp`                       | Adducteurs                                           | Obliques, Moyen fessier                                            | **Adducteurs** · Abdos & tronc, Fessiers                            |
| Landmine single leg squat                                         | `power12-landmine-single-leg-squat.webp`              | Quadriceps, Grand fessier (jambe d’appui)            | Moyen fessier, Adducteurs, Obliques                                | **Quadriceps, Fessiers** · Adducteurs, Abdos & tronc                |
| Good morning barre                                                | `power12-good-morning-barre.webp`                     | Ischio-jambiers, Érecteurs du rachis                 | Grands fessiers, Adducteurs                                        | **Ischios, Dos, Abdos & tronc** · Fessiers, Adducteurs              |
| Fentes arrière haltères                                           | `power12-fentes-arriere-halteres.webp`                | Quadriceps, Grands fessiers                          | Adducteurs, Ischio-jambiers, Moyen fessier                         | **Quadriceps, Fessiers** · Adducteurs, Ischios                      |
| RDL haltères                                                      | `power12-rdl-halteres.webp`                           | Ischio-jambiers, Grands fessiers                     | Érecteurs du rachis, Avant-bras (préhension)                       | **Ischios, Fessiers** · Dos, Abdos & tronc, Avant-bras              |
| Glute bridge barre au sol                                         | `power12-glute-bridge-barre.webp`                     | Grands fessiers                                      | Ischio-jambiers, Moyen fessier                                     | **Fessiers** · Ischios                                              |
| Pull-through à la poulie basse                                    | `power12-pull-through-poulie.webp`                    | Grands fessiers, Ischio-jambiers                     | Érecteurs du rachis                                                | **Fessiers, Ischios** · Dos, Abdos & tronc                          |
| Leg curl allongé                                                  | `power12-leg-curl-allonge.webp`                       | Ischio-jambiers                                      | Mollets                                                            | **Ischios** · Mollets                                               |
| Single-leg RDL au landmine                                        | `power12-single-leg-rdl-landmine.webp`                | Ischio-jambiers, Grand fessier (jambe d’appui)       | Moyen fessier, Érecteurs du rachis                                 | **Ischios, Fessiers** · Dos, Abdos & tronc                          |
| Développé haltère unilatéral à genou                              | `power12-developpe-haltere-genou.webp`                | Deltoïde antérieur, Triceps                          | Obliques, Dentelé antérieur, Sangle abdominale                     | **Épaules, Triceps** · Abdos & tronc                                |
| Rowing haltère unilatéral sur banc                                | `power12-rowing-haltere-banc.webp`                    | Grand dorsal, Rhomboïdes                             | Deltoïde postérieur, Biceps, Trapèzes moyens                       | **Dos** · Épaules, Biceps                                           |
| Y-raise allongé sur banc incliné                                  | `power12-y-raise-incline.webp`                        | Trapèze inférieur, Deltoïdes postérieurs             | Rhomboïdes, Rotateurs externes (infra-épineux, petit rond)         | **Dos, Épaules**                                                    |
| Oiseau penché haltères                                            | `power12-oiseau-penche-halteres.webp`                 | Deltoïdes postérieurs                                | Rhomboïdes, Trapèzes moyens                                        | **Épaules** · Dos                                                   |
| Rowing machine appui poitrine                                     | `power12-rowing-machine-poitrine.webp`                | Grand dorsal, Rhomboïdes, Trapèzes moyens            | Deltoïdes postérieurs, Biceps                                      | **Dos** · Épaules, Biceps                                           |
| Développé incliné barre                                           | `power12-developpe-incline-barre.webp`                | Grand pectoral (faisceau haut), Deltoïdes antérieurs | Triceps                                                            | **Pectoraux, Épaules** · Triceps                                    |
| Développé incliné Smith                                           | `power12-developpe-incline-smith.webp`                | Grand pectoral (faisceau haut), Deltoïdes antérieurs | Triceps                                                            | **Pectoraux, Épaules** · Triceps                                    |
| Développé militaire haltère unilatéral debout                     | `power12-developpe-militaire-haltere-unilateral.webp` | Deltoïdes, Triceps                                   | Obliques, Trapèzes, Sangle abdominale                              | **Épaules, Triceps** · Abdos & tronc, Dos                           |
| Glute-ham raise                                                   | `power12-glute-ham-raise.webp`                        | Ischio-jambiers                                      | Grands fessiers, Mollets                                           | **Ischios** · Fessiers, Mollets                                     |
| Rollout barre chargée                                             | `power12-rollout-barre.webp`                          | Grand droit de l’abdomen, Transverse                 | Obliques, Grand dorsal, Dentelés                                   | **Abdos & tronc** · Dos, Épaules                                    |
| Planche sur swiss ball en cercles                                 | `power12-planche-swiss-ball.webp`                     | Grand droit de l’abdomen, Transverse                 | Obliques, Épaules (stabilisation)                                  | **Abdos & tronc** · Épaules                                         |
| Dead bug haltère tenu bras tendus                                 | `power12-dead-bug-haltere.webp`                       | Transverse, Grand droit de l’abdomen                 | Obliques, Fléchisseurs de hanche                                   | **Abdos & tronc**                                                   |
| Hollow hold                                                       | `power12-hollow-hold.webp`                            | Grand droit de l’abdomen, Transverse                 | Fléchisseurs de hanche, Obliques                                   | **Abdos & tronc**                                                   |
| Pallof press, un genou au sol                                     | `power12-pallof-un-genou.webp`                        | Obliques, Transverse (anti-rotation)                 | Grand droit, Fessiers, Épaules (stabilisation)                     | **Abdos & tronc** · Fessiers, Épaules                               |
| Lancer rotatif de médecine-ball contre un mur                     | `power12-lancer-rotatif-mur.webp`                     | Obliques, Fessiers (rotation des hanches)            | Transverse, Grand dorsal, Épaules (bras)                           | **Abdos & tronc, Fessiers** · Dos, Épaules                          |
| Reverse crunch sur banc décliné                                   | `power12-reverse-crunch-decline.webp`                 | Grand droit de l’abdomen                             | Obliques, Fléchisseurs de hanche                                   | **Abdos & tronc**                                                   |
| Relevé de jambes à la chaise romaine                              | `power12-chaise-romaine.webp`                         | Grand droit de l’abdomen, Fléchisseurs de hanche     | Obliques                                                           | **Abdos & tronc**                                                   |
| Pallof isométrique bras tendus                                    | `power12-pallof-isometrique.webp`                     | Obliques, Transverse (anti-rotation)                 | Grand droit, Épaules (stabilisation)                               | **Abdos & tronc** · Épaules                                         |
| RDL en appui décalé haltères                                      | `power12-rdl-appui-decale.webp`                       | Ischio-jambiers, Grands fessiers                     | Érecteurs du rachis, Moyen fessier, Avant-bras (préhension)        | **Ischios, Fessiers** · Dos, Abdos & tronc, Avant-bras              |
| Tirage vertical poulie prise neutre                               | `power12-tirage-vertical-neutre.webp`                 | Grand dorsal, Biceps, Brachial                       | Rhomboïdes, Trapèzes moyens et inférieurs                          | **Dos, Biceps**                                                     |
| Tractions supination                                              | `power12-tractions-supination.webp`                   | Grand dorsal, Biceps                                 | Brachial, Rhomboïdes, Avant-bras                                   | **Dos, Biceps** · Avant-bras                                        |
| Rowing unilatéral au landmine                                     | `power12-rowing-unilateral-landmine.webp`             | Grand dorsal, Rhomboïdes                             | Deltoïde postérieur, Biceps, Érecteurs du rachis                   | **Dos** · Épaules, Biceps, Abdos & tronc                            |
| Câble en rotation horizontale, debout                             | `power12-cable-rotation-horizontale.webp`             | Obliques, Transverse                                 | Fessiers, Épaules (stabilisation)                                  | **Abdos & tronc** · Fessiers, Épaules                               |
| Rotation externe à l'élastique                                    | `power12-rotation-externe-elastique.webp`             | Infra-épineux, Petit rond (rotateurs externes)       | Deltoïde postérieur                                                | **Épaules**                                                         |
| Rotation externe haltère, allongé sur le côté                     | `power12-rotation-externe-allonge.webp`               | Infra-épineux, Petit rond (rotateurs externes)       | Deltoïde postérieur                                                | **Épaules**                                                         |
| Pendlay row                                                       | `power12-pendlay-row.webp`                            | Grand dorsal, Rhomboïdes, Trapèzes moyens            | Deltoïdes postérieurs, Biceps, Érecteurs du rachis                 | **Dos** · Épaules, Biceps, Abdos & tronc                            |
| Marche avec deux kettlebells                                      | `power12-marche-deux-kettlebells.webp`                | Avant-bras (préhension), Trapèzes                    | Sangle abdominale, Fessiers, Mollets                               | **Avant-bras, Dos** · Abdos & tronc, Fessiers, Mollets              |
| Marche à la trap bar                                              | `power12-marche-trap-bar.webp`                        | Avant-bras (préhension), Trapèzes                    | Sangle abdominale, Fessiers, Mollets                               | **Avant-bras, Dos** · Abdos & tronc, Fessiers, Mollets              |
| Side plank avec montée-descente du bassin                         | `power12-side-plank-bassin.webp`                      | Obliques, Carré des lombes                           | Moyen fessier, Transverse                                          | **Abdos & tronc** · Fessiers                                        |
| Side plank pieds sur un banc                                      | `power12-side-plank-pieds-banc.webp`                  | Obliques, Carré des lombes                           | Moyen fessier, Transverse                                          | **Abdos & tronc** · Fessiers                                        |
| Side plank genoux fléchis                                         | `power12-side-plank-genoux.webp`                      | Obliques, Carré des lombes                           | Transverse                                                         | **Abdos & tronc**                                                   |
| Suitcase hold kettlebell, statique                                | `power12-suitcase-hold-kettlebell.webp`               | Obliques, Carré des lombes (côté opposé à la charge) | Avant-bras (préhension), Trapèzes                                  | **Abdos & tronc** · Avant-bras, Dos                                 |
| Marche kettlebell en rack, d'un seul côté                         | `power12-marche-kettlebell-rack.webp`                 | Obliques, Transverse                                 | Avant-bras (préhension), Épaules (stabilisation), Carré des lombes | **Abdos & tronc** · Avant-bras, Épaules                             |
| Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté | `power12-marche-kettlebell-au-dessus-tete.webp`       | Obliques, Deltoïdes                                  | Trapèzes, Dentelé antérieur, Transverse                            | **Abdos & tronc, Épaules** · Dos                                    |

## 6. Choix tranchés (VALIDÉS par Guillaume, 4 décembre)

1. **Douze groupes, dont Adducteurs et Avant-bras à part** (la Copenhagen
   plank et les portés n'ont pas d'autre place logique).
2. **Lombaires et érecteurs du rachis → Dos ET Abdos & tronc** (modifié par
   Guillaume : la proposition était Dos seul). Abdos & tronc passe de 47 à
   61 fiches (31 où il est principal).
3. **« Jambes »** (push press MASS) compte pour Quadriceps, Fessiers et
   Ischios, en secondaire.
4. **Deux planches pour le même nom** (« Leg curl allongé », « Développé
   incliné Smith » : POWER ET MASS) : deux cartes, chacune avec son badge de
   famille.
5. **Les 46 remplaçants POWER (§5)** : muscles écrits par Claude ; une ligne
   non validée ne passe pas dans le code.
