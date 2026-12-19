# Règles — la fin d'un cycle

**Statut : lot 1 VALIDÉ le 19 décembre** (Guillaume, sur maquette : « go fin
de cycle lot 1 »). Le lot 2 (§8) n'est pas codé.

**Révision du 19 décembre** (Guillaume, après le déploiement, « go seuil
80 ») : « Pour qu'un programme soit terminé, il doit y avoir au moins 80 % du
programme de fait et le combiné de la dernière semaine fait, au moins sur les
mouvements principaux, s'il y a combiné. » Le §1 porte désormais ces deux
conditions ; le lot 1 clôturait sans aucun seuil.

Le constat de départ (Guillaume, 19 décembre) : « J'ai terminé le programme
POWER 1, rien ne me l'indique. » Sous POWER, MASS et les programmes importés,
rien ne faisait jamais passer un cycle à « terminé » : il restait « en cours »
pour toujours, l'Accueil disait « En cours », le catalogue « Reprendre ».

Ce fichier est la source de vérité. Un test le relit (`data/finDeCycle.test.ts`).

---

## 1. Quand un cycle se termine

POWER, MASS et les programmes importés. LADIES n'est pas concernée : son
cycle se clôt déjà seul, quand plus aucune séance n'attend.

### 1.1 Les deux conditions pour terminer

Un cycle ne peut passer à « terminé » que si les DEUX conditions sont
remplies :

1. **Au moins 80 % des séances du programme sont faites.** Séances « faites »
   ÷ séances prévues (toutes les séances du programme, semaine 0 comprise ;
   même compte que le §4.2). Le minimum est arrondi vers le haut : POWER, 52
   séances sur 65 ; MASS CONGESTION, 13 sur 16 (16 sur 20 à cinq séances).
   Une séance « non faite » ne compte pas.
2. **Le combine final est mesuré sur les mouvements principaux, quand le
   programme a un combine en dernière semaine.** Seul POWER en a un. Ses
   mouvements principaux sont les cinq 1RM de la semaine 12 : Back Squat 1RM,
   Bench 1RM, Deadlift 1RM, Tractions lestées 1RM, Push Press 1RM. Chacun
   doit avoir sa mesure de la semaine 12. Les sauts, les sprints, les
   tractions strictes et les tests d'abdos ne bloquent pas. MASS et les
   programmes importés n'ont pas de combine final : la première condition
   suffit.

### 1.2 Quand la clôture a lieu

Les deux conditions remplies, un cycle « en cours » passe à « terminé » dans
deux cas, et deux seulement :

1. **À « Séance terminée » de la DERNIÈRE séance du programme** (dernière
   semaine, dernier jour d'entraînement). Le bilan de séance s'affiche comme
   d'habitude ; son bouton « Continuer » ouvre alors l'écran « Cycle terminé »
   au lieu de la Semaine.
2. **Par le bouton « Clore ce cycle et voir mon bilan »**, proposé quand le
   cycle est arrivé au bout (la date de sa dernière séance est passée, ou sa
   dernière séance est faite) et qu'il est encore « en cours ». Il se
   confirme.

Rien d'autre ne clôt un cycle : ni une date, ni l'ouverture d'un écran.

### 1.3 Arrivé au bout sans remplir les conditions

Le cycle ne se termine pas : il reste « en cours ». La carte (§2) dit ce qui
manque, en chiffres, et propose deux sorties :

- **faire ce qui manque** : les séances restent ouvertes, même en retard, et
  les tests du combine final se saisissent dans l'onglet Combine. Dès que les
  conditions sont remplies, la carte propose de clore ;
- **« Arrêter ce cycle »** (confirmé) : le cycle passe à « arrêté », sa date
  de fin est le jour de l'arrêt. Rien n'est effacé. Un cycle arrêté n'a pas
  d'écran « Cycle terminé » et n'ouvre pas l'étape suivante du parcours. Le
  programme affiché ne change pas.

Pas d'effet rétroactif : un cycle déjà « terminé » le reste.

Ce que la clôture fait : le cycle passe à « terminé », sa date de fin est le
jour de la clôture. Rien n'est effacé. Le programme affiché ne change pas.

Ce qu'elle ne fait pas :

- un cycle terminé ne se rouvre pas (décocher « Séance terminée » ne le
  rouvre pas) ; ses séances restent lisibles et corrigeables ;
- un cycle « arrêté » (« Recommencer à zéro ») n'est jamais terminé : il n'a
  pas d'écran « Cycle terminé » ;
- LADIES n'a pas encore ces conditions : son cycle se clôt seul, même avec
  des séances « non faites » (à traiter avec son écran, lot 2).

## 2. Où se trouve la carte du cycle arrivé au bout

- **Accueil** : une carte par cycle « en cours » arrivé au bout, que ce soit
  le programme affiché ou non.
- **Aujourd'hui** : la même carte, pour le programme affiché.

La carte dit le nom du programme et sa durée.

- **Conditions remplies** : le bouton « Clore ce cycle et voir mon bilan ».
  Le premier toucher demande confirmation ; le second clôt et ouvre l'écran
  « Cycle terminé ».
- **Conditions non remplies** : « Pour terminer ce programme : », puis une
  ligne par condition manquante — les séances (« 41 séances faites sur 65 :
  il en faut 52. ») et, pour POWER, les tests du combine final sans mesure,
  nommés. Dessous, la phrase qui dit que les séances restent ouvertes. Sur
  l'Accueil, « Ouvrir ce programme » y mène (il devient le programme
  affiché). Puis « Arrêter ce cycle », qui se confirme.

Un cycle arrêté qui reste le programme affiché : l'Accueil dit « Arrêté » sur
sa carte et propose « Et maintenant ? » ; Aujourd'hui porte une carte « Cycle
arrêté » qui mène au catalogue.

**Le titre d'Aujourd'hui, une fois le calendrier fini, suit l'état du cycle**
(avant, il disait « 12 semaines bouclées · Programme terminé » dans tous les
cas, ce qui contredisait la carte) :

- cycle terminé, ou conditions remplies : « 12 semaines bouclées », sous-titre
  « Programme terminé » — inchangé ;
- conditions non remplies : « Calendrier terminé », sans sous-titre ;
- cycle arrêté : « Cycle arrêté », sans sous-titre.

Le renvoi « Regarde l'écran Progression pour comparer tes trois combines »
(POWER) ne s'affiche que dans le premier cas.

## 3. Où se retrouve l'écran « Cycle terminé »

- **Accueil** : la carte du programme affiché dit « Terminé » au lieu de
  « En cours », avec « Voir mon bilan ». Dessous, « Et maintenant ? » mène au
  catalogue.
- **Aujourd'hui** : une carte « Cycle terminé » en tête.
- **Parcours** : « Voir mon bilan » sous chaque cycle terminé (pas sous un
  cycle arrêté, pas sous LADIES tant que le lot 2 n'est pas fait).

## 4. L'écran, dans cet ordre

L'écran lit un cycle TERMINÉ, par son numéro : il ne dépend pas du programme
affiché. Il n'enregistre rien. Ton : des mots, ni confettis, ni étoiles, ni
note.

### 4.1 Féliciter

- la pastille « Cycle terminé » ;
- « Bravo. » puis la durée du programme : « 12 semaines bouclées. » ;
- le nom du programme ;
- les dates : « Du 28 septembre au 20 décembre. » (date de début, date de
  clôture), puis « Voici ce que tu as fait, et ce que ça a donné. » Sans date
  de début, la phrase seule.

### 4.2 Ton cycle en chiffres

Trois chiffres, sur CE cycle seulement :

| Chiffre                  | Règle                                                                                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| séances faites / prévues | séances « faites » du cycle ; prévues = toutes les séances du programme, semaine 0 comprise ; jamais plus de faites que de prévues (règle du Progrès, `regles-progres.md` §4) |
| records battus           | les records du Progrès (`regles-progres.md` §2) dont la série appartient à ce cycle                                                                                           |
| tonnes soulevées         | le tonnage du Progrès (séries chargées, poids du corps exclu), en tonnes : une décimale sous 10 t, entier au-delà ; sous une tonne, en kilos                                  |

Aucune série chargée : la tuile dit « — » et « aucune série chargée », jamais
« 0 t ».

### 4.3 Tes perfs : avant · après — POWER seulement

Le combine initial contre la semaine 12, lus par les règles de
`regles-bilan-s12.md` (§1 à §3), sans rien y ajouter : mêmes fourchettes,
mêmes trois verdicts, même arrondi.

- Une ligne par test qui a AU MOINS une mesure, dans l'ordre du tableau des
  qualités, puis les sprints.
- Chaque ligne : le test, l'écart, les deux mesures, puis le verdict (« Sous
  la cible », « Dans la cible », « Au-dessus de la cible ») ou, sans verdict,
  ce que dit le bilan (« non mesuré », « pas de cible », « indicateur, pas de
  cible »).
- Une barre par ligne qui a ses deux mesures : la plus grande des deux
  valeurs tient 80 % de la largeur, la plus petite sa part ; le segment entre
  les deux est vert pour un progrès, hachuré en encre discrète pour un recul.
  Un progrès = un chiffre plus grand, sauf au sprint (plus court). Jamais de
  rouge.
- Les tests sans aucune mesure ne sont pas retirés en silence : une phrase
  les nomme (« Non mesurés : … »).
- Dessous : la phrase de repère et la limite des 1RM d'un seul jour (celle de
  `regles-bilan-s12.md`).
- Aucune mesure de la semaine 12 : le bloc le dit et renvoie à l'onglet
  Combine ; pas de bloc « axe d'amélioration ».

### 4.4 Ton axe d'amélioration — POWER seulement

Les qualités « À travailler » du bilan (`regles-bilan-s12.md` §3 : au moins
un test sous la cible), dans l'ordre du tableau. Pour chacune : son nom, puis
chaque test sous la cible avec son écart et sa cible. Dessous, les constats
du §2 de `regles-bilan-s12.md` quand ils s'appliquent, mot pour mot.

- Aucune qualité en retard : la phrase du bilan qui le dit.
- Aucun test avec ses deux mesures : la phrase du bilan qui le dit.
- Deux qualités ou plus : le titre passe au pluriel.

L'axe est une QUALITÉ. Il ne propose pas encore de programme : les
transitions POWER (`regles-bilan-s12.md` §4) n'ont pas leurs séances.

### 4.5 Et maintenant

1. « Choisir mon prochain programme » → le catalogue, sur la famille du
   cycle.
2. POWER, avec une mesure de la semaine 12 : « Partager mon avant · après »
   → l'écran Combine.
3. POWER : « Mes exercices du prochain cycle » → le questionnaire des
   remplacements (`regles-remplacements.md`).
4. « Voir tout mon progrès » → le Progrès du programme.

Les points 2 et 4 ouvrent des écrans DU programme : si ce cycle n'est pas le
programme affiché, il le redevient, et l'écran le dit avant le toucher.

## 5. Ce que voient MASS et les programmes importés (lot 1)

Le même écran, avec ce qui ne demande aucune règle nouvelle : 4.1, 4.2 et 4.5
(points 1 et 4). Ni cible, ni axe : aucune règle n'existe pour eux, l'appli
n'en invente pas. Leur bloc « Ta progression » est au lot 2.

## 6. Les textes, mot pour mot

- Pastille : « Cycle terminé »
- Titre : « Bravo. »
- Durée : « semaines bouclées. » (une seule : « semaine bouclée. »)
- Suite : « Voici ce que tu as fait, et ce que ça a donné. »
- Rubrique : « Ton cycle en chiffres »
- Tuiles : « séances faites », « records battus », « record battu »,
  « soulevées en tout », « aucune série chargée »
- Rubrique : « Tes perfs : avant · après »
- Repère : « Combine initial contre semaine 12. La cible est la progression visée par le programme : un repère, jamais une note. »
- Sans semaine 12 : « Aucune mesure de la semaine 12 : pas d’avant · après à lire. Les tests du combine final se saisissent dans l’onglet Combine. »
- Tests absents : « Non mesurés : »
- Rubrique : « Ton axe d’amélioration », au pluriel « Tes axes d’amélioration »
- Test en retard : « sous la cible »
- Rubrique : « Et maintenant »
- Boutons : « Choisir mon prochain programme », « Partager mon avant · après »,
  « Mes exercices du prochain cycle », « Voir tout mon progrès »
- Autre programme affiché : « Ces écrans sont ceux de ce programme : les ouvrir en refait le programme affiché. Tu reviens à un autre par Programmes. »
- Carte à clore : « est arrivé au bout de ses », « est arrivé au bout de sa semaine. », « Clore ce cycle et voir mon bilan »
- Confirmation : « Clore ce cycle ? Il passe dans tes cycles terminés. Rien n’est effacé : tes séances et tes charges restent. », « Oui, clore ce cycle », « Pas maintenant »
- Conditions non remplies : « Pour terminer ce programme : », « séances faites sur », « séance faite sur », « il en faut », « Combine final à mesurer : », « Les tests se saisissent dans l’onglet Combine. », « Tes séances restent ouvertes : tu peux encore les faire, même en retard. »
- Sorties : « Ouvrir ce programme », « Arrêter ce cycle »
- Confirmation de l'arrêt : « Arrêter ce cycle ? Il passe dans tes cycles arrêtés, sans bilan de fin. Rien n’est effacé : tes séances et tes charges restent. », « Oui, arrêter ce cycle »
- Cycle arrêté : « Arrêté », « Cycle arrêté »
- Titre d'Aujourd'hui, conditions non remplies : « Calendrier terminé »
- Accueil : « Terminé », « Voir mon bilan », « Et maintenant ? », « Choisis ton prochain programme »
- Aujourd'hui : « Cycle terminé », « Ce que tu as fait, et ce que ça a donné. »
- Cycle introuvable : « Ce cycle n’a pas de bilan de fin. »

## 7. Limites écrites

- Sous 80 % des séances, ou sans les cinq 1RM du combine final (POWER), un
  cycle ne se termine jamais : il n'a ni « Bravo », ni bilan de fin. Voulu.
- Le seuil compte des séances « faites », pas leur contenu : une séance
  terminée avec une seule série compte.
- LADIES n'a pas ces conditions (§1).
- La date de fin est le jour de la clôture, pas celui de la dernière séance :
  un cycle clos trois semaines après sa fin dit cette date-là.
- Un cycle terminé qui reste le programme affiché garde ses écrans
  (Aujourd'hui, Semaine) : seules les cartes de tête changent.

## 8. Lot 2 — pas codé

L'écran pour LADIES, et le bloc « Ta progression » de MASS et des importés
(première séance du cycle contre la dernière). À écrire et à valider avant
tout code.
