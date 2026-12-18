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
> **Lot A (règles 1 à 4) : FAIT. Lot B (règle 5) : pas codé**, voir §7.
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
- **Ce que dit chaque groupe** : « Lundi : la séance complète. Vendredi :
  la même, sans les triceps ni les biceps. » (les groupes retirés sont lus
  dans le titre de la séance) ; sous Dos : « Lundi et vendredi : la même
  séance. » Le groupe choisi, la semaine s'affiche jour par jour, repos
  compris.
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
- Rangé sur la ligne du cycle (non indexé, sans migration, dans l'export).

## 6. Ce que ça change ailleurs

| Où                      | Effet                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| Durée de la semaine     | + 42 à 61 min (§4)                                                                                     |
| Records, bilan, Progrès | Rien à faire : mêmes identifiants d'exercice, la 2e séance compte comme une autre                      |
| Calendrier souple       | Rien à faire : la date reste « début + semaine × 7 + jour »                                            |
| Nutrition               | 5 jours d'entraînement au lieu de 4 : en perte ou maintien, la carte « Adapter ma cible » le proposera |
| Catalogue               | « quatre ou cinq séances par semaine »                                                                 |

## 7. Lot B — placer ses séances (règle 5) : PAS CODÉ

Accord de principe de Guillaume (« go lot A » : A d'abord, B ensuite).
**Maquette avant le code** (nouvel écran).

- Une carte « Ma semaine » — au démarrage et dans Réglages. La semaine du
  §4 (ou celle du §1) est posée d'avance.
- À 5 séances : le lundi est fixé, la 2e se choisit jeudi ou vendredi, les
  trois autres se placent sur les jours restants.
- À 4 séances : les quatre séances se placent librement (règles 3 et 5
  seulement). 336 semaines possibles.
- L'appli ne propose que les jours permis et dit pourquoi un jour est
  fermé. Aucune limite de jours d'affilée : les règles n'en donnent pas.
- En cours de cycle : à partir de la semaine suivante, comme au §5.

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
