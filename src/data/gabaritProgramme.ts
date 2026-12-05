/**
 * Le gabarit de ME, MYSELF & I (`regles-gabarit-programme.md`, VALIDÉ le 5
 * décembre, « go consigne »). Aucune logique : la consigne à donner à un
 * assistant IA, et les textes de l'écran. Le test compare la consigne au §3
 * du .md au caractère près.
 *
 * MAJK n'envoie rien et ne recommande aucun assistant : la personne copie,
 * colle où elle veut, et revient coller la réponse.
 */

export const CONSIGNE_PROGRAMME = `Tu convertis un programme de musculation en un fichier pour l'application MAJK.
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
- Le bloc JSON est complet et se lit seul.`;

export const TEXTES_GABARIT = {
  titre: 'Tu as ton programme en PDF ou en photo ?',
  etapes: [
    'Copie la consigne ci-dessous.',
    'Donne-la à l’assistant IA de ton choix, avec ton document.',
    'Colle sa réponse ici. MAJK te montre ce qu’il a compris avant d’enregistrer.',
  ],
  copier: 'Copier la consigne',
  copiee: 'Consigne copiée : colle-la à ton assistant, avec ton document.',
  copieImpossible: 'Copie impossible ici : sélectionne le texte de la consigne ci-dessous.',
  voir: 'Voir la consigne',
  prudence:
    'Ton document part chez l’assistant que tu choisis, pas chez MAJK. Ne lui donne que ton propre programme, ou un programme que tu as le droit d’utiliser.',

  coller: 'Coller la réponse',
  collerAide: 'Colle ici la réponse de l’assistant.',
  lire: 'Lire la réponse',
  sansJson: 'Cette réponse ne contient pas de fichier : il manque le bloc entre { et }.',

  copierErreurs: 'Copier les erreurs',
  erreursCopiees: 'Erreurs copiées : recolle-les à ton assistant.',
  enteteErreurs: 'Corrige ces erreurs et redonne le fichier complet :',
} as const;
