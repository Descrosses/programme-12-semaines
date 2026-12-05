# Créer son fichier de programme sans aide

> **Statut : VALIDÉ par Guillaume le 5 décembre 2026 (« go consigne »,
> les cinq recommandations du §6 retenues) — source de vérité, FAIT.**
> Suite de l'audit du 4 décembre (ME, MYSELF & I, 3/10 : « inutilisable
> sans toi »). L'éditeur (« Modifier mon programme », puis « Créer de
> zéro ») a son propre fichier : `regles-editeur-programme.md`.
>
> Le code transcrit la consigne (§3) et les textes de l'écran (§2) dans
> `src/data/gabaritProgramme.ts`. `gabaritProgramme.test.ts` compare la
> consigne au caractère près, vérifie qu'elle nomme chaque champ du
> validateur et aucun autre, et que l'exemple du §4 est accepté.
> **Révision du 5 décembre, après le premier essai réel** (Guillaume, son
> PDF « Training 1 », un assistant : « Suivi complet », 5 séances) : la
> consigne fait désormais corriger l'orthographe hors de « texteOriginal »
> (§3), et l'import propose plusieurs fiches quand un nom est ambigu (§7).

---

## 0. Le problème

**Constat.** Le moteur d'import est solide : il valide le fichier, montre ce
qu'il a compris avant d'enregistrer, et n'invente rien. Mais il demande « un
fichier .json au format MAJK », et **rien dans l'appli ne dit comment le
fabriquer**. Aujourd'hui, c'est toi qui le fais à la main.

Deux réponses possibles :

|                                                                     | Coût         | Ce que ça donne                                               |
| ------------------------------------------------------------------- | ------------ | ------------------------------------------------------------- |
| Une **consigne** à donner à un assistant IA, avec son PDF           | 4 à 6 h      | Utilisable tout de suite, dépend de l'assistant choisi        |
| Un **éditeur** dans l'appli (saisir séances et exercices à la main) | environ 40 h | Autonome, mais long à construire et à saisir sur un téléphone |

**Recommandation de Claude : la consigne d'abord.** L'éditeur ne se décide
qu'après avoir vu des gens s'en servir.

---

## 1. Les principes

1. **MAJK n'envoie rien.** L'appli ne parle à aucun assistant. C'est la
   personne qui copie la consigne et la colle où elle veut, avec son
   document. Aucune donnée ne quitte le téléphone par MAJK.
2. **Le validateur reste le juge.** Ce que l'assistant produit passe par le
   même contrôle qu'aujourd'hui : fichier refusé en entier au moindre
   défaut, aperçu avant d'enregistrer, « suivi partiel » dit clairement.
3. **Rien n'est inventé.** La consigne interdit à l'assistant de deviner une
   charge, un repos ou un jour. Ce qui manque reste absent ; ce qu'il a dû
   trancher est écrit dans le fichier, et l'aperçu le montre.
4. **Aucun assistant n'est recommandé.** Pas de marque, pas de lien.

---

## 2. Ce que l'écran dit

Sur la page d'import de ME, MYSELF & I, **au-dessus** du choix du fichier,
un bloc repliable, ouvert tant qu'aucun programme n'est importé :

> **Tu as ton programme en PDF ou en photo ?**
>
> 1. Copie la consigne ci-dessous.
> 2. Donne-la à l'assistant IA de ton choix, avec ton document.
> 3. Colle sa réponse ici. MAJK te montre ce qu'il a compris avant
>    d'enregistrer.
>
> **Copier la consigne**
>
> Ton document part chez l'assistant que tu choisis, pas chez MAJK. Ne lui
> donne que ton propre programme, ou un programme que tu as le droit
> d'utiliser.

Deux gestes nouveaux sur cette page :

- **« Coller la réponse »** : une zone de texte, à côté du choix du fichier.
  Sur un iPhone, enregistrer la réponse d'un assistant dans un fichier .json
  est pénible ; la coller ne l'est pas. Le texte collé passe par le même
  validateur. Si la réponse est entourée de texte, MAJK ne garde que ce qui
  est entre la première `{` et la dernière `}`.
- **« Copier les erreurs »** : quand le fichier est refusé, un bouton copie
  la liste des erreurs, précédée de la phrase « Corrige ces erreurs et
  redonne le fichier complet : ». La personne la recolle à l'assistant.

Précisions d'écran (choix de Claude) :

- sous « Copier la consigne », un lien **« Voir la consigne »** l'affiche
  en entier. Si le téléphone refuse la copie, elle s'ouvre toute seule :
  « Copie impossible ici : sélectionne le texte de la consigne
  ci-dessous. » ;
- la zone « Coller la réponse » a son bouton **« Lire la réponse »** ;
- une réponse sans accolade : « Cette réponse ne contient pas de fichier :
  il manque le bloc entre { et }. ».

Rien d'autre ne change : aperçu, durée demandée si elle manque, thème,
illustrations.

---

## 3. La consigne

Le texte copié, tel quel :

```text
Tu convertis un programme de musculation en un fichier pour l'application MAJK.
Je te donne le document (PDF, photo ou texte). Réponds par UN SEUL bloc JSON, sans rien avant ni après.

RÈGLES QUI PRIMENT
- N'invente rien. Une charge, un repos, une durée ou un jour qui n'est pas écrit dans le document : n'écris pas le champ. Jamais 0, jamais null pour combler un vide.
- Dans « texteOriginal », recopie la ligne du document telle qu'elle est, fautes comprises : c'est la preuve.
- PARTOUT AILLEURS (noms des exercices, titres des séances, consignes, notes, sections), corrige l'orthographe, les accents, les majuscules et la ponctuation. Ne change JAMAIS un mouvement, un chiffre ni le sens. Un mot illisible ou qui peut désigner deux mouvements : pose-moi la question.
- Si tu as corrigé des fautes, ajoute cette décision : { "sujet": "texte", "texte": "Orthographe corrigée dans les noms, titres et consignes ; « texteOriginal » garde le texte du document." }
- Si le document ne dit pas quel jour se fait chaque séance, ou si un passage a deux lectures possibles, POSE-MOI la question avant de répondre.
- Chaque choix que tu as dû faire s'écrit dans « decisions ».
- N'utilise aucune clé qui n'est pas dans cette consigne : le fichier serait refusé.

FORME DU FICHIER
{
  "format": "majk-programme",
  "schemaVersion": 1,
  "programme": { ... },
  "exercices": [ ... ],
  "semaines": [ ... ]
}

« programme »
- "uid" (obligatoire) : 8 à 24 caractères, minuscules et chiffres seulement, sans tiret ni espace. Exemple : "pushpull2026a".
- "nom" (obligatoire) : le nom du programme.
- "source" (obligatoire) : { "document": "nom du fichier ou du document", "auteur": "son auteur, s'il est écrit" }. « auteur » est facultatif.
- "versionSource" (facultatif) : une date ou une version écrite sur le document.
- "dureeSemaines" (facultatif) : nombre entier de 1 à 12, SEULEMENT si le document donne une durée. Au-delà de 12 semaines, dis-le-moi : MAJK n'en suit pas plus.
- "consignes" (facultatif) : liste de textes, les consignes générales du document.
- "decisions" (facultatif) : liste de { "sujet": ..., "texte": ... }. Sujets permis : "jours", "exclusion", "identite", "convention", "texte".

« exercices » : la liste de tous les mouvements du programme
- "id" (obligatoire) : minuscules, chiffres et tirets, 40 caractères au plus. Exemple : "developpe-couche".
- "nom" (obligatoire) : le nom du mouvement, orthographe corrigée (« Relevé de buste », pas « Releve de bust »). Garde le mouvement que le document écrit : n'en fais pas un autre, même plus courant.
- "consignes" (facultatif) : liste de textes, la technique écrite pour ce mouvement.
Un même mouvement = un seul exercice, même s'il revient dans plusieurs séances.

« semaines » : une liste de blocs
- SANS "dureeSemaines" : UN SEUL bloc, sans "numeros". C'est la semaine type ; MAJK demandera sur combien de semaines la répéter.
- AVEC "dureeSemaines" : chaque bloc porte "numeros", la liste des semaines qu'il décrit (ex. [1, 2, 3]). Chaque semaine de 1 à la durée est décrite une fois, et une seule.
- "libelle" (facultatif) : le nom du bloc.
- "seances" (obligatoire) : la liste des séances du bloc.

Une séance
- "id" (obligatoire) : même forme que l'id d'un exercice, unique dans tout le fichier.
- "jour" (obligatoire) : 0 = lundi, 1 = mardi, 2 = mercredi, 3 = jeudi, 4 = vendredi, 5 = samedi, 6 = dimanche. Une seule séance par jour dans un bloc.
- "titre" (obligatoire).
- "dureeMinutes" (facultatif) : seulement si le document l'écrit.
- "notes" (facultatif) : liste de textes.
- "lignes" (obligatoire) : 1 à 40 lignes, dans l'ordre du document.

Une ligne = un exercice dans une séance
- "exerciceId" (obligatoire) : l'id d'un exercice de la liste. Un exercice ne figure qu'une fois par séance.
- "texteOriginal" (obligatoire) : la ligne du document, mot pour mot.
- "section" (facultatif) : un intertitre du document (« ABDOS »).
- "prescription" (facultatif) : voir ci-dessous. Si tu ne peux pas la remplir sans deviner, ne l'écris pas : la ligne restera lisible dans MAJK, sans suivi.
- "groupe" (facultatif) : un nom (même forme qu'un id) partagé par les lignes d'un superset ou d'un circuit. Ces lignes se suivent, il y en a au moins deux, et CHACUNE porte une prescription avec "reposSec" (0 quand on enchaîne sans repos).
- "minutesBloc" (facultatif) : minutes allouées à tout le groupe, sur sa PREMIÈRE ligne seulement.
- "reposApresBloc" (facultatif) : secondes de repos après le dernier tour du groupe, sur sa DERNIÈRE ligne seulement.

Une prescription : l'une de ces deux formes, jamais les deux
- Séries identiques : { "series": 4, "objectif": { ... }, "chargeKg": 60 }. « chargeKg » est facultatif.
- Série par série (pyramide) : { "detail": [ { "objectif": { ... }, "chargeKg": 40 }, { "objectif": { ... } } ] }.
Champs facultatifs, dans les deux formes :
- "reposSec" : secondes de repos. 0 seulement si le document écrit « sans repos ».
- "cote" : "côté" ou "jambe", quand c'est écrit « de chaque côté » ou « de chaque jambe ».
- "affichage" : la façon dont le document écrit le passage, quand un chiffre ne suffit pas (« 20 lentes + 20 rapides »).

Un objectif : une de ces trois formes. Toutes les séries d'une ligne ont la même forme.
- Répétitions : { "type": "reps", "reps": 10 } ou { "type": "reps", "reps": { "min": 8, "max": 12 } } ou { "type": "reps", "reps": "max" }.
- Durée : { "type": "duree", "secondes": 30 }.
- Distance : { "type": "distance", "metres": 20 }.

AVANT DE RÉPONDRE, VÉRIFIE
- Chaque "exerciceId" existe dans « exercices ».
- Aucun exercice n'est deux fois dans la même séance.
- Aucun texte ne dépasse 2 000 caractères.
- Le bloc JSON est complet et se lit seul.
```

---

## 4. L'exemple qui passe le validateur

Un programme minuscule, qui montre une fourchette, une charge écrite, un
superset, une durée et une ligne laissée sans prescription. Le test le
donne au validateur de MAJK : il doit être accepté.

```json
{
  "format": "majk-programme",
  "schemaVersion": 1,
  "programme": {
    "uid": "exemplegabarit01",
    "nom": "Exemple du gabarit",
    "source": { "document": "exemple.pdf" },
    "consignes": ["Contrôle la descente sur chaque répétition."],
    "decisions": [
      {
        "sujet": "jours",
        "texte": "Le document dit « 2 séances par semaine » : lundi et jeudi, choisis avec la personne."
      }
    ]
  },
  "exercices": [
    { "id": "developpe-couche", "nom": "Développé couché" },
    { "id": "curl-barre", "nom": "Curl barre" },
    { "id": "extension-poulie", "nom": "Extension triceps poulie" },
    { "id": "gainage", "nom": "Gainage" },
    { "id": "squat", "nom": "Squat", "consignes": ["Dos droit."] },
    { "id": "etirements", "nom": "Étirements" }
  ],
  "semaines": [
    {
      "seances": [
        {
          "id": "seance-haut",
          "jour": 0,
          "titre": "Haut du corps",
          "lignes": [
            {
              "exerciceId": "developpe-couche",
              "texteOriginal": "Développé couché 4 x 8-10, 60 kg, 1'30 de repos",
              "prescription": {
                "series": 4,
                "objectif": { "type": "reps", "reps": { "min": 8, "max": 10 } },
                "chargeKg": 60,
                "reposSec": 90
              }
            },
            {
              "exerciceId": "curl-barre",
              "texteOriginal": "Curl barre 3 x 12 en superset avec",
              "groupe": "superset-bras",
              "prescription": {
                "series": 3,
                "objectif": { "type": "reps", "reps": 12 },
                "reposSec": 0
              }
            },
            {
              "exerciceId": "extension-poulie",
              "texteOriginal": "Extension triceps poulie 3 x 12, 1 min de repos",
              "groupe": "superset-bras",
              "prescription": {
                "series": 3,
                "objectif": { "type": "reps", "reps": 12 },
                "reposSec": 60
              }
            },
            {
              "exerciceId": "gainage",
              "section": "ABDOS",
              "texteOriginal": "Gainage 3 x 30 s",
              "prescription": { "series": 3, "objectif": { "type": "duree", "secondes": 30 } }
            }
          ]
        },
        {
          "id": "seance-bas",
          "jour": 3,
          "titre": "Bas du corps",
          "lignes": [
            {
              "exerciceId": "squat",
              "texteOriginal": "Squat pyramide : 10 à 40 kg, 8 à 50 kg, 6 à 60 kg",
              "prescription": {
                "detail": [
                  { "objectif": { "type": "reps", "reps": 10 }, "chargeKg": 40 },
                  { "objectif": { "type": "reps", "reps": 8 }, "chargeKg": 50 },
                  { "objectif": { "type": "reps", "reps": 6 }, "chargeKg": 60 }
                ]
              }
            },
            { "exerciceId": "etirements", "texteOriginal": "Étirements à ta convenance" }
          ]
        }
      ]
    }
  ]
}
```

L'exemple n'est **pas** dans la consigne copiée : un assistant recopie
volontiers un exemple au lieu de lire le document (choix de Claude, §6
point 4).

---

## 5. Ce qui n'est pas prouvé

- **Un seul essai réel** (5 décembre : un PDF, un assistant). Il a donné un
  fichier accepté du premier coup. Ce n'est pas une preuve pour d'autres
  documents, d'autres assistants, une photo ou une écriture manuscrite.
- **Le résultat dépend de l'assistant.** Un PDF en images, un tableau mal
  lu, une écriture manuscrite : l'assistant peut se tromper. Le validateur
  attrape une forme fausse, **pas un chiffre faux** (un « 8 » lu « 3 »).
  D'où l'aperçu avant d'enregistrer, et « texteOriginal » affiché sous
  chaque ligne en séance.
- **Un programme acheté** a ses conditions d'utilisation. MAJK ne peut pas
  les vérifier : l'écran le rappelle en une phrase (§2).
- Les illustrations (archive .zip) restent hors de ce gabarit.

---

## 6. Les cinq choix à trancher

| #   | Question                                             | Recommandation de Claude                                                         |
| --- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1   | La consigne, ou l'éditeur ?                          | La consigne. L'éditeur après des essais réels                                    |
| 2   | « Coller la réponse » en plus du fichier ?           | Oui : sur iPhone, c'est le geste qui rend la consigne utilisable                 |
| 3   | « Copier les erreurs » quand le fichier est refusé ? | Oui : sans lui, la personne est bloquée au premier refus                         |
| 4   | L'exemple du §4 dans la consigne copiée ?            | Non : risque de recopie. À revoir si les essais montrent des fichiers mal formés |
| 5   | La phrase sur les programmes achetés (§2) ?          | Oui, telle quelle                                                                |

**Avant tout code, un essai réel** : donner la consigne du §3 et un de tes
PDF à l'assistant de ton choix, puis coller le résultat dans l'import
actuel (en fichier .json). C'est le seul test qui compte, et il te prend
dix minutes.

---

## 7. Choisir la fiche d'un mouvement (5 décembre)

**Constat, sur l'essai de Guillaume.** L'import ne proposait une fiche qu'à
nom **strictement** identique, et seulement si ce nom ne désignait qu'une
planche :

- « Squat » trouvait la seule fiche nommée « Squat » (celle d'un autre
  programme importé), alors que le programme voulait un back squat ;
- « Barre au front » ne trouvait rien, alors que « Barre au front EZ »
  existe.

**Règle (demande de Guillaume : « proposer différentes variantes s'il y a
un doute » ; précisions de Claude).**

1. **La fiche au même nom reste retenue d'office**, quand ce nom ne désigne
   qu'une planche. C'est la règle du 25 novembre, inchangée.
2. **Les fiches proches sont PROPOSÉES, jamais retenues d'office.** MAJK ne
   devine pas quel squat le programme veut : il montre les candidates, la
   personne choisit.
3. **Une fiche est proche** quand son nom partage **au moins deux mots du
   mouvement** avec celui de l'exercice — **un seul** quand le nom de
   l'exercice n'en a qu'un (« Squat »). Ne comptent pas comme mots du
   mouvement : **le matériel** (barre, haltères, poulie, machine, Smith,
   banc, EZ…) et **la position ou la prise** (couché, incliné, assis,
   debout, prise large, supination…). « Curl barre » et « Barre au front »,
   « Écarté couché » et « Développé couché » ne sont donc pas proches.
   Accents, casse, petits mots (de, au, avec…), pluriel et accord simples
   (« verticale » = « vertical ») sont ignorés.
4. Les plus proches d'abord (mots partagés, matériel et position compris,
   puis nom le plus court), **huit au plus**. Une même planche n'apparaît
   qu'une fois.
5. Chaque mouvement a sa ligne : la fiche retenue (ou « Aucune fiche
   retenue »), et **« Changer de fiche » / « Choisir une fiche »** qui ouvre
   la liste, avec **« Aucune fiche »** en dernier.
6. Deux planches au même nom (« Leg curl allongé » existe chez POWER et
   chez MASS) : aucune n'est retenue d'office, les deux sont proposées.
7. Les sources ne changent pas : les fiches livrées, les illustrations des
   autres programmes importés, les fiches ajoutées à la main. Un exercice
   que le fichier de liens d'une archive mentionne n'est jamais proposé.

**Pas fait** : chercher dans toute la bibliothèque depuis l'import, et
choisir une fiche de la bibliothèque **après** l'import, depuis la séance
(« Ajouter la fiche technique » ne sait que déposer une image).
