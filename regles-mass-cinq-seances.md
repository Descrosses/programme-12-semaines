# MASS CONGESTION — 4 ou 5 séances par semaine

> **VALIDÉ par Guillaume le 18 décembre (« go lot A »). Source de vérité du
> code** (`programmes/mass4/cinqSeances.ts`, relu par `cinqSeances.test.ts`).
> Deuxième version : la première (« go 5 séances », séance répétée à
> l'identique le mercredi, le vendredi ou le dimanche) n'a jamais été
> déployée. Guillaume a donné cinq règles (18 décembre) : « 1 - minimum deux
> jours entre deux séances identiques. 2 - lorsqu'il y a 5 séances/semaine :
> séance qui sera doublée placée le lundi puis le jeudi ou vendredi. 3 -
> éviter d'enchaîner une séance épaule avec une séance pecs, et vice et
> versa. 4 - la séance qui est doublée : la 2e séance est identique à une
> exception : elle ne contient pas les exercices du 2e groupe musculaire
> ciblé dans cette séance. Ce sont souvent les bras. […] On gardera les
> abdos en revanche. 5 - possibilité pour l'utilisateur de placer ses
> séances afin de créer sa semaine type en fonction de ses envies tout en
> respectant les règles précédentes ? »
>
> **Lot A (règles 1 à 4) : FAIT. Lot B (règle 5, §7) : FAIT** (« go lot B »,
> 18 décembre ; `programmes/mass4/maSemaine.ts`, relu par `maSemaine.test.ts`).
>
> Chaque règle est un **choix de Guillaume ou de l'appli**, pas une
> recommandation scientifique.

## 1. La semaine à 4 séances

| Jour     | Séance                   | Durée    |
| -------- | ------------------------ | -------- |
| Lundi    | Épaules, triceps, biceps | ≈ 59 min |
| Mardi    | Dos                      | ≈ 61 min |
| Mercredi | repos                    |          |
| Jeudi    | Pecs, biceps             | ≈ 61 min |
| Vendredi | repos                    |          |
| Samedi   | Jambes, triceps          | ≈ 56 min |
| Dimanche | repos                    |          |

Les quatre semaines sont identiques. C'est la formule par défaut ; elle ne
change pas d'un jour.

## 2. Les règles d'une semaine à 5 séances

1. **Deux jours au moins entre les deux séances du même groupe.** Deux
   jours ENTRE les deux : lundi → jeudi passe (mardi et mercredi entre),
   lundi → mercredi non. La semaine tourne : vendredi → lundi passe (samedi
   et dimanche entre).
2. **La séance doublée : complète le lundi, puis la 2e le jeudi ou le
   vendredi.**
3. **Épaules et Pecs jamais deux jours de suite**, dans les deux sens,
   dimanche → lundi compris, séance complète ou 2e séance. Un jour de repos
   entre les deux suffit (lecture validée : avec « jamais deux séances qui
   se suivent, même avec un repos entre », il ne resterait que deux semaines
   sous Épaules, à cinq jours d'affilée, et aucune sous Pecs).
4. **La 2e séance n'a pas les exercices du 2e groupe** ; les abdos restent
   (§3).
5. **Jamais le même exercice deux jours de suite** (choix de Claude, gardé
   de la première version). Un seul exercice est concerné : la Barre au
   front, dans la séance complète des Épaules ET des Jambes. Ces deux
   séances ne se suivent donc jamais d'un jour à l'autre.

Ce que ces règles laissent : 12 semaines possibles sous l'accent Épaules,
52 sous Dos, 12 sous Pecs, 48 sous Jambes.

## 3. La 2e séance : ce qui est retiré

Le 2e groupe = celui que le titre de la séance nomme après le premier.
Aucun superset ne mélange les deux groupes : on retire des lignes entières.

| Accent  | Séance complète          | Retiré de la 2e séance                                  | Séries  | Durée           |
| ------- | ------------------------ | ------------------------------------------------------- | ------- | --------------- |
| Épaules | Épaules, triceps, biceps | Barre au front, Curl barre EZ                           | 26 → 18 | ≈ 59 → ≈ 47 min |
| Dos     | Dos                      | —                                                       | 23 → 23 | ≈ 61 → ≈ 61 min |
| Pecs    | Pecs, biceps             | Curl haltères debout alterné, Curl machine              | 24 → 18 | ≈ 61 → ≈ 46 min |
| Jambes  | Jambes, triceps          | Barre au front, Dips sur banc, Extension triceps poulie | 24 → 15 | ≈ 56 → ≈ 42 min |

Séries et durées : semaine 1. Trois jugements validés : les **Shrugs
haltères** restent dans le Dos ; le **Pull over haltère** reste dans les
Pecs (superset avec l'écarté couché) ; sous l'accent **Dos**, la 2e séance
est identique à la première.

Titre de la 2e séance : le premier groupe seul, suivi de « · 2e de la
semaine » (« Épaules · 2e de la semaine »). Les séries, les techniques et
les consignes des exercices gardés ne changent pas ; mêmes identifiants
(records, bilan, Progrès : rien à faire).

## 4. La semaine à 5 séances

Une seule forme pour les quatre accents : lundi, mardi, mercredi — repos
jeudi — vendredi, samedi — repos dimanche. Jamais plus de trois jours
d'affilée, dimanche libre comme à 4 séances, la 2e séance le vendredi.

| Accent  | Lundi                    | Mardi        | Mercredi                 | Jeudi | Vendredi                   | Samedi                   | Dimanche | Semaine   |
| ------- | ------------------------ | ------------ | ------------------------ | ----- | -------------------------- | ------------------------ | -------- | --------- |
| Épaules | Épaules, triceps, biceps | Dos          | Pecs, biceps             | repos | Épaules · 2e de la semaine | Jambes, triceps          | repos    | ≈ 284 min |
| Dos     | Dos                      | Pecs, biceps | Jambes, triceps          | repos | Dos · 2e de la semaine     | Épaules, triceps, biceps | repos    | ≈ 298 min |
| Pecs    | Pecs, biceps             | Dos          | Épaules, triceps, biceps | repos | Pecs · 2e de la semaine    | Jambes, triceps          | repos    | ≈ 283 min |
| Jambes  | Jambes, triceps          | Dos          | Pecs, biceps             | repos | Jambes · 2e de la semaine  | Épaules, triceps, biceps | repos    | ≈ 279 min |

À 4 séances la semaine fait ≈ 237 min : la 5e ajoute 42 à 61 min.

Pourquoi ces lignes : sous Épaules et sous Pecs, cette forme n'admet
**qu'une** répartition qui respecte les règles ; sous Dos et sous Jambes,
les trois autres séances gardent l'ordre du programme (Épaules → Dos →
Pecs → Jambes, en tournant).

**Limite écrite.** Sous l'accent Épaules ou Pecs, les biceps travaillent
trois jours de suite, lundi, mardi, mercredi (curls, puis le Dos, puis
curls). Aucune règle ne l'interdit, et la semaine à 4 séances enchaîne déjà
biceps le lundi et Dos le mardi. Le lot B permettra de l'éviter.

**Une séance qui change de jour garde ses réglages.** Le tempo de la Barre
au front suit la SÉANCE (3 s avec les Épaules, 2 s avec les Jambes), plus
le jour. Sa consigne, qui dit « en superset du lundi » et « du samedi »,
nomme la séance à la place du jour dans une semaine à 5 séances (choix de
Claude) : « Descente 3 s en superset de la séance Épaules, 2 s en superset
de la séance Jambes. » À 4 séances, le texte du document ne bouge pas.

## 5. Le choix

- **Quand** : au démarrage du cycle, sur l'écran « Deux réglages » :
  « Combien de séances par semaine ? 4 / 5 », puis, si 5, « Sur quel groupe
  veux-tu mettre l'accent ? Épaules / Dos / Pecs / Jambes ».
- **Ce que dit le groupe choisi** : « Lundi : la séance complète. Vendredi :
  la même, sans les triceps ni les biceps. » (les groupes retirés sont lus
  dans le titre de la séance) ; sous Dos : « Lundi et vendredi : la même
  séance. » Il dit les jours de la semaine placée par la personne (§7) : la
  2e séance posée le jeudi, la phrase dit « Jeudi », plus « Vendredi ». Le
  choix fait, la grille « Ma semaine » (§7) montre la semaine, repos compris.
- **Les quatre groupes tiennent en deux rangées de deux** (Guillaume, 19
  décembre, « go ergonomie ABCD ») : chaque bouton ne porte que son nom, et
  la phrase du groupe CHOISI s'écrit une fois, sous les quatre. Empilés avec
  chacun sa phrase, ils prenaient 380 px. Coût accepté : on ne lit plus ce
  que retire la 2e séance d'un groupe avant de le toucher.
- **Par défaut : 4.** Un cycle déjà commencé reste à 4 séances, au jour près.
- **Le changer en cours de cycle** : dans Réglages, il vaut **à partir de la
  semaine suivante**. Les semaines passées gardent leur forme.
- **Précisions de calcul** (choix de l'appli). « Semaine suivante » = celle
  qui suit la semaine du calendrier ET toute semaine entamée (une séance
  commencée, terminée ou marquée « non faite ») : une séance faite en avance
  ne change pas la forme de sa semaine. Tant qu'aucune séance n'est entamée,
  le choix vaut pour tout le cycle. À la dernière semaine, il n'y a plus de
  semaine à changer : la carte le dit et le choix ne se touche plus. La carte
  des Réglages annonce la semaine d'effet AVANT le bouton « Enregistrer ».
- **Dans Réglages, la carte est REPLIÉE** (Guillaume, 19 décembre, « go
  ergonomie ABCD » : dépliée d'office, elle prenait plus d'un écran). Elle
  dit ce qui est en place — « 4 séances » ou « 5 séances · accent Jambes »,
  puis le résumé de la semaine (§7.1), jours placés compris — et porte un
  bouton, « Modifier », qui rouvre le choix tel qu'il est décrit ici. Un
  changement déjà enregistré pour la semaine suivante se lit carte repliée.
  Enregistrer la replie. À la dernière semaine, pas de bouton : « Ton cycle
  est à sa dernière semaine : il n’y a plus de semaine à changer. »
- Rangé sur la ligne du cycle (non indexé, sans migration, dans l'export).

## 6. Ce que ça change ailleurs

| Où                      | Effet                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| Durée de la semaine     | + 42 à 61 min (§4)                                                                                     |
| Records, bilan, Progrès | Rien à faire : mêmes identifiants d'exercice, la 2e séance compte comme une autre                      |
| Calendrier souple       | Rien à faire : la date reste « début + semaine × 7 + jour »                                            |
| Nutrition               | 5 jours d'entraînement au lieu de 4 : en perte ou maintien, la carte « Adapter ma cible » le proposera |
| Catalogue               | « quatre ou cinq séances par semaine »                                                                 |

## 7. Lot B — « Ma semaine » : placer ses séances (règle 5)

**VALIDÉ par Guillaume le 18 décembre (« go lot B »).** L'écran a été validé
sur maquette (la grille, une séance par ligne et un jour par colonne, avec le
résumé de la semaine au-dessus) ; ce qui suit écrit ce qu'il fait.

### 7.1 L'écran

- **Où** : au démarrage (« Deux réglages »), à la place de la liste « Ta
  semaine » jour par jour, dès que 4 ou 5 séances (et le groupe) sont
  choisis ; et dans Réglages, carte « Séances par semaine ».
- **La semaine posée d'avance** est celle du §1 (4 séances) ou du §4
  (5 séances). Qui ne touche à rien garde cette semaine.
- **Placer ses séances est FACULTATIF** (Guillaume, 18 décembre : « il lui
  sera d'abord proposé l'emploi du temps classique, suggéré par l'appli »).
  L'écran montre d'abord « Semaine proposée par l’appli. » et le résumé de
  la semaine ; dessous, la question de Guillaume, mot pour mot, « Souhaites-tu
  organiser ta semaine toi-même ? », et son bouton « Organiser ma semaine » :
  la grille ne s'ouvre qu'à ce bouton. Une semaine déjà placée s'annonce
  « Semaine placée par toi. », grille repliée elle aussi, sans la question,
  avec le bouton « Modifier ma semaine ». Les règles (§7.4) se lisent sans
  ouvrir la grille. Quand il n'y a plus de semaine à changer (dernière
  semaine du cycle) : le résumé seul.
- **Le résumé** : sept cases, lundi → dimanche, le jour puis la séance en
  abrégé (ÉPA, DOS, PEC, JAM ; la 2e : « JAM 2e ») ; un tiret = repos. Il
  suit chaque toucher.
- **La grille** : une ligne par séance, sept colonnes (L M M J V S D). À
  5 séances : la séance complète, la 2e, puis les trois autres dans l'ordre
  de la semaine du §4. À 4 séances : Épaules, Dos, Pecs, Jambes. Chaque case
  est cochée (la séance est ce jour-là), ouverte (un rond : jour possible)
  ou fermée (un tiret).
- Titre « Ma semaine », consigne « Touche la case du jour, sur la ligne de
  la séance. », légende « jour possible » / « jour fermé par une règle »,
  « Toucher un jour fermé dit pourquoi. »

### 7.2 Les jours fermés

Un jour est **fermé** pour une séance quand AUCUNE semaine qui respecte les
règles du §2 ne place cette séance ce jour-là. Il ne dépend donc pas de la
place des autres séances : pour une formule, les jours fermés ne changent
jamais.

À 4 séances, aucun jour n'est fermé (les 28 cases sont ouvertes). À
5 séances :

| Groupe accentué | Séance complète | 2e séance       | Les trois autres : jours ouverts                                                                 |
| --------------- | --------------- | --------------- | ------------------------------------------------------------------------------------------------ |
| Épaules         | lundi           | jeudi, vendredi | Dos : mardi à dimanche · Pecs : mercredi, samedi · Jambes : mercredi à samedi                    |
| Dos             | lundi           | jeudi, vendredi | Pecs, Jambes, Épaules : mardi à dimanche                                                         |
| Pecs            | lundi           | jeudi, vendredi | Dos : mardi à dimanche · Épaules : mercredi, samedi · Jambes : mardi, mercredi, samedi, dimanche |
| Jambes          | lundi           | jeudi, vendredi | Dos, Pecs : mardi à dimanche · Épaules : mercredi à samedi                                       |

Toucher un jour fermé écrit sa raison sous la grille, après la séance et le
jour (« Épaules · dimanche : La Barre au front reviendrait deux jours de
suite. ») :

| Cas                                                                     | Phrase                                                                               |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| La séance complète, un autre jour que le lundi                          | « La séance complète est toujours le lundi. »                                        |
| La 2e séance, un autre jour que le jeudi ou le vendredi                 | « La 2e séance tombe le jeudi ou le vendredi : deux jours au moins entre les deux. » |
| Une autre séance, le lundi                                              | « Le lundi est pris par la séance complète. »                                        |
| Pecs sous Épaules, Épaules sous Pecs (mardi, jeudi, vendredi, dimanche) | « Épaules et Pecs se suivraient. »                                                   |
| Jambes sous Épaules, Épaules sous Jambes (mardi, dimanche)              | « La Barre au front reviendrait deux jours de suite. »                               |
| Jambes sous Pecs (jeudi, vendredi)                                      | « Les autres séances n’auraient plus de place qui respecte les règles. »             |

### 7.3 Un toucher

Toucher une case ouverte y place la séance. La semaine affichée respecte
TOUJOURS les règles : il n'y a ni message d'erreur ni bouton fermé.

Quand la nouvelle place oblige d'autres séances à bouger, l'appli choisit la
semaine, dans cet ordre (choix de l'appli) :

1. la séance touchée est au jour touché ;
2. les séances que la personne a déjà placées elle-même pendant cette visite
   de l'écran restent à leur jour tant qu'une semaine le permet ; s'il faut
   en déplacer une, la plus anciennement placée cède la première ;
3. le moins de séances déplacées possible ;
4. à égalité, les séances déplacées bougent du moins de jours possible ;
5. à égalité encore, un choix fixe (les séances au plus tôt, ligne par
   ligne) : la même situation donne toujours la même semaine.

L'appli **dit ce qu'elle a déplacé**, au-dessus de la grille : « Pecs au
samedi. Les Épaules passent au jeudi. » — la séance touchée d'abord, puis
celles que l'appli a déplacées, dans l'ordre des lignes (« Les Épaules
passent au jeudi, le Dos au lundi. ») —, avec « Annuler » (le dernier
toucher seulement). Ce qui vient de bouger est entouré de vert dans le
résumé et dans la grille. « Revenir à la semaine proposée » n'apparaît que
si la semaine n'est plus celle du §1 ou du §4.

Mesuré (toutes les semaines possibles, tous les ordres de toucher) : aucune
impasse ; toute semaine qui respecte les règles s'atteint en 4 touchers au
plus ; depuis la semaine proposée, un toucher déplace au plus 3 autres
séances sous Épaules et sous Pecs, 2 ailleurs.

### 7.4 Les règles, lisibles à l'écran

Demande de Guillaume (18 décembre) : la personne doit pouvoir lire les
règles qui ouvrent et ferment ses jours — « ça renforce la compréhension du
programme et l'autonomie ». Sous la grille, un bloc replié « Les règles de
ta semaine ». Le texte, mot pour mot (les « pourquoi » sont de Claude,
validés tels quels par Guillaume) :

À 5 séances :

> 1. **Deux jours au moins entre les deux séances du même groupe.** Le
>    groupe récupère avant d’être retravaillé.
> 2. **La séance complète le lundi, la 2e le jeudi ou le vendredi.**
> 3. **Épaules et Pecs, jamais deux jours de suite.** Les deux séances font
>    travailler les épaules.
> 4. **Jamais le même exercice deux jours de suite.** La Barre au front est
>    dans les séances Épaules et Jambes : elles ne se suivent pas.
>
> La 2e séance ne reprend pas le 2e groupe de la séance (souvent les bras).
> Les abdos restent.
>
> Les jours fermés de la grille viennent de ces règles. Tout le reste est à
> toi : tes jours de repos, l’ordre de tes séances.

À 4 séances, seules les règles 3 et 4 s'affichent, numérotées 1 et 2, sans
la phrase de la 2e séance. La dernière phrase change (aucun jour n'y est
fermé, précision de Claude au codage) :

> Aucun jour n’est fermé : si deux séances ne peuvent pas se suivre, l’appli
> déplace l’autre et te le dit. Tout le reste est à toi : tes jours de repos,
> l’ordre de tes séances.

### 7.5 Enregistrer

- La semaine placée est rangée avec la formule du cycle (`places` : la place
  de chaque séance ; absente = la semaine proposée ; non indexé, sans migration, dans
  l'export). Une semaine relue qui ne respecte pas les règles est ignorée :
  la semaine proposée la remplace.
- Au démarrage : enregistrée à « C'est parti ». Dans Réglages : bouton
  « Enregistrer ma semaine », effet **à partir de la semaine suivante**
  (§5), annoncé avant le bouton.
- Changer de nombre de séances ou de groupe repose la semaine proposée.

### 7.6 Ce que ça change ailleurs

- Une séance déplacée garde son contenu, son titre et ses réglages (tempo de
  la Barre au front : celui de la séance, §4). Sa consigne nomme la séance
  au lieu du jour dès que la semaine n'est plus celle du document — à
  4 séances aussi.
- Durées, records, bilan, Progrès, calendrier souple, nutrition (le nombre
  de jours d'entraînement ne change pas) : rien à faire.

### 7.7 Limites écrites

- Les cases de la grille font 38 px de large sur 48 de haut ; la règle de
  l'appli est 48. Accepté sur maquette, à vérifier sur iPhone.
- Aucune limite de jours d'affilée : les règles n'en donnent pas, cinq jours
  de suite sont possibles.
- Un seul toucher peut déplacer jusqu'à trois autres séances (c'est dit et
  annulable).
- La bibliothèque des mouvements dit toujours les jours de la semaine à
  4 séances du document.

## 8. Hors de ce lot

**MASS FORCE.** Sa charge monte après chaque séance réussie (+2,5 %) et
baisse après deux échecs de suite : répéter une séance doublerait la vitesse
de progression. Il lui faut ses propres règles, plus tard.

## 9. Ce que Guillaume a tranché

- 18 décembre, « go 5 séances » : MASS CONGESTION seulement ; « jamais le
  même exercice deux jours de suite » ; le changement en cours de cycle vaut
  à partir de la semaine suivante ; les quatre libellés Épaules, Dos, Pecs,
  Jambes.
- 18 décembre, « go lot A » : la règle 3 se lit « jamais deux jours de
  suite » ; la liste du §3 et ses trois jugements ; les quatre semaines du
  §4, 2e séance le vendredi ; deux lots, A puis B.
- 18 décembre, lot B : la piste « une ligne par séance » ; la grille, séances
  en lignes et jours en colonnes (« je valide la grille ») ; le résumé de la
  semaine au-dessus, qui suit chaque toucher ; les règles lisibles par la
  personne (§7.4, texte à valider).
- 18 décembre, « go lot B » : le §7 tel quel — le texte des règles et ses
  « pourquoi », les six phrases des jours fermés, les 4 séances dans le lot.
- 18 décembre, après le codage : placer ses séances est facultatif — la
  semaine de l'appli d'abord, puis « Souhaites-tu organiser ta semaine
  toi-même ? » (sa phrase) et le bouton « Organiser ma semaine ».
- 19 décembre, « go ergonomie ABCD » (visuels avant / après) : les quatre
  groupes en deux rangées de deux, la phrase du groupe choisi une fois
  dessous ; la carte des Réglages repliée, avec « Modifier ».
