# Programme de perte de poids — brouillon v2

> **BROUILLON de Claude, 4 décembre 2026 — rien n'est codé.** Demande de
> Guillaume : « écris-le et on étoffera ensuite. Sois le plus précis
> possible, pas un programme généraliste. »
>
> **v2 (« go synthèse », 4 décembre)** : Guillaume a fourni un programme de
> sèche qu'il avait suivi ; Claude en a fait la critique (§14) et les six
> décisions de la synthèse (§14.4) sont VALIDÉES et reportées dans le texte.
> Ce qui change par rapport à la v1 : la marche est PRESCRITE les jours sans
> séance, la marche inclinée est la machine conseillée, et le programme écrit
> ce qu'il ne prescrit pas. Le reste (séances, charges, nutrition) ne bouge
> pas.
>
> **EN PAUSE depuis le 5 décembre** (Guillaume : « sauvegarde ce travail et
> on reprendra ici quand j'aurai décidé d'écrire tous les programmes »). **Où
> reprendre :** 1) Guillaume relit les trois séances (§5) et dit ce qu'il
> change, exercice par exercice ; 2) il tranche les huit choix du §11 ; 3) seulement alors, le fichier passe « validé » et se code. La « sèche »
> pour pratiquants entraînés (§14.4, point 6) reste à écrire.
>
> **Ce qui reste à valider avant tout code :** les séances elles-mêmes (§5),
> et les choix du §11.
>
> Chaque règle dit **d'où elle vient** : une **étude** (citée au §13) ou un
> **choix de Claude** (à valider, à corriger). Ne jamais présenter un choix
> comme une recommandation scientifique.
>
> Le nom, la famille et l'identifiant du programme ne sont pas choisis (§11).
> Dans ce fichier il s'appelle « le programme ».

---

## 0. L'idée en cinq lignes

1. **La perte de graisse vient du déficit alimentaire.** L'entraînement seul
   fait perdre peu (1,5 à 3,5 kg dans les méta-analyses) ; régime et
   entraînement ensemble font mieux que chacun seul à 12 mois.
2. **La musculation décide de CE qu'on perd.** En déficit, elle garde le
   muscle : c'est la raison d'être des trois séances.
3. **On s'entraîne comme pour construire du muscle**, pas « léger avec
   beaucoup de répétitions ». Les charges ne baissent pas parce qu'on mange
   moins : la force tenue est le signe que le muscle reste.
4. **Le cardio et la marche ajoutent de la dépense**, sans gêner la
   musculation à ces doses. Ils ne remplacent pas le déficit. La marche est
   prescrite trois jours par semaine, pas laissée au bon vouloir.
5. **Lent vaut mieux que vite** : 0,5 à 1 % du poids par semaine. C'est déjà
   la fourchette du point des deux semaines de l'appli.

---

## 1. À qui il s'adresse

|               | Règle                                                                                                                                     | Source                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Objectif      | Perdre de la masse grasse en gardant le muscle                                                                                            | —                                                                                               |
| Âge           | Adulte, 18 ans ou plus                                                                                                                    | question de sécurité de l'appli                                                                 |
| Sexe          | Tous : la prescription est la même                                                                                                        | choix de Claude (les femmes gardent en moyenne mieux leur masse maigre en déficit : Roth 2022a) |
| Niveau        | Débutant ou intermédiaire en musculation                                                                                                  | choix de Claude                                                                                 |
| Lieu          | Salle : machines guidées, poulies, haltères, Smith                                                                                        | choix de Claude (§11, question 3)                                                               |
| Disponibilité | 3 séances par semaine de 65 à 80 minutes cardio compris, et 3 marches de 30 à 45 minutes les autres jours : six jours d'activité sur sept | choix de Claude (§4, §5.4) ; synthèse (§14.4)                                                   |
| Sécurité      | Aucune situation cochée à la question de sécurité de l'appli                                                                              | règle existante                                                                                 |

**Il n'est PAS fait pour :**

- une sèche de compétition (personne déjà mince qui veut descendre très bas) :
  le rythme, les protéines et les risques ne sont pas les mêmes (Helms 2014) ;
- une personne dont l'IMC est sous 18,5, ou tout cas que les règles de
  nutrition de l'appli excluent déjà (§6 de `regles-cibles-nutrition.md`) ;
- une obésité sévère (IMC de 35 ou plus) sans avis médical : proposition au
  §11, question 6.

---

## 2. Ce que disent les études

Les chiffres viennent des RÉSUMÉS des articles, relus un par un le 4 décembre
(§13). Quatre points viennent de ma mémoire du texte intégral : ils sont
listés au §12, « à revérifier ».

| Constat                                                                                                 | Chiffre                                                                                                                            | Source                                     |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| L'entraînement seul fait perdre peu de poids                                                            | −1,5 à −3,5 kg de poids, −1,3 à −2,6 kg de graisse                                                                                 | Bellicha 2021 (12 revues, 149 études)      |
| Régime + activité > régime seul à 12 mois                                                               | −1,72 kg de plus ; pas de différence à 3-6 mois                                                                                    | Johns 2014                                 |
| Régime + activité > activité seule                                                                      | −5,33 kg de plus à 3-6 mois, −6,29 kg à 12-18 mois                                                                                 | Johns 2014                                 |
| En déficit, l'exercice garde la masse maigre                                                            | +0,87 kg de masse maigre gardée ; près de la moitié de la perte évitée (45,7 %)                                                    | Deller 2026 (34 essais, 1 455 personnes)   |
| La musculation est le mode qui la garde                                                                 | +0,8 kg ; « mixte » (muscu + cardio) en tête : +1,20 kg                                                                            | Bellicha 2021 ; Deller 2026                |
| Chez la personne âgée obèse, 3 séances de muscu par semaine                                             | 93,5 % de la perte de masse maigre évitée                                                                                          | Sardeli 2018 (6 essais, 12 à 24 semaines)  |
| Muscu + cardio ensemble pendant le régime                                                               | meilleur résultat fonctionnel que l'un ou l'autre                                                                                  | Villareal 2017 (160 personnes)             |
| Un déficit empêche de GAGNER du muscle, pas de gagner en force                                          | muscle : effet −0,57 ; force : −0,31, non significatif ; ~500 kcal/jour de déficit annule le gain                                  | Murphy & Koehler 2022                      |
| Perdre lentement garde mieux le muscle et la force                                                      | 0,7 % du poids par semaine contre 1,4 %                                                                                            | Garthe 2011                                |
| Rythme conseillé pour garder le muscle                                                                  | 0,5 à 1 % du poids par semaine                                                                                                     | Helms 2014                                 |
| Plus on a de graisse, plus le déficit peut être franc ; plus on est mince, plus il faut aller lentement | —                                                                                                                                  | Aragon 2017 (position de l'ISSN)           |
| Protéines hautes en déficit avec entraînement dur                                                       | 2,4 g/kg : +1,2 kg de masse maigre, −4,8 kg de graisse ; 1,2 g/kg : +0,1 kg et −3,5 kg                                             | Longland 2016                              |
| Ne pas baisser le volume de musculation pendant le déficit                                              | 10 séries ou plus par muscle et par semaine : peu ou pas de perte de masse maigre ; les études qui BAISSENT le volume perdent plus | Roth 2022a (revue, données incomplètes)    |
| … mais en faire beaucoup plus n'apporte rien                                                            | volume haut ou modéré : même conservation                                                                                          | Roth 2022b (essai)                         |
| Volume et muscle : relation dose-effet                                                                  | 10 séries par semaine et par muscle pour le maximum ; 4 suffisent pour progresser                                                  | Schoenfeld 2017 ; Iversen 2021             |
| Le volume compte plus que la fréquence                                                                  | —                                                                                                                                  | Iversen 2021                               |
| Aller à l'échec n'apporte rien de plus                                                                  | effet 0,12, non significatif                                                                                                       | Refalo 2023                                |
| Repos longs entre les séries                                                                            | 3 minutes font mieux que 1 minute (force et muscle)                                                                                | Schoenfeld 2016                            |
| Supersets                                                                                               | environ moitié moins de temps, volume gardé                                                                                        | Iversen 2021                               |
| Cardio fractionné ou continu : même perte de graisse à dépense égale                                    | effet nul (−0,016)                                                                                                                 | Steele 2021 ; Keating 2017 ; Bellicha 2021 |
| Léger avantage du fractionné sur le % de graisse                                                        | −0,77 point ; surtout en surpoids, sur vélo, sur 12 semaines ou plus, à petit volume (moins de 15 min d'effort dur)                | Poon 2024 (16 revues, 79 essais)           |
| Le cardio ne gêne ni le muscle ni la force maximale                                                     | effets −0,01 et −0,06 ; seule la force EXPLOSIVE baisse (−0,28), surtout dans la même séance                                       | Schumann 2022 (43 études)                  |
| La course gêne plus que le vélo (fibres lentes)                                                         | −0,81                                                                                                                              | Lundberg 2022                              |
| Faire des pauses dans le régime (1 semaine sur 4)                                                       | pas mieux que le déficit continu, pour la graisse comme pour le muscle                                                             | Peos 2021 (essai ICECAP)                   |
| Le corps réduit sa dépense quand on maigrit                                                             | —                                                                                                                                  | Trexler 2014                               |
| Dormir peu fait perdre moins de graisse et plus de muscle                                               | 5 h 30 contre 8 h 30 de sommeil possible                                                                                           | Nedeltcheva 2010                           |
| Volume d'activité pour une perte nette                                                                  | plus de 250 min par semaine (**à revérifier** dans le texte intégral)                                                              | Donnelly 2009 (position de l'ACSM)         |

**Ce qu'aucune étude ne dit :** que CE programme, tel qu'il est écrit, a été
testé. C'est un assemblage de règles sourcées.

---

## 3. Les huit règles du programme

| N°  | Règle                                                                                                                                  | Vient de                                                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | Trois séances de musculation « corps entier » par semaine, jamais deux jours de suite                                                  | Sardeli 2018 (3 par semaine) ; Iversen 2021 ; choix de Claude     |
| 2   | 9 à 14 séries par grand groupe musculaire et par semaine ; le volume ne BAISSE jamais pendant le déficit                               | Roth 2022a et b ; Schoenfeld 2017                                 |
| 3   | Charges de construction : 8 à 12 répétitions sur les gros mouvements, 12 à 15 sur les petits                                           | Iversen 2021 (6 à 15 RM) ; choix de Claude                        |
| 4   | On s'arrête 1 à 2 répétitions avant l'échec                                                                                            | Refalo 2023                                                       |
| 5   | Repos de 2 min à 2 min 30 sur les gros mouvements ; supersets sur les petits                                                           | Schoenfeld 2016 ; Iversen 2021                                    |
| 6   | 10 à 17 minutes de cardio à la fin de chaque séance, sans choc, marche inclinée conseillée ; jamais avant la musculation               | Schumann 2022 ; Lundberg 2022 ; Poon 2024 ; synthèse (§14.4)      |
| 7   | Trois marches PRESCRITES par semaine, les jours sans séance (30, puis 40, puis 45 min) ; les pas de tous les jours montent par paliers | Donnelly 2009 ; Trexler 2014 ; synthèse (§14.4) ; choix de Claude |
| 8   | La réussite se juge sur trois mesures : le rythme de perte, la force tenue, le tour de taille                                          | Garthe 2011 ; Murphy & Koehler 2022 ; choix de Claude             |

---

## 4. Les 12 semaines

Pourquoi 12 : à 0,5-1 % par semaine, 12 semaines font 6 à 12 % du poids de
départ. C'est la durée des essais de musculation en déficit (12 à 24
semaines, Sardeli 2018) et celle où le fractionné montre son avantage (Poon
2024). **Choix de Claude.**

| Bloc           | Semaines | Musculation                                                                                        | Cardio de fin de séance                         | Marches prescrites | Pas de tous les jours                     |
| -------------- | -------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------ | ----------------------------------------- |
| Entrée         | 1        | 2 séries par exercice, 3 à 4 répétitions de marge : on apprend les gestes et on trouve ses charges | 10 min continu                                  | 3 × 30 min         | on MESURE ses pas habituels               |
| 1 — Installer  | 2 à 4    | 3 séries par exercice (21 séries par séance)                                                       | 10 puis 12 min continu                          | 3 × 30 min         | +1 000 pas par jour                       |
| 2 — Construire | 5 à 8    | 4 séries sur les deux premiers exercices (23 séries par séance)                                    | fractionné sur A et B, continu sur C            | 3 × 40 min         | +1 000 pas par jour toutes les 2 semaines |
| 3 — Tenir      | 9 à 12   | même volume qu'au bloc 2 : on défend ses charges                                                   | fractionné plus dense sur A et B, continu sur C | 3 × 45 min         | on tient son palier                       |

**Pas de semaine allégée programmée, pas de pause de régime programmée.** La
pause de régime n'a pas montré d'avantage (Peos 2021). La semaine allégée se
déclenche seule, sur un signal (§8). **Choix de Claude, à trancher : §11,
question 5.**

### Semaine type

| Jour     | Contenu          |
| -------- | ---------------- |
| Lundi    | Séance A         |
| Mardi    | Marche prescrite |
| Mercredi | Séance B         |
| Jeudi    | Marche prescrite |
| Vendredi | Séance C         |
| Samedi   | Marche prescrite |
| Dimanche | Repos            |

Les jours peuvent glisser. Deux règles : **un jour sans musculation entre
deux séances**, et **trois marches dans la semaine**.

**Le volume d'activité de la semaine**, séances et marches comprises :

| Bloc             | Trois séances | Trois marches | Total           |
| ---------------- | ------------- | ------------- | --------------- |
| Entrée et bloc 1 | 198 à 204 min | 90 min        | environ 290 min |
| Bloc 2           | 222 à 237 min | 120 min       | 340 à 360 min   |
| Bloc 3           | 222 à 237 min | 135 min       | 355 à 370 min   |

C'est au-dessus des 250 minutes par semaine que l'ACSM associe à une perte
de poids nette (Donnelly 2009, chiffre à revérifier : §12).

---

## 5. Les trois séances

Lecture d'une ligne : séries × répétitions, marge avant l'échec (« marge 2 » =
on aurait pu en faire 2 de plus), repos après chaque série.

**Échauffement, chaque séance (6 min) :** 3 min de vélo ou d'elliptique
facile, puis deux séries de montée sur le premier exercice : 8 répétitions à
la moitié de la charge de travail, 4 répétitions aux trois quarts. **Choix de
Claude.**

**Durée :** 66 à 68 min au bloc 1, 74 à 79 min aux blocs 2 et 3, cardio
compris. Sans le bloc cardio : 56 à 62 min. Calcul au §5.4.

### 5.1 Séance A

| N°  | Exercice                  | Bloc 1    | Blocs 2 et 3 | Marge | Repos              | Planche      |
| --- | ------------------------- | --------- | ------------ | ----- | ------------------ | ------------ |
| 1   | Squat — Smith             | 3 × 8-10  | 4 × 8-10     | 2     | 2 min 30           | MASS, existe |
| 2   | Développé couché haltères | 3 × 8-10  | 4 × 8-10     | 2     | 2 min              | MASS, existe |
| 3   | Tirage vertical — poulie  | 3 × 8-10  | 3 × 8-10     | 2     | 2 min              | MASS, existe |
| 4   | Leg curl allongé          | 3 × 10-12 | 3 × 10-12    | 1 à 2 | 1 min 30           | MASS, existe |
| 5a  | Élévations latérales      | 3 × 12-15 | 3 × 12-15    | 1     | enchaîner          | MASS, existe |
| 5b  | Extension triceps poulie  | 3 × 12-15 | 3 × 12-15    | 1     | 1 min après le duo | MASS, existe |
| 6   | Relevé de buste           | 3 × 12-15 | 3 × 12-15    | 1 à 2 | 1 min              | MASS, existe |
| 7   | Cardio de fin de séance   | §6        | §6           | —     | —                  | —            |

### 5.2 Séance B

| N°  | Exercice                                        | Bloc 1            | Blocs 2 et 3      | Marge | Repos              | Planche                     |
| --- | ----------------------------------------------- | ----------------- | ----------------- | ----- | ------------------ | --------------------------- |
| 1   | Soulevé de terre jambes tendues, haltères (RDL) | 3 × 8-10          | 4 × 8-10          | 2     | 2 min 30           | POWER (remplaçants), existe |
| 2   | Développé incliné haltères                      | 3 × 8-12          | 4 × 8-12          | 2     | 2 min              | MASS, existe                |
| 3   | Tirage horizontal prise serrée                  | 3 × 8-12          | 3 × 8-12          | 2     | 2 min              | MASS, existe                |
| 4   | Fentes arrière haltères                         | 3 × 10 par jambe  | 3 × 10 par jambe  | 2     | 1 min 30           | MASS, existe                |
| 5a  | Oiseau à la machine                             | 3 × 12-15         | 3 × 12-15         | 1     | enchaîner          | MASS, existe                |
| 5b  | Curl haltères alterné                           | 3 × 10-12         | 3 × 10-12         | 1     | 1 min après le duo | MASS, existe                |
| 6   | Gainage debout (suitcase hold)                  | 3 × 30 s par côté | 3 × 40 s par côté | —     | 1 min              | MASS, existe                |
| 7   | Cardio de fin de séance                         | §6                | §6                | —     | —                  | —                           |

**Variante de l'exercice 4** (genoux sensibles, ou fentes instables au
début) : Leg extension, 3 × 12-15, marge 1 à 2, repos 1 min 30.

### 5.3 Séance C

| N°  | Exercice                  | Bloc 1             | Blocs 2 et 3       | Marge | Repos              | Planche       |
| --- | ------------------------- | ------------------ | ------------------ | ----- | ------------------ | ------------- |
| 1   | Presse à cuisses          | 3 × 12-15          | 4 × 12-15          | 2     | 2 min 30           | **à créer**   |
| 2   | Développé militaire Smith | 3 × 8-10           | 4 × 8-10           | 2     | 2 min              | MASS, existe  |
| 3   | Rowing bûcheron           | 3 × 10-12 par bras | 3 × 10-12 par bras | 2     | 2 min              | MASS, existe  |
| 4   | Hip thrust                | 3 × 10-12          | 3 × 10-12          | 1 à 2 | 1 min 30           | POWER, existe |
| 5a  | Écarté poulie basse       | 3 × 12-15          | 3 × 12-15          | 1     | enchaîner          | MASS, existe  |
| 5b  | Leg extension             | 3 × 12-15          | 3 × 12-15          | 1     | 1 min après le duo | MASS, existe  |
| 6   | Roman side bench          | 3 × 10-12 par côté | 3 × 12-15 par côté | 1 à 2 | 1 min              | MASS, existe  |
| 7   | Cardio de fin de séance   | §6                 | §6                 | —     | —                  | —             |

### 5.4 Le compte

**Séries par semaine et par groupe musculaire** (les séries directes
seulement ; un développé compte pour les pectoraux, pas pour les triceps) :

| Groupe              | Exercices                                          | Bloc 1 | Blocs 2 et 3 |
| ------------------- | -------------------------------------------------- | ------ | ------------ |
| Quadriceps          | Squat Smith, Fentes arrière, Presse, Leg extension | 12     | 14           |
| Ischios et fessiers | Leg curl, RDL, Hip thrust                          | 9      | 10           |
| Pectoraux           | Développé couché, Développé incliné, Écarté        | 9      | 11           |
| Dos                 | Tirage vertical, Tirage horizontal, Rowing         | 9      | 9            |
| Épaules             | Élévations latérales, Oiseau, Développé militaire  | 9      | 10           |
| Triceps             | Extension poulie (+ les trois développés)          | 3      | 3            |
| Biceps              | Curl (+ les trois tirages)                         | 3      | 3            |
| Abdos et tronc      | Relevé de buste, Suitcase hold, Roman side bench   | 9      | 9            |

Lecture : chaque grand groupe est entre 9 et 14 séries, donc dans la zone
« 10 séries ou plus » de Roth 2022a dès le bloc 2, sans aller chercher les
gros volumes qui n'apportent rien (Roth 2022b). Les bras reçoivent peu de
travail direct : ils travaillent dans tous les développés et tous les
tirages. **Le dos ne monte pas au bloc 2 : point à discuter.**

**Durée d'une séance** (bloc 1), en comptant 45 s par série :

| Partie                 | Calcul                 | Minutes |
| ---------------------- | ---------------------- | ------- |
| Échauffement           | fixe                   | 6       |
| Exercice 1             | 3 × (45 s + 2 min 30)  | 10      |
| Exercices 2 et 3       | 2 × 3 × (45 s + 2 min) | 16,5    |
| Exercice 4             | 3 × (45 s + 1 min 30)  | 7       |
| Superset 5a + 5b       | 3 × (2 × 45 s + 1 min) | 7,5     |
| Exercice 6             | 3 × (45 s + 1 min)     | 5       |
| Changements d'appareil | estimation             | 4       |
| Cardio                 | §6                     | 10      |
| **Total**              |                        | **66**  |

Semaines 3 et 4 : cardio de 12 min, soit 68 min. Blocs 2 et 3 : +6 min (deux
quatrièmes séries) et un cardio de 12 à 17 min, soit 74 à 79 min. **C'est
long pour qui a « une heure » : §11, question 2.**

---

## 6. Le cardio

### 6.1 À la fin de chaque séance

**Sans choc. Machine conseillée : le tapis en marche inclinée** (synthèse,
§14.4). Vélo, elliptique et rameur conviennent aussi ; c'est d'ailleurs sur
vélo que le fractionné a été le plus étudié (Poon 2024). Pas de course à
pied dans le programme : elle gêne plus le muscle que le vélo (Lundberg 2022)
et charge les articulations d'une personne en surpoids (**choix de Claude**
pour la seconde raison). **Toujours APRÈS la musculation** : la séance sert
d'abord à garder le muscle.

L'effort se règle au ressenti, sur 10 : **5-6** = on parle par phrases
courtes ; **8** = on ne peut dire que quelques mots.

| Semaines | Séances A et B                                                   | Séance C                   |
| -------- | ---------------------------------------------------------------- | -------------------------- |
| 1 et 2   | 10 min continu, effort 5-6                                       | 10 min continu, effort 5-6 |
| 3 et 4   | 12 min continu, effort 5-6                                       | 12 min continu, effort 5-6 |
| 5 et 6   | 2 min facile, puis 5 × (1 min à 8 + 1 min 30 facile) = 14 min 30 | 12 min continu, effort 6   |
| 7 et 8   | 2 min facile, puis 6 × (1 min à 8 + 1 min 30 facile) = 17 min    | 12 min continu, effort 6   |
| 9 et 10  | 2 min facile, puis 6 × (1 min à 8 + 1 min facile) = 14 min       | 15 min continu, effort 6   |
| 11 et 12 | 2 min facile, puis 7 × (1 min à 8 + 1 min facile) = 16 min       | 15 min continu, effort 6   |

Pourquoi ce choix : à dépense égale, fractionné et continu font perdre autant
(Steele 2021, Bellicha 2021). Le fractionné tient dans moins de temps, et son
petit avantage apparaît justement dans ces conditions : surpoids, vélo, 12
semaines, moins de 15 min d'effort dur par séance (Poon 2024). On commence en
continu parce qu'un débutant ne sait pas encore doser un effort à 8. **Les
durées et le nombre de répétitions sont des choix de Claude.**

### 6.2 Les trois marches prescrites

**Validé à la synthèse (§14.4).** Les trois jours sans séance, une marche
rapide, dehors ou sur tapis incliné, à effort 5-6 (on parle par phrases
courtes) :

| Semaines | Durée de chaque marche |
| -------- | ---------------------- |
| 1 à 4    | 30 min                 |
| 5 à 8    | 40 min                 |
| 9 à 12   | 45 min                 |

- Elle fait partie du programme au même titre qu'une séance : elle se coche.
- Elle ne se fait pas à jeun par principe : aucun avantage montré (Schoenfeld
  2014). Le moment de la journée est libre.
- Aucune tenue de sudation : on y perd de l'eau, pas de la graisse (§10).
- Une marche manquée ne se rattrape pas en doublant la suivante.

Pourquoi ces durées : le principe du cardio qui monte par paliers vient du
programme critiqué au §14, ramené à une dose qu'on tient douze semaines avec
un travail et une famille. **Les durées sont des choix de Claude.**

### 6.3 Les pas de tous les jours

Les marches prescrites comptent dans les pas.

| Étape                 | Règle                                             |
| --------------------- | ------------------------------------------------- |
| Semaine 1             | On relève ses pas chaque jour, on fait la moyenne |
| Semaines 2 à 4        | Moyenne de la semaine 1 + 1 000 pas par jour      |
| Ensuite               | + 1 000 pas par jour toutes les 2 semaines        |
| Plafond               | 10 000 pas par jour : on n'en demande pas plus    |
| Déjà à 10 000 ou plus | On tient son niveau, rien à ajouter               |

Pourquoi : quand on mange moins, le corps dépense moins, en partie parce
qu'on bouge moins sans s'en rendre compte (Trexler 2014). Compter ses pas
empêche cette baisse. **Le palier de 1 000 pas et le plafond de 10 000 sont
des choix de Claude : aucune étude citée ici ne les fixe.**

---

## 7. La progression des charges

**La première fois** (semaine 1) : une charge qui laisse 3 à 4 répétitions de
marge. C'est la règle déjà écrite dans l'appli (« Première fois : choisis une
charge qui tient les répétitions demandées… »).

**Ensuite, la double progression** (**choix de Claude**, méthode courante) :

| Ce qui s'est passé à la dernière séance                            | Ce qu'on fait                                                                                                                    |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Toutes les séries au HAUT de la fourchette, avec la marge demandée | On monte la charge : +2,5 kg (haltères, haut du corps), +5 kg (machines et bas du corps), puis on repart du bas de la fourchette |
| Toutes les séries dans la fourchette                               | On garde la charge et on vise une répétition de plus                                                                             |
| Une série sous le bas de la fourchette                             | On garde la charge                                                                                                               |
| Sous le bas de la fourchette deux séances de suite                 | On baisse de 5 %                                                                                                                 |

**Ce qui est normal en déficit :** la progression ralentit, surtout après la
semaine 6. Garder ses charges du bloc 2 jusqu'à la semaine 12 est une
réussite : le déficit empêche de gagner du muscle, pas de garder sa force
(Murphy & Koehler 2022).

**Ce qui ne l'est pas :** baisser volontairement les charges « parce qu'on
sèche ». C'est l'erreur la plus répandue, et c'est le contraire de ce que
montrent les études (Roth 2022a).

---

## 8. Le signal d'alerte et la semaine allégée

**Choix de Claude.** La semaine allégée n'est pas au calendrier : elle se
déclenche.

| Signal                                                                                                             | Action                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Sur le premier exercice de DEUX séances de suite, 2 répétitions de moins qu'à la séance précédente, à charge égale | Une semaine allégée : mêmes charges, 2 séries par exercice au lieu de 3 ou 4, cardio continu seulement |
| Le signal revient moins de 3 semaines après                                                                        | Le problème n'est pas l'entraînement : regarder le déficit (point des deux semaines) et le sommeil     |
| Perte de plus de 1 % du poids par semaine deux semaines de suite                                                   | L'appli propose déjà +100 kcal au point des deux semaines                                              |

Au plus une semaine allégée par bloc.

---

## 9. La nutrition : rien de nouveau

Le programme ne crée **aucune règle de nutrition**. Il se branche sur celles
de l'appli, déjà validées (`regles-cibles-nutrition.md`) :

| Règle existante         | Valeur                                               | Ce que disent les études de ce fichier                                       |
| ----------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------- |
| Déficit                 | −15 %, −20 % ou −25 %                                | Un déficit modéré garde mieux le muscle (Garthe 2011, Murphy & Koehler 2022) |
| Protéines en perte      | 2,2 g/kg                                             | Dans la zone qui garde le muscle (Longland 2016 : 2,4 g/kg ; Helms 2014)     |
| Jour de repos           | −15 % sur les glucides, moyenne de la semaine gardée | —                                                                            |
| Point des deux semaines | ±100 kcal, fourchette de 0,5 à 1 % par semaine       | C'est la fourchette de Helms 2014                                            |
| Exclusions et planchers | §6 des règles                                        | —                                                                            |

**Une seule proposition, à valider, qui ne change rien tant qu'elle ne l'est
pas :** à la fin du questionnaire nutrition, sous ce programme, conseiller le
rythme selon l'IMC — « progressif » (−15 %) sous un IMC de 27, « modéré »
(−20 %) au-dessus. Raison : plus on est mince, plus il faut aller lentement
pour garder le muscle (Aragon 2017). **Le seuil de 27 est un choix de
Claude.**

**Le sommeil** : une phrase dans le programme, pas une règle. « Vise au moins
7 heures : en dormant 5 h 30, on perd moins de graisse et plus de muscle pour
le même régime » (Nedeltcheva 2010 ; le « 7 heures » est un choix de Claude).

---

## 10. Le suivi

| Mesure             | Fréquence                                           | Dans l'appli                        | Ce qu'on en attend                              |
| ------------------ | --------------------------------------------------- | ----------------------------------- | ----------------------------------------------- |
| Poids              | Chaque matin, moyenne de 7 jours                    | existe (pesée)                      | −0,5 à −1 % par semaine                         |
| Force              | Chaque séance                                       | existe (records et bilan de séance) | Charges des exercices 1 à 3 tenues ou en hausse |
| Tour de taille     | Une fois par semaine, même jour, à jeun, au nombril | **à créer**                         | En baisse                                       |
| Marches prescrites | Trois par semaine                                   | **à créer** (une case à cocher)     | Les trois faites                                |
| Pas par jour       | Chaque jour                                         | **à créer** (saisie)                | Au palier du §6.3                               |

**Le programme est réussi à la semaine 12 si** le poids a baissé de 6 à 12 %,
les charges des exercices 1 à 3 de chaque séance sont au moins celles de la
semaine 4, et le tour de taille a baissé. **Ces trois critères sont des choix
de Claude.**

**Ce que le programme ne promet pas :** un nombre de kilos, une perte
localisée (ventre, cuisses), ni un résultat sans le déficit alimentaire. Sur
la perte localisée, les études ne sont pas unanimes : un petit essai (16
hommes, 10 semaines) trouve plus de graisse perdue au tronc avec un travail
d'endurance des abdominaux ajouté à la course, pour une perte totale
identique (Brobakken 2023). C'est trop peu pour le promettre.

**Ce que le programme ne prescrit pas, et pourquoi** (§14) : cardio à jeun
(pas d'avantage : Schoenfeld 2014), tenues et ceintures de sudation, sauna
ou soleil « pour sécher », manipulation de l'eau et du sel (dangereux, sans
effet prouvé sur l'apparence : Helms 2014), compléments « brûle-graisse ».

---

## 11. Choix à trancher

1. **Nom et place au catalogue.** Tranché à la synthèse : ce programme
   s'adresse à la personne qui répond « Perdre du poids », et une « sèche »
   pour pratiquants entraînés sera un AUTRE programme, plus tard (§14.4,
   point 6). Reste à choisir : son nom, et s'il ouvre une nouvelle famille
   (ma recommandation : oui, son public n'est ni celui de POWER ni celui de
   MASS). LADIES CYCLE 3, annoncé « perte de poids » au catalogue, reste un
   programme séparé.
2. **Trois séances de 65 à 80 minutes, ou quatre plus courtes ?** Ma
   recommandation : trois. C'est ce que les essais ont testé, et une personne
   qui débute tient mieux trois rendez-vous que quatre. Le prix : des séances
   plus longues qu'« une heure ».
3. **Salle seulement ?** Ma recommandation : oui pour cette version. Une
   version maison (haltères, élastiques) demande d'autres exercices et
   d'autres planches.
4. **12 semaines ?** Ma recommandation : oui.
5. **Semaine allégée sur signal (§8), ou fixée au calendrier (semaine 8, par
   exemple) ?** Ma recommandation : sur signal. Une semaine fixe est plus
   simple à coder et à comprendre.
6. **IMC de 35 ou plus : un message « demande un avis médical avant de
   commencer » ?** Ma recommandation : oui, non bloquant.
7. **Les marches, les pas et le tour de taille : les suivre dans l'appli ?**
   Ma recommandation : une case à cocher par marche prescrite et une saisie
   du tour de taille par semaine ; les pas en consigne seulement au début.
8. **La proposition de rythme selon l'IMC (§9) ?**

---

## 12. Limites de ce brouillon

- **Aucun essai n'a testé ce programme.** Chaque règle est sourcée, pas leur
  assemblage.
- **Je n'ai lu que les résumés** des articles, pas les textes intégraux.
  Quatre points viennent de ma mémoire du texte, parce que le résumé lu
  était tronqué, et sont à revérifier : le seuil de 250 minutes de Donnelly
  2009 ; le résultat de Villareal 2017 (le groupe « muscu + cardio » en
  tête) ; le découpage « 3 semaines de déficit, 1 de pause » de Peos 2021 ;
  les 8 h 30 de sommeil du groupe témoin de Nedeltcheva 2010. Le détail des
  gains du groupe « lent » de Garthe 2011 n'est pas cité en chiffres pour la
  même raison.
- **Plusieurs études portent sur d'autres publics** que le nôtre : personnes
  âgées obèses (Sardeli 2018, Villareal 2017), athlètes de haut niveau
  (Garthe 2011), culturistes (Helms 2014, Roth 2022). Je les applique à un
  adulte débutant ou intermédiaire en surpoids : c'est une extrapolation.
- **Roth 2022a** dit lui-même que ses données sont incomplètes (4 études sur
  15 permettaient de calculer le volume).
- **Les durées de séance** sont calculées, pas chronométrées.
- **Avec les marches, le programme demande six jours d'activité sur sept.**
  C'est plus que « 3 séances par semaine » : la fiche du programme devra le
  dire clairement avant qu'on le démarre.
- **Une planche manque** (presse à cuisses), et deux viennent de la
  bibliothèque POWER (RDL haltères, hip thrust), à l'identité visuelle
  différente.

---

## 13. Sources

Relues le 4 décembre 2026 (résumé). L'identifiant permet de retrouver
l'article.

| Référence             | Titre                                                                                                                                                                                   | Identifiant                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Aragon 2017           | International Society of Sports Nutrition position stand: diets and body composition                                                                                                    | doi:10.1186/s12970-017-0174-y               |
| Bellicha 2021         | Effect of exercise training on weight loss, body composition changes, and weight maintenance in adults with overweight or obesity: an overview of 12 systematic reviews and 149 studies | doi:10.1111/obr.13256                       |
| Deller 2026           | Effects of calorie restriction with and without strength, endurance or mixed training on fat-free and skeletal muscle mass in overweight or obese individuals                           | doi:10.1111/dom.70873                       |
| Brobakken 2023        | Abdominal aerobic endurance exercise reveals spot reduction exists: a randomized controlled trial                                                                                       | doi:10.14814/phy2.15853                     |
| Donnelly 2009         | ACSM position stand: appropriate physical activity intervention strategies for weight loss and prevention of weight regain for adults                                                   | doi:10.1249/MSS.0b013e3181949333            |
| Ferraro 2016          | Total, dietary, and supplemental vitamin C intake and risk of incident kidney stones                                                                                                    | doi:10.1053/j.ajkd.2015.09.005              |
| Garthe 2011           | Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes                                                              | doi:10.1123/ijsnem.21.2.97                  |
| Helms 2014            | Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation                                                                              | doi:10.1186/1550-2783-11-20                 |
| Iversen 2021          | No time to lift? Designing time-efficient training programs for strength and hypertrophy                                                                                                | doi:10.1007/s40279-021-01490-1              |
| Johns 2014            | Diet or exercise interventions vs combined behavioral weight management programs                                                                                                        | doi:10.1016/j.jand.2014.07.005              |
| Keating 2017          | A systematic review and meta-analysis of interval training versus moderate-intensity continuous training on body adiposity                                                              | doi:10.1111/obr.12536                       |
| Longland 2016         | Higher compared with lower dietary protein during an energy deficit combined with intense exercise promotes greater lean mass gain and fat mass loss                                    | doi:10.3945/ajcn.115.119339                 |
| Lundberg 2022         | The effects of concurrent aerobic and strength training on muscle fiber hypertrophy                                                                                                     | doi:10.1007/s40279-022-01688-x              |
| Murphy & Koehler 2022 | Energy deficiency impairs resistance training gains in lean mass but not strength                                                                                                       | doi:10.1111/sms.14075                       |
| Nedeltcheva 2010      | Insufficient sleep undermines dietary efforts to reduce adiposity                                                                                                                       | doi:10.7326/0003-4819-153-7-201010050-00006 |
| Paulsen 2014          | Vitamin C and E supplementation hampers cellular adaptation to endurance training in humans                                                                                             | doi:10.1113/jphysiol.2013.267419            |
| Peos 2021             | Continuous versus intermittent dieting for fat loss and fat-free mass retention in resistance-trained adults: the ICECAP trial                                                          | doi:10.1249/MSS.0000000000002636            |
| Poon 2024             | Efficacy of interval training in improving body composition and adiposity in apparently healthy adults: an umbrella review with meta-analysis                                           | doi:10.1007/s40279-024-02070-9              |
| Refalo 2023           | Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy                                                                                                    | doi:10.1007/s40279-022-01784-y              |
| Roth 2022a            | Lean mass sparing in resistance-trained athletes during caloric restriction: the role of resistance training volume                                                                     | doi:10.1007/s00421-022-04896-5              |
| Roth 2022b            | Resistance training volume does not influence lean mass preservation during energy restriction in trained males                                                                         | doi:10.1111/sms.14237                       |
| Sardeli 2018          | Resistance training prevents muscle loss induced by caloric restriction in obese elderly individuals                                                                                    | doi:10.3390/nu10040423                      |
| Schoenfeld 2014       | Body composition changes associated with fasted versus non-fasted aerobic exercise                                                                                                      | doi:10.1186/s12970-014-0054-7               |
| Schoenfeld 2016       | Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men                                                                                          | doi:10.1519/JSC.0000000000001272            |
| Schoenfeld 2017       | Dose-response relationship between weekly resistance training volume and increases in muscle mass                                                                                       | doi:10.1080/02640414.2016.1210197           |
| Schumann 2022         | Compatibility of concurrent aerobic and strength training for skeletal muscle size and function                                                                                         | doi:10.1007/s40279-021-01587-7              |
| Steele 2021           | Slow and steady, or hard and fast? Body composition changes between interval training and moderate intensity continuous training                                                        | doi:10.3390/sports9110155                   |
| Talenezhad 2020       | Effects of L-carnitine supplementation on weight loss and body composition: a systematic review and meta-analysis of 37 randomized controlled clinical trials                           | doi:10.1016/j.clnesp.2020.03.008            |
| Tian 2013             | Chromium picolinate supplementation for overweight or obese adults (Cochrane)                                                                                                           | doi:10.1002/14651858.CD010063.pub2          |
| Trexler 2014          | Metabolic adaptation to weight loss: implications for the athlete                                                                                                                       | doi:10.1186/1550-2783-11-7                  |
| Villareal 2017        | Aerobic or resistance exercise, or both, in dieting obese older adults                                                                                                                  | doi:10.1056/NEJMoa1616338                   |

---

## 14. Critique d'un programme de sèche tiers, et synthèse

> Guillaume a fourni (4 décembre) un programme de sèche pour homme qu'il a
> suivi : 5 semaines, vendu par un préparateur. **Il n'est ni reproduit ni
> versé au dépôt** (même règle que l'ebook de la nutrition MASS) : seules des
> idées générales en sont discutées ici. Il manque des pages, et Guillaume
> précise que les séances évoluaient d'une semaine à l'autre.
>
> La critique est celle de Claude. **La synthèse (§14.4) est VALIDÉE par
> Guillaume le 4 décembre (« go synthèse »)** et reportée dans le texte.

### 14.1 Ce que c'est

Un **affûtage de 5 semaines avant une échéance** (repos de cardio l'avant-veille
et la veille du dernier samedi), pas un programme de perte de poids durable.
Six séances de musculation par semaine, un muscle par séance ; du cardio
deux fois par jour, tous les jours ; un menu fixe en six prises ; des
pratiques de perte d'eau.

### 14.2 Ce qui est bon

| Point                                                                                           | Pourquoi                                                                         |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Beaucoup de protéines (190 à 215 g par jour d'après mon calcul, soit 2,4 à 2,7 g/kg pour 80 kg) | Dans la zone qui garde le muscle en déficit (Helms 2014, Longland 2016)          |
| Des repas simples, toujours les mêmes, des aliments bruts                                       | Facile à suivre et à peser ; l'appli le permet déjà (« Ce menu tous les jours ») |
| La marche sur tapis incliné comme cardio                                                        | Sans choc, dosable, compatible avec la musculation (Schumann 2022)               |
| Le cardio qui monte par paliers                                                                 | Le principe est juste ; c'est la dose qui ne l'est pas                           |
| Moins de glucides certains jours                                                                | Proche du « jour de repos −15 % » de l'appli                                     |

### 14.3 Ce qui pose problème

| Point                                                                                                | Problème                                                                                                                                                           | Source                                               |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Jusqu'à 105 min de cardio par jour, 7 jours sur 7, avec environ 2 000 kcal                           | Déficit très supérieur à ce qui garde le muscle : la perte dépasse largement 1 % par semaine (**estimation de Claude**)                                            | Garthe 2011 ; Helms 2014                             |
| Séries de 7 à 35 répétitions, 60 s de repos                                                          | Pour faire 35 répétitions, la charge doit être très légère : on ne défend plus sa force, alors que c'est elle qui signale que le muscle reste                      | Murphy & Koehler 2022 ; Roth 2022a ; Schoenfeld 2016 |
| Un muscle par séance, une fois par semaine                                                           | Une vingtaine de séries pour un même muscle dans la séance : les dernières apportent peu                                                                           | Schoenfeld 2017 ; Iversen 2021                       |
| Cardio à jeun                                                                                        | Pas plus de graisse perdue qu'après un repas, à volume égal                                                                                                        | Schoenfeld 2014                                      |
| Ceinture et combinaison de sudation, vaseline, gel, sauna, soleil « pour perdre l'eau sous la peau » | On perd de l'eau, pas de la graisse ; risque de coup de chaleur ; l'heure de soleil torse nu expose la peau                                                        | Helms 2014                                           |
| 6 litres d'eau par jour, sel compté                                                                  | Manipuler l'eau et le sel « peut être dangereux et n'améliore pas forcément l'apparence »                                                                          | Helms 2014                                           |
| Vitamine C à plus de 4 g par jour, vitamine E à 800 UI                                               | La vitamine C + E à dose plus faible freine déjà les adaptations à l'entraînement ; la vitamine C en complément est associée à plus de calculs rénaux chez l'homme | Paulsen 2014 ; Ferraro 2016                          |
| Chrome, L-carnitine                                                                                  | Effet sur le poids faible ou non établi (**de mémoire**, résumés tronqués)                                                                                         | Tian 2013 ; Talenezhad 2020                          |
| Mêmes quantités pour tout le monde                                                                   | 2 000 kcal ne sont pas le même déficit à 65 kg et à 100 kg : l'appli calcule par personne                                                                          | règles de l'appli                                    |
| Un pamplemousse à chaque repas de poisson                                                            | Le pamplemousse interagit avec plusieurs médicaments courants : à ne pas prescrire à un public qu'on ne connaît pas (**de mémoire**)                               | —                                                    |
| Environ 40 g de lipides par jour                                                                     | Sous le plancher de l'appli (0,6 g/kg) pour 80 kg                                                                                                                  | règles de l'appli                                    |

**Un point où ce programme a peut-être raison contre mon brouillon :** ses
abdominaux en très longues séries. Un petit essai trouve plus de graisse
perdue au tronc avec ce type de travail (Brobakken 2023). Preuve faible :
je ne change rien, mais je ne l'écarte pas.

### 14.4 Synthèse — VALIDÉE le 4 décembre

| N°  | Décision                                                                                                                                                                                                                                                                      | Vient de                                                                             | Reportée au     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------- |
| 1   | **On garde les trois séances corps entier et les charges lourdes** du brouillon ; pas de séries de 7 à 35 répétitions                                                                                                                                                         | §14.3                                                                                | §3, §5, §7      |
| 2   | **La marche devient une prescription, plus une option** : les trois jours sans séance, 30 min (semaines 1 à 4), 40 min (5 à 8), 45 min (9 à 12), marche rapide ou tapis incliné, effort 5-6. Total hebdomadaire : 290 à 370 min d'activité (§4), au-dessus du seuil de l'ACSM | le principe du cardio par paliers du programme tiers, à dose tenable ; Donnelly 2009 | §3, §4, §6.2    |
| 3   | **La marche inclinée est la machine conseillée** du cardio de fin de séance                                                                                                                                                                                                   | programme tiers ; Lundberg 2022                                                      | §6.1            |
| 4   | **Une liste écrite de ce que le programme ne prescrit pas**, avec la raison                                                                                                                                                                                                   | §10, ajoutée                                                                         | §10             |
| 5   | **Rien n'est repris de la nutrition** : l'appli calcule déjà par personne, avec les mêmes protéines                                                                                                                                                                           | §14.2 et §14.3                                                                       | §9              |
| 6   | **Une « sèche » pour pratiquants entraînés est un AUTRE programme**, à écrire plus tard : 4 à 5 séances, 6 à 8 semaines, découpage par groupes musculaires possible, sans aucune pratique de perte d'eau                                                                      | question 1 du §11                                                                    | §11, question 1 |
