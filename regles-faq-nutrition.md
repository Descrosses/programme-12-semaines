# Les questions fréquentes de la nutrition

> **Statut : BROUILLON de Claude (12 décembre 2026) — RIEN à coder avant la
> validation de Guillaume.**
>
> Demande de Guillaume (12 décembre) : « une sorte de FAQ sur les 10
> questions qu'un utilisateur peut se poser : source de protéines la moins
> chère ? la plus riche ? etc. ». Choix tranchés le même jour : une FAQ
> **nutrition** (pas générale), et les dix questions du §2 (« questions
> ok »).
>
> Chaque réponse dit d'où elle vient : **règle validée** (un `.md` déjà
> validé, section citée), **étude** (référence au §4) ou **choix de
> Claude** (à valider). Les choix à trancher sont au §5.

---

## 1. Les règles de la FAQ

**Choix de Claude** (à valider) :

1. **Où** : dans l'écran Nutrition, sous l'édito « Combien va coûter ta
   semaine de courses ? ». Un bloc replié « Questions fréquentes » (titre
   seul) ; ouvert, les dix questions, chacune repliée elle aussi.
2. **Pour qui** : tous les programmes qui ont un écran Nutrition (POWER,
   MASS, LADIES, ME, MYSELF & I). Seule différence : sous LADIES, la
   question 10 ne parle pas de créatine, parce que la carte « Créatine »
   n'y est jamais affichée (décision de Guillaume du 27 novembre).
3. **Une seule vérité** : les chiffres d'une réponse sont **lus dans le
   code** (les mêmes constantes que les calculs), jamais recopiés. Un test
   vérifie que chaque chiffre affiché est celui que l'appli utilise. Si une
   règle change, la FAQ change avec elle, sans qu'on y pense.
4. **Ce que la FAQ ne fait jamais** : nommer une marque, un magasin, un
   site ou un assistant IA ; afficher un prix réel ; promettre un
   résultat ; donner un avis médical.
5. **Ton** : « tu », phrases courtes, 80 mots au plus par réponse.

---

## 2. Les dix questions et leurs réponses

Les réponses ci-dessous sont **le texte proposé pour l'écran, à valider
mot pour mot**. Les chiffres entre crochets sont lus dans le code (§3).

### Q1. Quelle source de protéines est la plus riche ?

> Pour 100 g, parmi les aliments de MAJK : [poulet cuit (31 g), dinde
> > cuite (30 g), bœuf maigre cuit (29 g), steak haché 5 % cuit (26 g), thon
> > au naturel (25 g)]. Un œuf en apporte environ [6 g]. Pour tes calories,
> les plus « maigres » sont [le thon, le poisson blanc et la dinde] :
> beaucoup de protéines pour peu de calories. Ce sont des valeurs
> moyennes : l'étiquette de ton produit fait foi.

**Source** : la bibliothèque d'aliments de l'appli (`foodLibrary.ts`). **Limite
honnête** : ses valeurs sont « approchées » (c'est écrit dans le fichier),
sauf les quatre aliments sourcés NEVO ; d'où la dernière phrase. La whey
(80 g pour 100 g) n'est **pas** dans le classement : c'est une poudre, pas un
aliment, et elle a sa réponse (Q10). Choix 3 du §5.

### Q2. Quelle source de protéines coûte le moins cher ?

> MAJK ne connaît aucun prix : ils changent selon le magasin et la saison.
> Compare toi-même avec l'étiquette du rayon : **prix au kilo ÷ protéines
> pour 100 g × 10** = le prix de 100 g de protéines. Le plus petit résultat
> est le moins cher. Exemple (chiffres inventés) : un produit à 8 € le kilo
> avec 20 g de protéines pour 100 g → 8 ÷ 20 × 10 = 4 € pour 100 g de
> protéines.

**Source** : choix de Claude (une méthode, aucune donnée). Règle déjà
validée : MAJK n'affiche aucun prix (`regles-courses.md` §0 et §5).
L'exemple est le seul chiffre en euros de l'appli : choix 4 du §5.

### Q3. Combien de protéines par jour ?

> MAJK calcule ta cible avec [1,8 g] par kilo de poids de corps et par
> jour, [2,2 g] en perte de poids (pour garder ton muscle) et [2,0 g] sous
> MASS en prise de masse. Les études donnent 1,4 à 2,0 g/kg pour la
> plupart des sportifs, et 1,6 à 2,2 g/kg pour les sports de force : MAJK
> se place dedans. Au-delà de 30 d'IMC, le calcul se fait sur un poids de
> référence.

**Source** : règle validée, `regles-cibles-nutrition.md` §5 (ISSN 2017,
Iraki 2019) et `regles-nutrition-mass.md` §3.

### Q4. Faut-il manger des protéines juste après la séance ?

> Pas besoin de te précipiter. Les études qui comparent « juste avant »,
> « juste après » ou « plus tard » ne trouvent pas de différence nette sur
> le muscle et la force quand les protéines de la journée sont les mêmes.
> Ce qui compte : atteindre ta cible du jour, répartie sur tes repas,
> toutes les 3 à 4 heures environ. Si ta séance tombe loin d'un repas, une
> collation riche en protéines dans les heures qui suivent est un bon
> réflexe.

**Source** : études (§4) — Schoenfeld 2013 (méta-analyse : l'effet du
moment disparaît une fois les protéines totales prises en compte ; elles
sont le meilleur prédicteur), Schoenfeld 2017 (25 g avant ou après la
séance : effets semblables), Casuso 2025 (méta-analyse des seules études
« avant contre après » : pas de différence de masse maigre), ISSN 2017
(répartition toutes les 3 à 4 h ; l'effet de la séance dure au moins 24 h).
La dernière phrase (« bon réflexe ») est un choix de Claude, appuyé sur
l'ISSN (« l'effet diminue avec le temps qui passe après la séance »).

### Q5. Pourquoi je mange moins les jours de repos ?

> En perte de poids ou en maintien, MAJK retire [15 %] des calories les
> jours sans séance, sur les glucides seulement : ils servent surtout à
> l'effort. Les jours d'entraînement sont relevés d'autant, donc ta
> moyenne de la semaine ne change pas. Protéines et lipides restent les
> mêmes tous les jours. En prise de masse, ou si tu as posé ta cible
> toi-même, elle est la même tous les jours.

**Source** : règle validée, `regles-cibles-nutrition.md` §5 « Jour
d'entraînement et jour de repos » (Impey 2018, Harvie 2011).

### Q6. Je ne mange pas de viande : est-ce que j'atteins ma cible ?

> Souvent oui, mais c'est plus difficile : les protéines végétales sont
> moins concentrées pour leurs calories ([lentilles cuites : 7,8 g pour
> > 100 kcal ; poulet cuit : 18,8 g]). Coche ce que tu ne manges pas dans
> « Je ne mange pas » : MAJK compose ta semaine sans. Si elle reste sous
> [90 %] de tes protéines, un encadré te le dit et te propose 5 ou 6
> repas quand ça aide. Pour un végétarien, c'est le meilleur levier ; pour
> un végétalien, ça aide sans toujours combler l'écart.

**Source** : règle validée, `regles-repas-automatiques.md` §4 et §6 (les
mesures du 27 novembre : à 2 150 kcal pour 180 g visés, un végétarien passe
de 138-150 g à 160-164 g avec 6 repas, un végétalien de 116-124 g à
134-138 g). Les chiffres mesurés ne sont pas recopiés à l'écran : ils
dépendent de la cible de chacun.

### Q7. Cuit ou cru : comment je pèse ?

> Pèse dans l'état écrit à côté de l'aliment : « Poulet cuit », « Riz
> cru »… Dans les repas de MAJK, les viandes et la plupart des féculents
> sont pesés cuits. Ta liste de courses, elle, donne le poids cru, celui
> que tu achètes : elle fait la conversion pour toi. Épluchures et os ne
> sont pas comptés : prévois un peu plus.

**Source** : règle validée, `regles-courses.md` §0 et §1 (facteurs de
Bognár 2002).

### Q8. Puis-je manger la même chose tous les jours ?

> Oui : MAJK l'accepte, et c'est plus simple pour tes courses. Le bouton
> « Ce menu tous les jours de la semaine », sous les repas d'un jour, le
> copie sur les six autres. Le même aliment peut aussi revenir plusieurs
> fois dans la journée. Une seule limite : au plus un repas au tofu par
> jour dans une semaine composée par MAJK.

**Source** : décision de Guillaume (27 novembre, « l'utilisateur
choisira »), `regles-repas-automatiques.md` §3 ; bouton « Ce menu tous les
jours » (30 novembre). Aucun avis de santé n'est donné sur la variété : il
faudrait une source, et ce n'est pas la question posée.

### Q9. Mon poids ne bouge pas : quand changer ma cible ?

> Attends le point des deux semaines. MAJK compare la moyenne de tes
> pesées des 7 derniers jours à celle des 7 jours d'avant ([4] pesées au
> moins dans chacune). En perte, il vise [0,5 à 1 %] de ton poids par
> semaine ; en prise, [0,25 à 0,5 %] ; en maintien, moins de [1 %]
> d'écart. En dehors, il te propose [± 100] kcal. Une seule pesée ne veut
> rien dire : ton poids varie d'un jour à l'autre. Avec une cible posée à
> la main, il n'y a pas de point automatique.

**Source** : règle validée, `regles-cibles-nutrition.md` §7 et ses
« Précisions de calcul » (`REAJUSTEMENT`).

### Q10. Whey, créatine : est-ce obligatoire ?

> Non, rien n'est obligatoire. La whey est une protéine de lait en poudre :
> pratique pour une collation, mais tes repas peuvent faire le même
> travail. Elle compte comme un produit laitier dans « Je ne mange pas ».
> La créatine monohydrate est le complément le mieux étudié pour les
> efforts courts et intenses : lis la carte « Créatine » de cet écran avant
> d'en prendre. MAJK ne recommande aucune marque.

**Sous LADIES** : les deux phrases sur la créatine sont retirées (la carte
n'y est jamais affichée).

**Source** : règles validées, `regles-nutrition-mass.md` §6 (la whey est du
lait, écartée avec « Produits laitiers ») et §11 (carte « Créatine », texte
validé le 27 novembre).

---

## 3. Les chiffres lus dans le code

Pour qu'une réponse ne puisse jamais contredire l'appli :

| Question | Chiffres                                     | Lus dans                                                                                   |
| -------- | -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Q1       | les 5 plus riches, l'œuf, les 3 plus maigres | `FOOD_LIBRARY` (catégorie protéine, pesée en grammes, whey exclue), calculés à l'affichage |
| Q3       | 1,8 / 2,2 / 2,0 g/kg                         | `reglesCiblesNutrition.ts`, `reglesNutritionMass.ts`                                       |
| Q5       | 15 %                                         | `JOUR_DE_REPOS`                                                                            |
| Q6       | 7,8 et 18,8 g pour 100 kcal, 90 %            | `FOOD_LIBRARY`, `ALERTE_PROTEINES`                                                         |
| Q9       | 4 pesées, bornes, ± 100 kcal                 | `REAJUSTEMENT`                                                                             |

Le test relira aussi ce `.md` : chaque réponse de l'écran doit être celle du
§2, mot pour mot une fois les chiffres remplacés (même méthode que l'édito
des courses).

---

## 4. Références (question 4)

- Schoenfeld BJ, Aragon AA, Krieger JW. The effect of protein timing on
  muscle strength and hypertrophy: a meta-analysis. _J Int Soc Sports Nutr_
  2013;10:53. doi:10.1186/1550-2783-10-53.
- Schoenfeld BJ, Aragon A, Wilborn C, et al. Pre- versus post-exercise
  protein intake has similar effects on muscular adaptations. _PeerJ_
  2017;5:e2825. doi:10.7717/peerj.2825.
- Casuso RA, Goossens L. Does protein ingestion timing affect
  exercise-induced adaptations? A systematic review with meta-analysis.
  _Nutrients_ 2025;17(13):2070. doi:10.3390/nu17132070.
- Jäger R, Kerksick CM, Campbell BI, et al. International Society of Sports
  Nutrition position stand: protein and exercise. _J Int Soc Sports Nutr_
  2017;14:20. doi:10.1186/s12970-017-0177-8.

Résumés relus le 12 décembre. Limite écrite : Casuso 2025 ne compte que 5
études, et trouve un léger avantage « avant » pour la force des jambes, non
confirmé par l'analyse en sous-groupes : la réponse ne le mentionne pas,
parce qu'il ne change pas le conseil.

---

## 5. Ce qu'il faut trancher

| #   | Question                                                      | Recommandation de Claude                                        |
| --- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | Dans Nutrition, sous l'édito des courses, en bloc replié ?    | Oui                                                             |
| 2   | Tous les programmes, la créatine retirée de Q10 sous LADIES ? | Oui                                                             |
| 3   | Q1 : les aliments seulement, la whey hors classement ?        | Oui (une poudre en tête de liste ressemblerait à une publicité) |
| 4   | Q2 : garder l'exemple « 8 € le kilo (chiffres inventés) » ?   | Oui : sans exemple, la formule ne se comprend pas               |
| 5   | Les dix réponses du §2, mot pour mot ?                        | À relire                                                        |
