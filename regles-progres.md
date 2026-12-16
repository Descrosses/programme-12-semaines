# Progrès — règles

> **VALIDÉ par Guillaume le 4 décembre** (« progrès validé » : les six
> recommandations du §6 sont retenues telles quelles). Source de vérité du
> progrès ; des tests le relisent. **Lot 1 FAIT et en ligne ; lot 2 (§4) FAIT
> le 5 décembre** (« on continue sur la suite de l'audit ») ; lot 3 à venir.
>
> Chaque règle est un **choix de l'appli**, pas une recommandation
> scientifique, sauf mention contraire.

## 0. Le but

Que chaque utilisateur, dans **chaque univers** (POWER, MASS, LADIES, ME,
MYSELF & I), sache en 10 secondes **s'il progresse, sur quoi, et depuis
quand**, à partir de ce qu'il a réellement fait.

- **Lecture seule.** Rien de nouveau n'est saisi. Tout vient des séries déjà
  enregistrées (`sets`, `femmesSeances`). Aucune migration de la base.
- **Aucune formule.** Pas de 1RM estimé, pas de score : seulement des
  chiffres réalisés, comparés entre eux (règle « aucune formule validée »
  de MASS FORCE, étendue à tout MAJK).
- **Rien ne part du téléphone.**

## 1. Ce qui compte

| Donnée   | Compte                                                             | Ne compte pas                                                                                                                                        |
| -------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Série    | Validée, avec ses chiffres réels (charge, reps, mesure)            | Montée en charge et échauffement (jamais enregistrés), série marquée « Rep ratée » pour les records                                                  |
| Exercice | Son identifiant : un exercice = un historique                      | On ne fusionne JAMAIS deux identifiants (« Développé couché barre » de POWER et de MASS FORCE restent séparés : matériel et prescription différents) |
| Séance   | « Séance terminée », ou des séries validées                        | Une séance ouverte sans série                                                                                                                        |
| Période  | Tout l'historique du téléphone, cycles terminés et arrêtés compris | Un cycle effacé (« Recommencer → Effacer »)                                                                                                          |

## 2. Les records personnels

### 2.1 Ce qui est un record

| Type d'exercice              | Record quand…                                                                  | Exemple affiché                              |
| ---------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| Chargé (kg × reps)           | Aucune série précédente n'a fait **autant de kilos ET autant de reps ou plus** | « 100 kg × 5 — jamais fait autant à 5 reps » |
| Poids du corps (reps seules) | Plus de reps que jamais, sans lest                                             | « 14 tractions — ton maximum »               |
| Saut (cm)                    | Plus loin ou plus haut que jamais                                              | « Broad jump 248 cm — +6 cm »                |
| Sprint (s)                   | Plus court que jamais                                                          | « Sprint 10 m 1,78 s — −0,04 s »             |
| Test 1RM du combine          | 1RM mesuré plus haut que le précédent                                          | « Squat 1RM 140 kg — +10 kg »                |

**Pas de record** pour les portés (distance prescrite), les tenues (durée
prescrite), le conditioning et les séries ratées.

**Le premier passage sur un exercice n'est jamais un record.** Il faut au
moins une séance précédente sur ce même exercice ; sinon, chaque exercice de
la semaine 1 serait « record ».

### 2.2 Où on le voit

1. **À la validation de la série** : une ligne sous la série (« Record :
   100 kg × 5 »), sans animation ni son.
2. **Dans le bilan de fin de séance** (§3).
3. **Dans « Mes records »** (§4).

## 3. Le bilan de fin de séance

Affiché après « Séance terminée ». Aujourd'hui, ce bouton ramène
directement à la vue Semaine : rien ne montre ce qui vient d'être fait.
« Continuer » ferme le bilan et mène à la vue Semaine, comme avant.

| Ligne                          | Calcul                                                                                                                                                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Durée                          | De la première ouverture de la séance à « Séance terminée » (`startedAt` → `finishedAt`), déjà mesurée                                                                                                                                                            |
| Séries                         | Validées / prévues                                                                                                                                                                                                                                                |
| Tonnage                        | Somme de kg × reps des séries chargées validées (le poids du corps n'y entre pas, et l'écran le dit)                                                                                                                                                              |
| Records                        | Ceux de la séance (§2)                                                                                                                                                                                                                                            |
| Par rapport à la dernière fois | Pour chaque exercice déjà fait DANS LE MÊME PROGRAMME : la meilleure série d'aujourd'hui contre la meilleure de la séance précédente du même exercice : « +2,5 kg », « +1 rep », « = », « −5 kg » ; « · au cycle précédent » si cette séance est d'un autre cycle |

- **Même programme seulement** (Guillaume, 16 décembre : en S1 de MASS
  CONGESTION, le Roman side bench se comparait à sa dernière séance POWER,
  même identifiant, autre prescription). Un exercice jamais fait dans ce
  programme n'a pas de ligne. Les RECORDS, eux, restent sur tout
  l'historique (§1, §6 point 3).
- **Le recul est dit sans jugement.** « −5 kg » apparaît tel quel ; sous POWER,
  un jour orange ou rouge le rappelle (« séance allégée par le feu
  tricolore »).
- Pas de note, pas d'étoile, pas de confettis.

## 4. L'écran Progrès commun

Il s'ajoute à ce qui existe : POWER garde ses courbes contre le plan, MASS
FORCE ses cartes, MASS CONGESTION son volume. **LADIES récupère un onglet
Progrès** (retiré le 4 décembre parce qu'il était vide). **ME, MYSELF & I
perd son « À venir ».**

Quatre blocs, dans cet ordre :

1. **Ma régularité.** Une barre par semaine du cycle : séances faites /
   prévues. Le chiffre du cycle (« 18 séances sur 22 »). Pas de série de jours
   d'affilée, qui pousserait à s'entraîner fatigué.
2. **Mes records.** Les 10 derniers, du plus récent au plus ancien. « Voir
   tout » ouvre la liste complète, par exercice.
3. **Un exercice.** On choisit un exercice déjà fait. On voit une courbe de
   la meilleure série de chaque séance (kg, reps, cm ou s, selon le type) et
   la liste des séances.
4. **Tonnage par semaine.** Une barre par semaine (exercices chargés
   seulement).

### 4 bis. Précisions du lot 2 (choix de Claude en codant, à corriger si besoin)

- **Où il s'affiche.** POWER et MASS CONGESTION : un onglet « Bilan », placé
  et ouvert en PREMIER dans l'écran Progrès ; leurs onglets (Charges, Poids,
  Notes, Photos) ne changent pas. MASS FORCE : sous ses quatre cartes. ME,
  MYSELF & I et LADIES : c'est tout leur écran Progrès.
- **Régularité et tonnage** portent sur le cycle EN COURS ; **records et
  historique d'un exercice** sur tout l'historique du téléphone (§1).
- **Tonnage** : une barre par semaine jusqu'à la dernière semaine travaillée.
  Une semaine à venir n'a pas de barre ; une semaine passée sans série
  chargée en a une, à zéro.
- **Un exercice** : celui montré à l'ouverture est celui qui a le plus de
  séances. Sa courbe est en kilos, en répétitions si aucune série n'a jamais
  été lestée, en centimètres ou en secondes pour un saut ou un sprint.
- **Le nom d'un exercice** vient du programme qui l'a prescrit, ou du nom
  tapé à la main. Un identifiant inconnu s'affiche tel quel : aucun nom n'est
  deviné.
- **LADIES** : un tour validé compte pour une série. Les exercices en
  secondes (gainage) et en minutes (cardio) n'entrent pas. Maison et salle
  restent deux exercices. Ses records ne portent que sur ses séances LADIES.
- **LADIES, records et bilan — FAIT (5 décembre).** La ligne « Record »
  s'écrit sous le TOUR validé, le bilan s'affiche entre « Séance terminée »
  et Aujourd'hui. Mêmes règles que POWER et MASS (§2, §3), avec trois
  précisions propres aux circuits :
  - le bilan compte TOUS les tours validés, gainage compris (le compteur
    « 8 / 8 séries » de l'écran) ; le tonnage, les records et les écarts ne
    portent que sur les exercices en répétitions ;
  - les séances LADIES des autres cycles du téléphone comptent ;
  - deux séances faites le même jour sont rangées par leur heure de début ;
    sans heure, aucune n'est « avant » l'autre et aucun record n'est annoncé
    (jamais un faux record).
- **Pas fait** : le volume par groupe musculaire (lot 3).

## 5. Ce que l'appli ne fait pas

- Pas de 1RM estimé, de score global ni de « niveau ».
- Pas de comparaison avec d'autres personnes.
- Pas de notification ni de rappel.
- Pas de volume par groupe musculaire dans ce lot (lot suivant, avec les
  groupes de la bibliothèque).

## 6. Choix tranchés (VALIDÉS le 4 décembre : la réponse entre parenthèses est retenue)

1. **Record = « autant de kilos ET autant de reps ou plus » ?** (Oui. C'est
   la définition la plus simple qui évite de compter comme record 60 kg × 12
   quand on a déjà fait 100 kg × 5.) La règle exacte : une série est un record
   si aucune série précédente n'a à la fois une charge supérieure ou égale ET
   un nombre de reps supérieur ou égal, l'une des deux étant strictement
   inférieure aujourd'hui.
2. **Le premier passage n'est jamais un record ?** (Oui.)
3. **Records sur tout l'historique, pas seulement le cycle ?** (Oui. Un
   record de cycle 1 reste à battre au cycle 2.)
4. **Le bilan s'affiche entre « Séance terminée » et la vue Semaine ?**
   (Oui. Aujourd'hui, on revient à la Semaine sans rien voir de ce qui vient
   d'être fait.)
5. **Pas de série de jours d'affilée, seulement séances faites / prévues ?**
   (Oui. Elle valorise la quantité de jours, pas la qualité, et pousse à ne
   pas se reposer.)
6. **Ordre des lots.** (Lot 1 : records + bilan de séance. Lot 2 : écran
   Progrès commun et onglet LADIES. Lot 3 : volume par groupe musculaire.)
