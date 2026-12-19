# Premier lancement — règles

> **VALIDÉ par Guillaume le 4 décembre**, point par point (maquettes du 4
> décembre) : 1 oui, AMENDÉ (aucune promesse de perte de poids par la seule
> nutrition) ; 2, 3, 4 et 5 validés (le 3 — retirer le bilan complet — après
> discussion : « je valide »). Les textes ci-dessous sont ceux qui
> s'affichent, mot pour mot.
>
> Décision de Guillaume (4 décembre) : **l'utilisateur est autonome.** MAJK ne
> s'associe plus à une image de coaching : plus de « ton coach », plus de
> « Guillaume », plus d'adresse e-mail affichée.

## 0. Ce que ça remplace

| Aujourd'hui                                              | Demain                                         |
| -------------------------------------------------------- | ---------------------------------------------- |
| Accueil vierge, sans explication                         | Un écran de bienvenue                          |
| Bilan sportif de 10 à 15 minutes, « envoyé à ton coach » | 7 questions, 2 minutes, rien n'est envoyé      |
| « Guillaume confirme après avoir lu ton bilan »          | Une recommandation immédiate, avec ses raisons |
| Date de début vide et obligatoire                        | Pré-remplie au prochain lundi                  |

Les règles d'orientation ne changent pas : ce sont celles de
`regles-orientation-programmes.md` (VALIDÉ). Seules les QUESTIONS sont
raccourcies.

## 1. Quand il s'affiche

- **Une seule fois** : à l'ouverture, quand le téléphone n'a aucun cycle et
  que le premier lancement n'a jamais été vu ni passé.
- « Je sais déjà ce que je veux » le ferme et ouvre le catalogue. Il ne
  revient pas.
- Vu ou passé : noté sur le téléphone seulement (`localStorage`), jamais en
  base, ni dans l'export.
- On peut le refaire : Programmes → « Pas sûr de ton choix ? Trouve ton
  programme » (les questions, sans l'écran de bienvenue).

## 2. Écran « Bienvenue »

| Élément    | Texte                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| Promesse 1 | **Un programme écrit séance par séance** — Tes charges sont calculées pour toi, semaine après semaine. |
| Promesse 2 | **Une séance guidée du début à la fin** — Chrono de repos, consignes et fiches techniques.             |
| Promesse 3 | **Tes repas calculés, tes progrès chiffrés** — Tout reste sur ton téléphone. Aucun compte à créer.     |
| Bouton     | Trouver mon programme · 2 min                                                                          |
| Lien       | Je sais déjà ce que je veux                                                                            |

## 3. Les questions

Une question par écran, de gros boutons, une barre d'avancement, « Retour »
toujours possible. En bas : « Question n sur 7 · rien n'est envoyé ».

| N°  | Titre                   | Réponses                                                                                                                              | Ce que la réponse donne à l'orientation |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1   | Ton objectif            | Devenir plus fort et plus explosif · Prendre du muscle · Me renforcer, reprendre le sport · Perdre du poids · J'ai déjà mon programme | Objectif (§3 des règles d'orientation)  |
| 2   | Tu es                   | Une femme · Un homme · Je préfère ne pas répondre                                                                                     | LADIES seulement (§5)                   |
| 3   | Ton niveau              | Je n'ai jamais pratiqué · Débutant (moins d'1 an) · Intermédiaire · Confirmé                                                          | Niveau                                  |
| 4   | Tes séances par semaine | 2 ou moins · 3 · 4 · 5 ou plus                                                                                                        | Séances par semaine                     |
| 5   | La durée d'une séance   | 20 à 45 minutes · 45 à 60 minutes · 60 minutes ou plus                                                                                | Disponibilités                          |
| 6   | Où tu t'entraînes       | En salle · À la maison · Les deux                                                                                                     | Lieu                                    |
| 7   | Pour ta sécurité        | (voir §4)                                                                                                                             | Avant tout                              |

**Question en plus, seulement si POWER peut correspondre** (objectif « plus
fort et plus explosif », intermédiaire ou confirmé, 5 séances, 60 minutes,
salle) : « Maîtrises-tu le squat, le développé couché et le soulevé de terre
à la barre ? » — Oui · Pas encore.

**« J'ai déjà mon programme »** saute les questions 2 à 6 : après la
question de sécurité, l'écran ouvre ME, MYSELF & I.

**Correspondance avec les règles d'orientation** (ce sont elles qui
décident) :

| Programme                              | Objectif                                                | Niveau                        | Séances            | Durée              | Lieu                 | En plus                |
| -------------------------------------- | ------------------------------------------------------- | ----------------------------- | ------------------ | ------------------ | -------------------- | ---------------------- |
| POWER CYCLE 1                          | Plus fort et plus explosif                              | Intermédiaire ou Confirmé     | 5 ou plus          | 60 minutes ou plus | En salle ou Les deux | Les trois barres : Oui |
| MASS (FORCE en attendant HYPERTROPHIE) | Prendre du muscle                                       | Tout sauf « jamais pratiqué » | 4, ou 5 ou plus    | 60 minutes ou plus | En salle ou Les deux | —                      |
| LADIES CYCLE 1                         | Me renforcer, reprendre le sport — ou Prendre du muscle | Tous                          | 3, 4, ou 5 ou plus | Toutes             | Tous                 | « Une femme »          |

## 4. La question de sécurité

Titre : **Pour ta sécurité**. Phrase : « Es-tu dans l'une de ces
situations ? Coche tout ce qui te concerne. »

- Une douleur ou une blessure en cours
- Un problème de santé suivi par un médecin (cœur, tension, diabète…)
- Enceinte, ou accouchement récent
- Moins de 18 ans
- **Aucune de ces situations**

**Une case cochée autre que « Aucune »** : aucun programme n'est recommandé.
L'écran dit : « **Demande d'abord l'avis d'un professionnel de santé.** Ta
situation mérite un regard médical avant de commencer un programme
d'entraînement. Tu peux consulter les programmes, mais MAJK ne t'en
recommande aucun. » Bouton : « Voir les programmes ».

Ces réponses ne sont **jamais enregistrées** : ni en base, ni dans l'export,
ni dans `localStorage`.

## 5. Écran « Ton programme »

- **Un seul programme recommandé**, avec ses raisons tirées des réponses
  (« Tu veux gagner en force et en explosivité », « Tu as 5 jours d'au moins
  60 minutes »…), sa durée, ses séances par semaine et son lieu, lus au
  catalogue. Bouton : « Commencer ce programme ».
- Dessous : « Voir les autres programmes ».
- **MASS** : MASS FORCE est recommandé, avec la mention « MASS HYPERTROPHIE,
  le point de départ conseillé, arrive bientôt. »
- **Deux programmes correspondent** (une femme qui veut prendre du muscle,
  4 séances de 60 minutes en salle : MASS et LADIES) : le premier dans
  l'ordre POWER, MASS, LADIES est recommandé, l'autre est proposé dessous
  (« Autre possibilité »).
- **Rien ne correspond** : « **Aucun programme de MAJK ne correspond
  exactement à tes réponses pour l'instant.** Tu peux parcourir tous les
  programmes, ou suivre le tien dans ME, MYSELF & I. » Boutons : « Voir les
  programmes » · « Importer mon programme ».
- **« Perdre du poids »** : « **MAJK n'a pas encore de programme de perte de
  poids.** Il est en préparation. En attendant, tu peux parcourir les
  programmes existants. » Bouton : « Voir les programmes ». **Aucune
  promesse** : l'écran ne dit PAS que la nutrition suffit (Guillaume, 4
  décembre : « une diète seule ne suffit pas et un programme sportif seul non
  plus […] promettre de perdre du poids juste en équilibrant l'alimentation
  mais avec un programme prise de masse n'est pas cohérent »).

## 6. Écran « Deux réglages »

| Réglage                                 | Règle                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Je commence le                          | Pré-rempli : le prochain lundi (aujourd'hui si on est lundi). Toucher la date ouvre le calendrier.     |
| Mes charges maximales (POWER seulement) | « Je les mesurerai la première semaine » choisi par défaut ; « Je les connais déjà » ouvre les champs. |

La date proposée n'est enregistrée qu'à « C'est parti ». Les champs des
maxima sont les cinq que mesure le combine initial (squat, tractions lestées,
push press, soulevé de terre, développé couché). Des maxima déjà en base (un
cycle recommencé les garde) ouvrent les champs d'office.

Le poids de corps, la référence de saut et l'objectif de poids ne sont plus
demandés ici : ils restent dans Réglages. LADIES garde son écran de niveau,
MASS FORCE son choix de matériel et son combiné.

**« C'est parti » reste collé au-dessus du menu** (Guillaume, 19 décembre,
« go ergonomie ABCD », audit d'ergonomie) : au bout de la page, le bouton
tombait sous le menu, invisible à l'ouverture. Il est visible dès
l'ouverture et pendant tout le défilement, pour tous les programmes. Ce qui
l'empêche de partir (« À cinq séances, choisis le groupe à accentuer. »,
« Sans cette date, aucune séance ne peut être datée. ») se lit juste
au-dessus de lui ; quand rien ne manque, la phrase « Poids de corps et
autres mesures : plus tard, dans Réglages. » ferme la page, sous les cartes.

## 7. Carte « Bien démarrer » (Accueil)

| Étape                        | Précision affichée                     | Cochée quand                                              | Toucher mène à             |
| ---------------------------- | -------------------------------------- | --------------------------------------------------------- | -------------------------- |
| Faire ma première séance     | Elle t'attend dans ton programme       | Une séance est terminée                                   | La prochaine séance        |
| Poser ma cible nutrition     | 5 minutes · calories et repas calculés | Une cible est posée                                       | Le questionnaire nutrition |
| Faire ma première sauvegarde | Un fichier à garder hors du téléphone  | Un export a été fait, ou une sauvegarde en ligne a réussi | Réglages → Sauvegarde      |

- La carte s'affiche sur l'Accueil dès qu'un programme est démarré, avant
  « Mes programmes », avec son compte (« 1 sur 3 ») et une barre.
- Une étape cochée est barrée et ne se touche plus ; sa précision disparaît.
- Elle disparaît quand les trois étapes sont cochées, et **ne revient pas**
  (noté sur le téléphone, `localStorage`, jamais en base) — même si la cible
  est effacée plus tard.
- « Une séance est terminée » vaut pour tous les programmes du téléphone.
- **LADIES n'a pas d'écran Sauvegarde** : sous LADIES, toucher la troisième
  étape lance directement l'export.

## 8. Les mentions de coach retirées

| Où                              | Aujourd'hui                                                                               | Demain                                                                                                                                                                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Catalogue, carte du bilan       | « Pas sûr de ton choix ? Fais ton bilan sportif — 10 à 15 minutes, envoyé à ton coach. »  | « Pas sûr de ton choix ? Trouve ton programme — 7 questions, 2 minutes. »                                                                                                                                                                                                      |
| Bilan sportif (écran entier)    | Questionnaire long, consentement nommant Guillaume et son adresse e-mail, envoi du résumé | **Retiré de l'appli** (remplacé par le premier lancement)                                                                                                                                                                                                                      |
| Nutrition, cas de sécurité      | « Ta cible sera posée par Guillaume »                                                     | « Dans ta situation, MAJK ne calcule pas de cible automatique. Demande l'avis d'un professionnel de santé (médecin ou diététicien). » (reformulé le 4 décembre : la première version, « MAJK ne te propose pas de cible », laissait croire que l'appli ne calcule jamais rien) |
| Nutrition, point des 2 semaines | « Ton ajustement sera vu avec Guillaume »                                                 | « MAJK ne descend pas plus bas. Pour aller plus loin, demande l'avis d'un professionnel de santé. »                                                                                                                                                                            |
| Questionnaire nutrition         | Envoi du résumé par WhatsApp ou e-mail ; « Vos réponses restent entre vous et Guillaume » | Plus d'envoi ; « Vos réponses restent sur votre téléphone. »                                                                                                                                                                                                                   |
| Consignes de séance             | « … (décision de Guillaume) »                                                             | La parenthèse est retirée, la consigne reste                                                                                                                                                                                                                                   |

**Ce que le lot 3 a retiré en plus, dans le même esprit** (textes écrits par
Claude, à corriger si un mot ne va pas) :

- Questionnaire nutrition, réponse de sécurité : « Merci pour votre réponse.
  Dans votre situation, MAJK ne calcule pas de cible automatique : demandez
  l'avis d'un professionnel de santé. Vous pouvez continuer le
  questionnaire. » (avant :
  « Guillaume en parlera avec vous avant toute proposition »).
- Résumé du questionnaire, cas de sécurité : « SÉCURITÉ — AVIS D'UN
  PROFESSIONNEL DE SANTÉ AVANT TOUTE PROPOSITION » (avant : « À VOIR AVEC
  GUILLAUME »). Le résumé ne s'envoie plus ; il reste replié, à copier.
- Cible impossible faute de réponses : « Complète tes réponses pour obtenir ta
  cible. » (avant : « … ou envoie ton résumé à Guillaume »).
- Import d'un programme : « préparé à partir du PDF de ton programme » (avant :
  « du PDF de ton coach »). Réglages, cibles : « d'un diététicien, ou les
  tiens » (avant : « d'un diététicien, d'un coach, ou les tiens »).
- Le numéro de téléphone et l'adresse e-mail de l'auteur ne figurent plus
  nulle part dans l'appli, ni dans la copie du script du site
  (`docs/questionnaires/plan-alimentaire/app.js`). Ils restent dans
  l'HISTORIQUE du dépôt, public : seul le passage en privé les en retire.
- Les réponses de l'ancien bilan, gardées sur le téléphone, sont effacées au
  lancement.

**Pas touché :** `#/admin` (outil « Préparer une fiche pour quelqu'un »,
qu'aucun lien n'ouvre) et l'échange de fiches des Réglages.

## 9. Choix tranchés (Guillaume, 4 décembre)

1. **« Perdre du poids » parmi les objectifs : OUI**, sans aucune promesse
   (§5). Le programme de perte de poids est À CRÉER : il sera recherché, et
   Guillaume ne veut pas l'écrire sans s'appuyer sur des études.
2. **La question de sécurité bloque toute recommandation : VALIDÉ.**
3. **Le bilan sportif long est RETIRÉ : VALIDÉ** (« je valide », après
   discussion — Guillaume proposait d'abord de le garder en option). Raison :
   la recommandation ne lisait que huit de ses réponses, les mêmes que les 7
   questions ; 10 à 15 minutes de plus donnaient le même programme, et son
   seul autre usage était un résumé « envoyé à ton coach ».
4. **Le questionnaire nutrition garde son vouvoiement pour ce lot : VALIDÉ.**
5. **Ordre des lots : VALIDÉ.** Lot 1 : bienvenue, questions, résultat,
   réglages. Lot 2 : carte « Bien démarrer ». Lot 3 : retrait des mentions de
   coach du §8.
