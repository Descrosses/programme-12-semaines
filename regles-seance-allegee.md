# Alléger l'écran de séance

> **Statut : BROUILLON de Claude (5 décembre 2026) — RIEN à coder avant la
> validation de Guillaume ET le choix d'une variante sur la planche.**
> Suite de l'audit du 4 décembre (axe 4, « Simplicité et fluidité », 6/10 :
> « à une main, en salle, c'est beaucoup »).
>
> Chaque règle dit d'où elle vient : **mesure** (au navigateur, sur la
> séance réelle) ou **choix de Claude** (à valider). Les choix à trancher
> sont au §6.

---

## 0. Ce qui a été mesuré

Séance POWER, semaine 1, lundi (« Lower Strength — squat »), téléphone de
402 × 874 px, avant toute série validée.

| Mesure                                | Valeur                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| Hauteur de la page                    | 6 970 px, soit **8 écrans**                                                            |
| Boutons sur la page                   | **118**                                                                                |
| Mots affichés                         | 594                                                                                    |
| Avant le premier « Valider la série » | **1 081 px** : en-tête, « Démarrer », 6 mouvements d'échauffement, readiness (3 sauts) |
| Une carte d'exercice                  | 730 à 1 045 px, **13 à 24 boutons**                                                    |
| Bas de chaque carte                   | 4 boutons secondaires : Consignes, Remarque, Documenter, Remplacer cet exercice        |

Ce qui pèse le plus : **toutes les cartes restent ouvertes**, celles déjà
faites comme celles à venir. On fait défiler des exercices finis pour
retrouver celui en cours.

---

## 1. Ce qui ne bouge pas

Ces décisions de Guillaume restent telles quelles :

- les questions d'un exercice se posent **avant** ses séries ;
- MASS CONGESTION : l'encadré « Consignes d'exécution » reste **toujours
  visible** en tête de carte ;
- la montée en charge reste repliée par défaut ;
- le tempo reste en tête de carte ;
- superset : les cartes avant les tours, la fiche dans la station du tour en
  cours ;
- le readiness test reste avant la séance (POWER) ;
- aucune série n'est validée sans geste, aucune donnée n'est effacée.

---

## 2. Une seule carte ouverte : celle en cours

**Choix de Claude.**

- **La carte en cours** = le premier exercice dont il reste une série à
  valider. Elle est ouverte, comme aujourd'hui.
- **Un exercice fini** se replie en une ligne :
  « ✓ Pogo Jumps · 3 × 10 · fait ». La toucher la rouvre (pour corriger une
  série).
- **Un exercice à venir** se replie en une ligne : son nom et sa
  prescription (« Back Squat · 5 × 5 × 97,5 kg »). Le toucher l'ouvre :
  on peut toujours faire les exercices dans un autre ordre.
- Quand la dernière série d'un exercice est validée, la carte suivante
  s'ouvre **après le repos lancé**, sans faire défiler l'écran tout seul
  pendant qu'on lit.
- Un superset compte comme UN exercice : il reste ouvert tant qu'un de ses
  tours n'est pas fait.

---

## 3. Les actions secondaires dans un menu

**Choix de Claude.** Sur les quatre boutons du bas de carte, **« Consignes »
reste** (c'est l'aide qu'on cherche en salle, comme la fiche technique) ;
Remarque, Documenter et Remplacer cet exercice passent dans **un bouton
« Plus »**, qui ouvre une feuille avec les trois.

- Une remarque déjà écrite ou un exercice remplacé restent **dits sur la
  carte** (« 1 remarque », « Remplace : Back Squat »), pour ne pas cacher
  une information.
- La ligne « Ensuite » disparaît de la carte ouverte : l'exercice suivant
  est la ligne juste dessous.

## 4. L'échauffement replié une fois commencé

**Choix de Claude.** Après « Démarrer la séance », l'échauffement se replie
en une ligne « Échauffement · 2 / 6 cochés » ; le toucher le rouvre. Le
readiness reste ouvert tant qu'il n'est pas validé.

---

## 5. Ce qu'on vise, en chiffres

À vérifier au navigateur avant de proposer le déploiement :

| Mesure                                        | Aujourd'hui      | Visé             |
| --------------------------------------------- | ---------------- | ---------------- |
| Hauteur de la page en cours de séance         | 8 écrans         | 3 écrans au plus |
| Boutons sur la page                           | 118              | moins de 50      |
| Gestes pour valider une série                 | 1                | 1 (inchangé)     |
| Défilement pour retrouver l'exercice en cours | jusqu'à 6 écrans | aucun            |

Ces chiffres sont des objectifs, pas des promesses : ils seront mesurés sur
la même séance qu'au §0.

---

### Le comparatif sur la vraie appli (5 décembre)

Même séance, même moment (échauffement et readiness faits, Pogo Jumps et
Box Jump faits, Back Squat série 1 faite) : la page réelle d'aujourd'hui,
puis la même page repliée comme le dit B (simulation sur l'appli, pas une
maquette dessinée).

| Mesure                 | Aujourd'hui             | B                      |
| ---------------------- | ----------------------- | ---------------------- |
| Hauteur de la page     | 6 924 px (7,9 écrans)   | 2 303 px (2,6 écrans)  |
| « Valider la série 2 » | à 3 166 px (3,6 écrans) | à 1 067 px (1,2 écran) |
| Boutons                | 105                     | 21                     |
| Mots                   | 592                     | 215                    |

## 6. Les choix à trancher

| #   | Question                                                           | Recommandation de Claude                                                           |
| --- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| 1   | Laquelle des trois variantes de la planche ?                       | B, « une carte ouverte »                                                           |
| 2   | Un exercice fini se replie seul ?                                  | Oui, en une ligne qui se rouvre                                                    |
| 3   | Remarque, Documenter et Remplacer dans « Plus », Consignes gardé ? | Oui                                                                                |
| 4   | L'échauffement replié après « Démarrer » ?                         | Oui                                                                                |
| 5   | Pour quels programmes ?                                            | POWER, MASS, importés. LADIES dans un second temps (ses tours sont déjà regroupés) |

---

## 7. Les risques, dits d'avance

- **C'est l'écran le plus utilisé de l'appli.** Une erreur ici se voit à
  chaque séance. Les tests de séance existants (plus de 100) doivent tous
  rester verts.
- **Le contraste S9-11** (lourd puis explosif) et les supersets ont des
  cartes à deux étages : ce sont eux qu'il faudra regarder en premier.
- **Replier, c'est cacher.** Un exercice oublié en bas de séance se voit
  moins. D'où la ligne repliée qui dit toujours « à venir » et le compteur
  « 2 / 6 exercices terminés » en haut, déjà là.

Ordre de grandeur : 10 à 14 h, tests compris.
