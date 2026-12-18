# MASS CONGESTION — la semaine à 5 séances, révision

> **BROUILLON de Claude (18 décembre), RIEN à coder avant validation.**
> Guillaume a donné cinq règles (18 décembre, après la première version) :
> « 1 - minimum deux jours entre deux séances identiques. 2 - lorsqu'il y a
> 5 séances/semaine : séance qui sera doublée placée le lundi puis le jeudi
> ou vendredi. 3 - éviter d'enchaîner une séance épaule avec une séance
> pecs, et vice et versa. 4 - la séance qui est doublée : la 2e séance est
> identique à une exception : elle ne contient pas les exercices du 2e
> groupe musculaire ciblé dans cette séance. Ce sont souvent les bras. […]
> On gardera les abdos en revanche. 5 - possibilité pour l'utilisateur de
> placer ses séances afin de créer sa semaine type en fonction de ses
> envies tout en respectant les règles précédentes ? »
>
> Une fois validé, ce fichier **remplace** `regles-mass-cinq-seances.md`
> (§2 : le jour de la séance répétée ; « à l'identique »). La première
> version est codée sur la branche mais **n'a jamais été déployée** : elle
> ne doit pas l'être.
>
> Chaque règle est un **choix de Guillaume ou de l'appli**, pas une
> recommandation scientifique.

## 1. Les règles, et comment l'appli les lit

| N°  | Règle de Guillaume                                              | Lecture proposée                                                                                                                                                                                           |
| --- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Minimum deux jours entre deux séances identiques                | Deux jours ENTRE les deux : lundi → jeudi passe (mardi et mercredi entre), lundi → mercredi non. La semaine tourne : vendredi → lundi passe (samedi et dimanche entre).                                    |
| 2   | La séance doublée : le lundi, puis le jeudi ou le vendredi      | Telle quelle. Lundi = la séance complète ; jeudi ou vendredi = la 2e, allégée (règle 4).                                                                                                                   |
| 3   | Éviter d'enchaîner Épaules et Pecs, dans les deux sens          | **Jamais deux jours de suite** (dimanche → lundi compris), séance complète ou allégée. Un jour de repos entre les deux suffit. **À confirmer** : voir l'encadré dessous.                                   |
| 4   | La 2e séance sans les exercices du 2e groupe ; abdos gardés     | Liste au §2.                                                                                                                                                                                               |
| 5   | L'utilisateur place ses séances, dans le respect des règles     | §4.                                                                                                                                                                                                        |
| +   | Jamais le même exercice deux jours de suite (validée le 18 déc) | **Gardée.** Elle ne concerne qu'un exercice : la Barre au front (Épaules complète ET Jambes complète). Ces deux séances ne se suivent donc jamais d'un jour à l'autre. Les séances allégées ne l'ont plus. |

**Règle 3 — l'autre lecture, et ce qu'elle coûte.** Si « enchaîner » veut
dire « deux séances qui se suivent, même avec un jour de repos entre »,
alors sous l'accent Épaules ou Pecs il ne reste que **2 semaines
possibles**, toutes deux avec **cinq jours d'affilée** (par exemple lundi
Épaules, mardi Dos, mercredi Pecs, jeudi Jambes, vendredi Épaules, week-end
libre). Plus aucun choix pour la règle 5. Avec la lecture « deux jours de
suite » : 12 semaines possibles sous Épaules, 12 sous Pecs, 52 sous Dos, 48
sous Jambes.

## 2. La 2e séance (règle 4) : ce qui est retiré

Le 2e groupe = celui que le titre de la séance nomme après le premier.
Aucun superset ne mélange les deux groupes : on retire des lignes entières.

| Accent  | Séance du lundi (complète) | Retiré de la 2e séance                                               | Gardé                                                                                                                                 | Séries  | Durée           |
| ------- | -------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------- |
| Épaules | Épaules, triceps, biceps   | Le superset Barre au front + Curl barre EZ                           | Oiseau à la machine, Développé militaire Smith, Élévations latérales, Élévations frontales, Oiseau sur banc, Gainage debout           | 26 → 18 | ≈ 59 → ≈ 47 min |
| Dos     | Dos                        | Rien : la séance n'a pas de 2e groupe                                | Tout, Shrugs haltères et Ab wheel compris                                                                                             | 23 → 23 | ≈ 61 → ≈ 61 min |
| Pecs    | Pecs, biceps               | Curl haltères debout alterné, Curl machine                           | Écarté poulie basse, Développé incliné Smith, Développé couché haltères, superset Écarté couché + Pull over haltère, Roman side bench | 24 → 18 | ≈ 61 → ≈ 46 min |
| Jambes  | Jambes, triceps            | Le superset Barre au front + Dips sur banc, Extension triceps poulie | Squat Smith, Leg extension, Leg curl allongé, Fentes haltères, Relevé de buste                                                        | 24 → 15 | ≈ 56 → ≈ 42 min |

Trois jugements de Claude, à valider :

- **Shrugs haltères** (trapèzes) restent dans le Dos : ce n'est pas un 2e
  groupe écrit au titre.
- **Pull over haltère** reste dans les Pecs : il est en superset avec
  l'écarté couché.
- **Accent Dos** : la 2e séance est identique à la première.

Titre de la 2e séance : le premier groupe seul, « Épaules · 2e de la
semaine », « Dos · 2e de la semaine », « Pecs · 2e de la semaine »,
« Jambes · 2e de la semaine ». Les séries, les techniques et les consignes
des exercices gardés ne changent pas ; mêmes identifiants (records, bilan,
Progrès : rien à faire).

## 3. La semaine proposée par défaut

Une seule forme pour les quatre accents : **lundi, mardi, mercredi —
repos jeudi — vendredi, samedi — repos dimanche**. Jamais plus de trois
jours d'affilée, dimanche libre comme à 4 séances, la 2e séance le
vendredi (trois jours après la première, deux jours avant la suivante).

| Accent  | Lundi                    | Mardi        | Mercredi                 | Jeudi | Vendredi     | Samedi                   | Dimanche | Semaine   |
| ------- | ------------------------ | ------------ | ------------------------ | ----- | ------------ | ------------------------ | -------- | --------- |
| Épaules | Épaules, triceps, biceps | Dos          | Pecs, biceps             | repos | Épaules · 2e | Jambes, triceps          | repos    | ≈ 284 min |
| Dos     | Dos                      | Pecs, biceps | Jambes, triceps          | repos | Dos · 2e     | Épaules, triceps, biceps | repos    | ≈ 298 min |
| Pecs    | Pecs, biceps             | Dos          | Épaules, triceps, biceps | repos | Pecs · 2e    | Jambes, triceps          | repos    | ≈ 283 min |
| Jambes  | Jambes, triceps          | Dos          | Pecs, biceps             | repos | Jambes · 2e  | Épaules, triceps, biceps | repos    | ≈ 279 min |

À 4 séances la semaine fait ≈ 237 min : la 5e ajoute 42 à 61 min.

Pourquoi ces lignes : sous Épaules et sous Pecs, cette forme n'admet
**qu'une** répartition qui respecte les règles ; sous Dos et sous Jambes,
les trois autres séances gardent l'ordre du programme (Épaules → Dos →
Pecs → Jambes, en tournant).

**Limite écrite.** Sous l'accent Épaules ou Pecs, les biceps travaillent
trois jours de suite, lundi, mardi, mercredi (curls, puis le Dos, puis
curls). Aucune règle ne l'interdit, et la semaine à 4 séances enchaîne déjà
biceps le lundi et Dos le mardi. Qui veut l'éviter le pourra par la règle 5
(par exemple, sous Épaules : lundi Épaules, mardi Dos, jeudi Épaules · 2e,
vendredi Jambes, samedi Pecs).

## 4. Placer ses séances (règle 5)

- **Où** : une carte « Ma semaine » — au démarrage (sous le choix 4 / 5) et
  dans Réglages. La semaine du §3 (ou la semaine d'origine à 4 séances) est
  posée d'avance : qui ne touche à rien garde la proposition.
- **À 5 séances** : le lundi est fixé (séance complète de l'accent) ; la 2e
  se choisit jeudi ou vendredi ; les trois autres se placent sur les jours
  restants.
- **À 4 séances** : les quatre séances se placent librement (la règle 2 ne
  s'applique pas, rien n'est doublé). 336 semaines possibles.
- **L'appli ne propose que les jours permis** et dit pourquoi un jour est
  fermé (« Pecs : pas la veille ni le lendemain des Épaules »). Une semaine
  qui enfreint une règle ne peut pas être enregistrée.
- **Aucune limite de jours d'affilée** : les règles de Guillaume n'en
  donnent pas, l'appli n'en invente pas. Cinq jours de suite restent
  possibles.
- **En cours de cycle** : comme aujourd'hui, le changement vaut à partir de
  la semaine suivante ; les semaines entamées gardent leur forme.
- **Maquette avant le code** (nouvel écran).

## 5. Ce qui reste de la première version

Gardé tel quel : 4 séances par défaut, le choix au démarrage (« Deux
réglages »), la carte des Réglages, « à partir de la semaine N », le
rangement sur la ligne du cycle, 5 jours d'entraînement pour la nutrition,
MASS FORCE hors du lot.

Remplacé : le jour de la séance répétée (mercredi, vendredi, dimanche,
mercredi → le tableau du §3, les autres séances changent de jour), « la
même, exercice pour exercice » (→ §2), le titre long.

## 6. Deux lots

- **Lot A** — règles 1 à 4 : la 2e séance allégée et la semaine du §3.
  Remplace ce qui est codé. Environ la moitié du travail de la première
  version (une quarantaine de tests à réécrire).
- **Lot B** — règle 5 : « Ma semaine », pour 4 et 5 séances. Un écran
  nouveau, donc une maquette d'abord. C'est aussi la réponse au « changer
  durablement ses jours » resté en attente du calendrier souple, pour MASS
  CONGESTION seulement.

## 7. À trancher par Guillaume

1. **Règle 3** : « jamais deux jours de suite » (recommandé), ou « jamais
   deux séances qui se suivent, même avec un repos entre » (cinq jours
   d'affilée obligatoires sous Épaules et Pecs).
2. **La liste du §2** : les exercices retirés, et les trois jugements
   (shrugs gardés, pull over gardé, Dos identique).
3. **Les quatre semaines du §3**, 2e séance le vendredi.
4. **Garder « jamais le même exercice deux jours de suite »** (Barre au
   front : Épaules complète et Jambes complète jamais collées).
5. **Deux lots** : A d'abord, B ensuite avec maquette ; B vaut aussi à 4
   séances.
