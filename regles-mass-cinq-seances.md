# MASS CONGESTION — 4 ou 5 séances par semaine

> **VALIDÉ par Guillaume le 18 décembre (« go 5 séances »), les cinq choix
> du §6 retenus. Source de vérité du code** (`programmes/mass4/cinqSeances.ts`,
> relu par `cinqSeances.test.ts`).
> Demande de Guillaume (18 décembre) : « Possibilité de choisir 4 ou 5
> séances/semaine : si 5 séances, l'utilisateur se verra demander sur quel
> groupe musculaire mettre l'accent. […] la séance du programme
> correspondant à ce groupe musculaire sera dupliquée dans la semaine en
> veillant à avoir au moins une séance différente avant et après celle-ci
> […] l'ordre des autres séances restera la même. »
>
> Chaque règle est un **choix de l'appli**, pas une recommandation
> scientifique, sauf mention contraire.
>
> **Révision en cours (18 décembre).** Guillaume a donné cinq nouvelles
> règles : voir `regles-mass-semaine-type.md` (brouillon). Ce fichier décrit
> la version codée sur la branche, **jamais déployée** ; le §2 (jour de la
> séance répétée, « exercice pour exercice ») sera remplacé.

## 1. La semaine d'aujourd'hui

| Jour     | Séance                   | Durée    | Exercices en commun avec une autre séance |
| -------- | ------------------------ | -------- | ----------------------------------------- |
| Lundi    | Épaules, triceps, biceps | ≈ 59 min | Barre au front (aussi le samedi)          |
| Mardi    | Dos                      | ≈ 61 min | —                                         |
| Mercredi | repos                    |          |                                           |
| Jeudi    | Pecs, biceps             | ≈ 61 min | —                                         |
| Vendredi | repos                    |          |                                           |
| Samedi   | Jambes, triceps          | ≈ 56 min | Barre au front (aussi le lundi)           |
| Dimanche | repos                    |          |                                           |

Les quatre semaines sont identiques. La 5e séance ne peut aller que sur un
jour libre : mercredi, vendredi ou dimanche.

## 2. Où va la séance répétée

Trois règles, dans cet ordre :

1. **Une séance différente avant ET après** (la règle de Guillaume). La
   semaine tourne : après le dimanche vient le lundi suivant.
2. **Jamais le même exercice deux jours de suite** (choix de Claude). Sans
   elle, l'accent « Épaules » posé le vendredi mettrait la barre au front le
   vendredi ET le samedi.
3. S'il reste plusieurs jours : celui qui **espace le mieux** les deux
   séances répétées (le plus long des deux plus courts écarts).

Ce que ces règles donnent, pour chaque accent :

| Accent  | Séance répétée           | Jour     | Écarts entre les deux | Pourquoi pas les autres jours                                        |
| ------- | ------------------------ | -------- | --------------------- | -------------------------------------------------------------------- |
| Épaules | Épaules, triceps, biceps | Mercredi | 48 h puis 120 h       | Vendredi : barre au front vendredi et samedi. Dimanche : lundi après |
| Dos     | Dos                      | Vendredi | 72 h puis 96 h        | Mercredi : Dos la veille. Dimanche : écarts de 120 h puis 48 h       |
| Pecs    | Pecs, biceps             | Dimanche | 72 h puis 96 h        | Mercredi : Pecs le lendemain. Vendredi : Pecs la veille              |
| Jambes  | Jambes, triceps          | Mercredi | 96 h puis 72 h        | Vendredi : Jambes le lendemain. Dimanche : Jambes la veille          |

L'ordre des quatre séances d'origine ne bouge jamais. La séance répétée est
**la même, exercice pour exercice** (mêmes séries, même technique) ; son
titre porte « · 2e de la semaine ».

**Limite écrite.** Les petits muscles se croisent quand même : accent
Épaules = biceps le mercredi puis le jeudi (exercices différents). Aucune
des trois règles ne l'empêche, et l'interdire supprimerait l'accent
Épaules.

## 3. Le choix

- **Quand** : au démarrage du cycle, sur l'écran « Un réglage » (il
  devient « Deux réglages » sous MASS CONGESTION) : « Combien de séances
  par semaine ? 4 / 5 », puis, si 5, « Sur quel groupe veux-tu mettre
  l'accent ? Épaules / Dos / Pecs / Jambes ». Chaque groupe dit le jour où
  sa séance revient.
- **Par défaut : 4.** Un cycle déjà commencé reste à 4 séances, au jour près.
- **Le changer en cours de cycle** : dans Réglages, il vaut **à partir de la
  semaine suivante**. Les semaines passées gardent leur forme : une séance
  faite un mercredi reste dans l'historique.
- **Précisions de calcul** (choix de l'appli). « Semaine suivante » = celle
  qui suit la semaine du calendrier ET toute semaine entamée (une séance
  commencée, terminée ou marquée « non faite ») : une séance faite en avance
  ne change pas la forme de sa semaine. Tant qu'aucune séance n'est entamée,
  le choix vaut pour tout le cycle. À la dernière semaine, il n'y a plus de
  semaine à changer : la carte le dit et le choix ne se touche plus. La carte
  des Réglages annonce la semaine d'effet AVANT le bouton « Enregistrer ».
- Rangé sur la ligne du cycle (non indexé, sans migration, dans l'export).

## 4. Ce que ça change ailleurs

| Où                      | Effet                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| Durée de la semaine     | + 56 à 61 min (une séance de plus)                                                                     |
| Records, bilan, Progrès | Rien à faire : mêmes identifiants d'exercice, la 2e séance compte comme une autre                      |
| Calendrier souple       | Rien à faire : la date reste « début + semaine × 7 + jour »                                            |
| Nutrition               | 5 jours d'entraînement au lieu de 4 : en perte ou maintien, la carte « Adapter ma cible » le proposera |
| Catalogue               | « quatre séances par semaine » devient « quatre ou cinq »                                              |

## 5. Hors de ce lot

**MASS FORCE.** Sa charge monte après chaque séance réussie (+2,5 %) et
baisse après deux échecs de suite : répéter une séance doublerait la vitesse
de progression. Il lui faut ses propres règles, plus tard.

## 6. Ce que Guillaume a tranché (18 décembre, « go 5 séances »)

1. **MASS CONGESTION seulement** pour ce lot (voir §5).
2. **La règle « jamais le même exercice deux jours de suite »** (§2,
   règle 2) est retenue. Sans elle, Épaules irait le mercredi OU le
   vendredi.
3. **Pecs le dimanche** : accepté (seul jour qui respecte la règle 1).
4. **Changer en cours de cycle = à partir de la semaine suivante.**
5. **Les quatre libellés** : Épaules, Dos, Pecs, Jambes.
