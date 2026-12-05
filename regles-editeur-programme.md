# Modifier et créer son programme dans MAJK

> **Statut : BROUILLON de Claude (5 décembre 2026) — RIEN à coder avant la
> validation de Guillaume.** Suite de `regles-gabarit-programme.md` (la
> consigne, faite) et de la décision du 5 décembre : viser la version
> aboutie de ME, MYSELF & I, par étapes.
>
> Chaque règle dit d'où elle vient : **constat** (lu dans le code) ou
> **choix de Claude** (à valider). Les sept choix à trancher sont au §7.
> **Aucune maquette n'existe** : elles viennent avant le code (§6).

---

## 0. Ce qui manque après la consigne

La consigne fabrique le fichier. Elle ne permet pas de :

- **corriger un chiffre mal lu** (un « 8 » lu « 3 ») sans refaire le fichier ;
- **faire évoluer son programme** : changer un exercice, ajouter une ligne ;
- **créer un programme sans document**.

Deux lots, dans cet ordre :

| Lot | Nom à l'écran              | Ce qu'il fait                        |
| --- | -------------------------- | ------------------------------------ |
| A   | « Modifier mon programme » | Corriger un programme importé        |
| B   | « Créer un programme »     | En écrire un dans MAJK, sans fichier |

---

## 1. Le fait qui commande tout

**Constat** (`src/programmes/perso/module.ts`, `src/db/programmesImportes.ts`).
Un programme importé a une clé de version (`perso-<uid>-<rev>`), et chaque
exercice est rangé sous cette clé. Importer un fichier corrigé crée une
**version 2** : nouveaux identifiants, donc **l'historique des charges
repart de zéro**, et le cycle en cours reste sur la version 1.

Corriger en créant une nouvelle version casserait donc ce qu'on veut garder.

---

## 2. Lot A — la règle : des corrections posées SUR le document

**Choix de Claude.** Le document importé n'est **jamais** réécrit. Les
corrections sont rangées à côté, sur la ligne du programme, et appliquées à
la lecture.

- **Même version, mêmes identifiants** : l'historique, les records et le
  cycle en cours ne bougent pas.
- **Tout se défait** : « Revenir au document » retire une correction, ou
  toutes.
- **On voit ce qui vient de qui** : une ligne corrigée porte « Modifié par
  toi », et garde dessous le texte du document, mot pour mot.
- C'est déjà la règle du dépôt pour une séance : on part de ce que le
  programme dit, puis on pose dessus ce qui a été décidé (`applyCustom`).

La règle « texte du document, verbatim » reste donc vraie : le document est
intact, la correction est signée.

### Ce qu'on peut corriger (lot A)

| Geste                                              | Détail                                                                                | Historique                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------- |
| Les chiffres d'une ligne                           | séries, répétitions ou fourchette, durée, distance, charge, repos, « de chaque côté » | inchangé                                |
| Donner une prescription à une ligne qui n'en a pas | elle passe de « à lire » à « suivie »                                                 | commence                                |
| Le titre ou le jour d'une séance                   | un jour libre seulement (une séance par jour)                                         | inchangé                                |
| Retirer une ligne                                  | elle disparaît des séances à venir                                                    | gardé, visible dans Progrès             |
| Ajouter une ligne                                  | un mouvement de la bibliothèque, ou un nom tapé                                       | commence                                |
| Remplacer un mouvement                             | l'ancien est retiré, le nouveau ajouté à sa place                                     | l'ancien est gardé, le nouveau commence |

« Un identifiant = un historique » tient : remplacer un mouvement ne
fusionne jamais deux historiques.

### Ce que le lot A ne fait pas

- **La structure d'un superset ou d'un circuit** (ajouter une station,
  changer l'ordre, le défaire) : on corrige les chiffres de chaque ligne,
  pas le bloc. C'est le point le plus difficile à l'écran (§7 point 4).
- **Des semaines différentes** dans une semaine type : c'est le lot B.
- **Ajouter ou retirer une séance entière** : lot B.

### Quand la correction s'applique

**Choix de Claude : à tout le programme, tout de suite.** Une correction
répare une erreur de lecture ; elle vaut pour toutes les semaines. Les
séances déjà faites gardent leurs séries telles qu'elles ont été saisies
(chaque série porte déjà ce qui était prévu ce jour-là).

Pour faire **évoluer** un programme d'un cycle à l'autre, le bon geste est
« le dupliquer en cycle 2 » (version aboutie, hors de ces deux lots).

### Garde-fous

- Une correction passe par les **mêmes bornes** que le validateur (1 à 40
  lignes, 2 000 caractères, objectif de même nature sur toutes les séries).
  Le programme corrigé est repassé au validateur avant d'être enregistré.
- **Rien n'est inventé** : un champ vidé redevient « non précisé », jamais 0.
- Les corrections partent dans l'export et sont **relues à la
  restauration** ; une correction illisible est écartée et dite, le
  document reste.
- Non indexé, sans migration.

---

## 3. Lot B — créer un programme dans MAJK

**Choix de Claude : une seule porte.** L'éditeur fabrique le même document
que la consigne, et le donne au **même validateur**. Aucun second format,
aucune seconde règle.

- La personne choisit ses jours, nomme ses séances, y ajoute des
  mouvements, et règle séries, répétitions, charge et repos.
- **Les mouvements viennent de la bibliothèque** (132 fiches : planche,
  muscles, erreurs fournis d'office) ou d'un nom tapé.
- Semaine type par défaut (durée demandée, 1 à 12 semaines, comme
  aujourd'hui). Des semaines différentes : « Dupliquer cette semaine »,
  dans un second temps.
- **Le « texte du document »** d'une ligne est la phrase que MAJK compose à
  partir de ce qui est saisi (« 4 × 8-10 · 60 kg · 1 min 30 »). Le programme
  porte la mention « Programme saisi dans MAJK ».
- Superset et circuit : possibles, avec les règles du validateur (au moins
  deux lignes qui se suivent, un repos sur chacune).
- Un programme créé se **modifie ensuite directement** : c'est son auteur.
  Pas de couche de corrections, pas de « Modifié par toi ».
- Brouillon gardé sur le téléphone tant qu'il n'est pas enregistré.

---

## 4. Ce qui ne change pas

- MAJK ne prescrit rien dans cet univers : **aucune charge proposée, aucune
  progression calculée**. Le champ de charge s'ouvre vide, l'historique
  n'est qu'un repère écrit.
- La « progression choisie » (une règle que la personne règle elle-même)
  renverse cette règle : c'est une décision à part, **hors de ces lots**.
- 12 semaines au plus. Une absence n'est jamais 0.
- Les illustrations importées, les fiches retrouvées, le thème.
- Aucun contenu tiers versé à la bibliothèque.

---

## 5. Les risques, dits d'avance

- **L'écran.** Régler une pyramide ou un circuit sur 402 px est le vrai
  risque. Mal fait, l'éditeur sera plus pénible que de refaire le fichier.
- **Deux sources pour une séance** (le document et les corrections) : sans
  tests serrés, une séance peut s'afficher différemment de ce qui est
  enregistré. Garde-fou prévu : une empreinte du programme d'exemple
  (Training 1), identique sans correction.
- **Le bloc fini d'un circuit minuté** (`minutesBloc`, `reposApresBloc`)
  n'est pas corrigeable au lot A : il faudra le dire à l'écran.
- **Aucune donnée d'usage** ne dit lequel des deux lots sera le plus
  utilisé. L'ordre A puis B est un raisonnement, pas une mesure.

Ordre de grandeur : lot A, 15 à 20 h ; lot B, 25 à 40 h. Hors maquettes.

---

## 6. Avant le code : trois maquettes

1. **Une ligne en cours de correction** : ses réglages, « Modifié par
   toi », le texte du document dessous, « Revenir au document ».
2. **Ajouter ou remplacer un mouvement** : la bibliothèque (recherche,
   groupes musculaires) et le nom tapé.
3. **L'éditeur d'une séance** (lot B) : la liste des lignes, l'ajout, un
   superset.

Claude les propose en deux ou trois variantes ; tu choisis, comme pour les
autres écrans.

---

## 7. Les sept choix à trancher

| #   | Question                                                                | Recommandation de Claude                                      |
| --- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Corrections posées sur le document, ou nouvelle version ?               | Posées sur le document : l'historique est gardé               |
| 2   | Les six gestes du lot A (§2) ?                                          | Oui, tous les six                                             |
| 3   | Une correction vaut pour tout le programme, ou à partir d'aujourd'hui ? | Tout le programme                                             |
| 4   | La structure des supersets et circuits au lot A ?                       | Non : les chiffres seulement. La structure au lot B           |
| 5   | Lot B : bibliothèque ET nom tapé ?                                      | Les deux                                                      |
| 6   | La « progression choisie » ?                                            | Plus tard, décision à part : elle renverse une règle du dépôt |
| 7   | Les maquettes avant le code ?                                           | Oui, les trois du §6                                          |
