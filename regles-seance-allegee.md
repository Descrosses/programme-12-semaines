# Alléger l'écran de séance

> **Statut : VALIDÉ par Guillaume le 5 décembre 2026 (« go B », après le
> comparatif d'écrans) — variante B, « une carte ouverte », les cinq
> recommandations du §6 retenues. CODÉ le même jour pour POWER, MASS et les
> programmes importés.**
> Suite de l'audit du 4 décembre (axe 4, « Simplicité et fluidité », 6/10 :
> « à une main, en salle, c'est beaucoup »).
>
> Deux phrases du brouillon ont été CORRIGÉES en codant, parce qu'elles
> auraient gêné en salle (§2, le recalage de l'écran ; §4, le moment où
> l'échauffement se replie). Elles sont signalées à leur place.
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
  série). Un record battu dans la séance reste écrit sur cette ligne.
- **Un exercice à venir** se replie en une ligne : son numéro, son nom, sa
  prescription et « à venir » (« 03 · Back Squat · 5 × 5 × 97,5 kg »). Le
  toucher l'ouvre : on peut toujours faire les exercices dans un autre
  ordre. Commencé hors de son tour, il dit « 1 / 3 séries ».
- Une carte rouverte à la main porte un bouton « Replier ». La carte en
  cours, elle, ne se replie pas.
- Quand la dernière série d'un exercice est validée, le repos est lancé, la
  carte se replie et la suivante s'ouvre. **Corrigé en codant** : le
  brouillon disait « sans faire défiler l'écran ». Or la page raccourcit à
  ce moment-là : sans rien faire, l'écran tombait au milieu de la carte
  suivante. L'écran se **cale** donc sur la ligne de l'exercice fini — un
  saut net, sans animation ; la carte suivante est juste dessous.
- Un superset compte comme UN exercice : il reste ouvert tant qu'un de ses
  tours n'est pas fait.
- **Contraste (S9-11)** : la carte du lourd reste ouverte tant que le saut
  de la dernière série n'est pas validé. Ce « saut à faire » est **écrit sur
  la série lourde** (Guillaume, 5 décembre : « règle ce problème ») : quitter
  la séance entre la série lourde et le saut, puis revenir, retrouve le
  bouton du saut. Une série notée avant ce changement n'attend rien.
- Une consigne « à lire, hors suivi » d'un programme importé n'a aucune
  série : sa ligne dit « à lire », elle n'est jamais « en cours ».

---

## 3. Les actions secondaires dans un menu

**Choix de Claude.** Sur les quatre boutons du bas de carte, **« Consignes »
reste** (c'est l'aide qu'on cherche en salle, comme la fiche technique) ;
Remarque, Documenter et Remplacer cet exercice passent dans **un bouton
« Plus »**, qui ouvre une feuille avec les trois.

- Une remarque déjà écrite reste **dite sur la carte** : un bouton
  « 1 remarque » à côté de « Consignes », qui l'ouvre en un geste (les
  remarques des semaines passées comptent : c'est avant de charger la barre
  qu'on les relit). Un exercice remplacé garde son bandeau « À la place
  de… ».
- La ligne « Ensuite » disparaît de la carte ouverte : l'exercice suivant
  est la ligne juste dessous.

## 4. L'échauffement replié une fois commencé

**Choix de Claude.** L'échauffement se replie en une ligne
« Échauffement · 2 / 6 cochés » ; le toucher le rouvre.

**Corrigé en codant** : le brouillon le repliait dès « Démarrer la
séance ». Or c'est juste après ce bouton qu'on lit la liste pour
s'échauffer. Il se replie donc quand **tout est coché**, ou à la **première
série validée**, ou quand la séance est terminée — jamais au seul appui sur
« Démarrer ».

Le readiness reste ouvert tant qu'il n'est pas validé. Validé, il tient sur
une ligne (« Readiness · VERT (+2 %) ») ; **ce qu'il change à la séance
reste écrit dessous**, et le toucher rouvre les trois sauts.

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

### Mesuré sur le code livré (5 décembre)

Même séance, même moment que le comparatif ci-dessus.

| Mesure                 | Aujourd'hui | Simulation de B | B, codé                |
| ---------------------- | ----------- | --------------- | ---------------------- |
| Hauteur de la page     | 6 924 px    | 2 303 px        | 2 397 px (2,7 écrans)  |
| « Valider la série 2 » | à 3 166 px  | à 1 067 px      | à 1 133 px (1,3 écran) |
| Boutons                | 105         | 21              | 28                     |
| Mots                   | 592         | 215             | 209                    |

Les objectifs du §5 sont tenus en cours de séance. **À l'ouverture, avant
tout geste, la page fait encore 2 760 px (3,2 écrans)** : l'échauffement et
le readiness sont alors ouverts, c'est voulu. Un superset rouvert reste
long (deux fiches et ses tours) : son intérieur n'a pas été touché.

## 6. Les choix tranchés (« go B »)

| #   | Question                                                           | Retenu                                                                             |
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
