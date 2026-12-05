# Le calendrier souple

> **Statut : VALIDÉ par Guillaume le 5 décembre 2026 (« go calendrier »,
> les six recommandations du §9 retenues telles quelles) — source de
> vérité.** Suite de l'audit du 4 décembre (axe 6, « Flexibilité et
> autonomie », 5/10). Le code le transcrit (`src/engine/calendar.ts`,
> `src/engine/calendrierSouple.ts`) et `calendrierSouple.test.ts` relit ses
> seuils. Pour changer une règle : changer ce fichier ET le code.
>
> Chaque règle dit d'où elle vient : **constat** (lu dans le code),
> **étude** (résumé relu, référence au §11) ou **choix de Claude**, validé
> avec le reste.

---

## 0. Le problème, tel qu'il est dans le code

**Constat** (`src/engine/calendar.ts`). Sous POWER, MASS et un programme
importé, chaque séance a une date calculée une fois pour toutes :
date de début + semaine × 7 + jour. L'écran Aujourd'hui montre la case du
jour, sans regarder ce qui a été fait.

Exemple. Tu fais le mercredi de la semaine 5, puis tu pars trois semaines.
À ton retour, l'appli t'ouvre la semaine 8. Les semaines 5 (fin), 6 et 7
sont derrière toi. Le programme a avancé sans toi.

Le seul levier aujourd'hui : changer la date de début dans Réglages. Il
décale **tout**, y compris les dates des séances déjà faites, qui
deviennent fausses.

LADIES n'a pas ce défaut : sa séance du jour est « la première non
faite ». Elle n'est pas concernée par ce fichier.

---

## 1. Le principe

1. **Le programme ne change pas.** Une séance reste rangée sous sa case
   (semaine, jour). Son contenu, ses charges, sa progression ne bougent pas.
   Seule sa **date** peut glisser.
2. **On glisse par semaines entières.** Le lundi reste un lundi : l'ordre
   et l'écart entre les séances, écrits par le programme, sont gardés.
3. **Rien ne glisse seul.** L'appli constate, propose, et c'est toi qui
   décides.
4. **On ne réécrit pas le passé.** Une séance commencée garde sa date.
5. **Sans pause, rien ne change** : mêmes dates, au jour près, qu'avant.

---

## 2. Les séances en retard de la semaine

**Constat.** On peut déjà ouvrir n'importe quelle séance depuis l'écran
Semaine et la faire un autre jour. Mais Aujourd'hui ne le propose pas.

**Règle (choix de Claude).** Sous la séance du jour (ou sous « Repos »),
Aujourd'hui liste les séances **de la semaine en cours** datées d'avant
aujourd'hui, ni commencées ni marquées « non faites » :

> **En retard cette semaine**
> Mercredi — _nom de la séance_ · **Ouvrir** · **Non faite**

- « Ouvrir » ouvre la séance telle qu'elle est.
- « Non faite » est le geste qui existe déjà dans la séance.
- La semaine suivante, elles sortent de la liste : l'écran Semaine les
  montre toujours, comme aujourd'hui.
- « De la semaine en cours » se lit deux fois : la semaine du programme où
  l'on est, et les six jours qui précèdent aujourd'hui. Sans cette seconde
  borne, après une reprise, une séance sautée trois semaines plus tôt
  reviendrait dans la liste.
- Rien n'est écrit en base par cette liste.

---

## 3. Reprendre après une pause

### Quand la carte s'affiche

**La séance de reprise** = celle qui suit, dans l'ordre du programme, la
dernière séance **commencée** (au moins une série validée, ou terminée).
Les séances marquées « non faites » sont passées. Sans aucune séance
commencée : la première du programme.

La carte « Tu reprends ? » s'affiche en tête d'Aujourd'hui quand **la
séance de reprise est datée d'au moins 7 jours avant aujourd'hui** (choix
de Claude, §9 point 1).

Conséquence voulue : quelqu'un qui saute une séance de temps en temps et
continue ne voit **jamais** cette carte. Elle ne vise que l'arrêt réel.

### Ce que la carte dit

Le constat d'abord, puis deux boutons. Le jour s'écrit sur deux chiffres
(01, 02, 03… : Guillaume, 5 décembre), ici comme dans toute l'appli. L'exemple du §0, pour un POWER
commencé le lundi 2 novembre 2026 et un retour le lundi 28 décembre (le
test le rejoue et compare mot pour mot) :

> **Tu reprends ?**
> Ta dernière séance : Mercredi, semaine 5. Depuis, 13 séances sont
> passées au calendrier.
>
> **Reprendre où j'en étais** — Vendredi, semaine 5, le vendredi 01
> janvier. La fin du programme passe du dimanche 31 janvier au dimanche 21
> février.
>
> **Continuer au calendrier** — Semaine 8 dès aujourd'hui. Les 13 séances
> passées sont marquées « non faites ».

### « Reprendre où j'en étais »

- L'appli insère une pause de **N semaines entières** juste avant la
  séance de reprise. N = le plus petit nombre qui amène cette séance à
  aujourd'hui ou plus tard.
- La séance de reprise et **toutes celles qui la suivent** glissent de
  N semaines. Celles d'avant gardent leur date.
- Si la reprise tombe dans quelques jours (retour un lundi, reprise un
  vendredi), Aujourd'hui affiche « Reprise vendredi 01 janvier » ; la
  carte « Prochaine séance » de l'Accueil permet déjà de l'ouvrir avant.
- L'écran Semaine montre une ligne « Pause de 3 semaines » à l'endroit
  de la coupure.

### « Continuer au calendrier »

- Les séances entre la séance de reprise et aujourd'hui (non compris)
  sont marquées « non faites ». Rien n'est effacé ; le geste se défait
  séance par séance, comme aujourd'hui.
- La carte ne revient pas pour elles.

### Après une longue pause

**Étude.** L'arrêt complet de la musculation fait baisser toutes les
qualités de force (Bosquet 2013, méta-analyse). La baisse de la force
maximale est du même ordre avant 7 jours et entre 7 et 14 jours, puis
s'accélère à partir de 15 jours (Bosquet 2013, tel que rapporté par
Travis 2020). Après 4 semaines d'arrêt complet, une revue rapporte 6 à
9 % de force maximale en moins chez des hommes actifs (Latella & Haff
2020). La puissance baisse plus vite que la force (Kraemer 2002 : −9 à
−10 % de puissance pour des changements « minimes » de force).

**Règle (choix de Claude, §9 point 3).**

- Pause de **1 ou 2 semaines** : la reprise se fait telle quelle, sans
  phrase.
- Pause de **3 semaines ou plus** : la carte ajoute une phrase, et un
  lien vers « Recommencer à zéro » (qui existe déjà dans Parcours) :

  > Après plus de 2 semaines sans séance, tes charges d'avant peuvent être
  > trop lourdes. Baisse-les si besoin : la suite repart de ce que tu fais
  > réellement. Tu peux aussi recommencer le programme.

  Le nombre suit la pause : une pause de N semaines entières correspond à
  un retard de plus de N − 1 semaines (3 semaines de pause = 15 à 21 jours
  de retard). La phrase dit donc « plus de 2 semaines », jamais « 3 » :
  elle n'arrondit pas vers le haut.

- **Aucune charge n'est baissée automatiquement.** Aucune formule de
  « perte par semaine d'arrêt » n'est validée, et les études ci-dessus ne
  donnent pas une règle au kilo. L'appli ne l'invente pas.

---

## 4. Défaire une pause

Dans Réglages, sous la date de début : « Pause de 3 semaines avant
Vendredi, semaine 5 — **Retirer** ».

- Seule la **dernière** pause se retire, et seulement tant que la séance
  de reprise n'est pas commencée. Après, la retirer changerait la date
  de séances faites.
- Changer la date de début garde les pauses et décale le tout, comme
  aujourd'hui.

---

## 5. Les programmes concernés

| Programme         | Concerné | Pourquoi                                          |
| ----------------- | -------- | ------------------------------------------------- |
| POWER             | oui      | dates calculées, combine initial et final compris |
| MASS FORCE        | oui      | sa progression lit déjà les séances faites        |
| MASS CONGESTION   | oui      | dates calculées                                   |
| Programme importé | oui      | dates calculées                                   |
| LADIES            | non      | « première séance non faite », aucune date        |

---

## 6. Ce qui ne bouge pas

- Le contenu des séances, les charges, la progression, les records.
- Les dates **réelles** : pesées, photos, vidéos, résultats du combine,
  point des deux semaines de la nutrition.
- Les séances commencées avant la pause : leur date reste.
- « Recommencer à zéro » : le cycle neuf n'a aucune pause.
- Le compte en ligne et l'export : les pauses sont rangées sur la ligne
  du cycle et partent avec elle. Une vieille sauvegarde n'en a pas : elle
  se relit comme avant.

---

## 7. Ce que ce lot ne fait PAS

- **Prévoir une pause à l'avance** (« je pars du 20 au 3 ») : même
  mécanique, un écran de plus. Lot 2 (§9 point 5).
- **Changer durablement ses jours** (« jamais le mercredi, toujours le
  jeudi ») : l'écart entre les séances est une règle sportive de chaque
  programme. C'est à toi de l'écrire, pas à l'appli de la déduire (§9
  point 6).
- **Déplacer une seule séance à une date choisie** : la liste « En retard
  cette semaine » couvre le besoin courant sans rien enregistrer.
- **Noter le jour réel d'une séance faite en retard** : la séance garde
  la date de sa case, comme aujourd'hui. L'heure réelle de fin existe
  déjà en base, elle n'est pas affichée.

---

## 8. Garde-fous prévus au code

- **Avant tout changement**, un fichier fige les dates des 12 semaines de
  chaque programme (l'empreinte actuelle ne voit pas les dates). Sans
  pause, il doit rester identique au jour près.
- Moteur pur, testé seul : séance de reprise, N, dates après pause, deux
  pauses de suite, pause retirée.
- Contre-épreuves : une séance commencée ne change jamais de date ; la
  carte ne s'affiche pas pour une séance sautée isolée.
- Vérification au navigateur sous POWER, MASS FORCE, MASS CONGESTION et
  un programme importé.

**Coût réel.** Le calendrier est appelé à 21 endroits, dans 9 fichiers
(Réglages, Parcours, Accueil, Aujourd'hui, Semaine, séance, suivi photo,
base). C'est le chantier le plus risqué depuis le premier lancement :
deux lots, pas un.

- Lot 1 : moteur + dates figées + « En retard cette semaine ».
- Lot 2 : carte « Tu reprends ? », pause dans Semaine et Réglages.

**Les deux lots sont FAITS (5 décembre).** Les dates figées
(`src/engine/__fixtures__/dates-programmes.txt`) ont été écrites avec le
calendrier d'avant, et n'ont pas bougé d'un jour.

---

## 9. Les six choix à trancher

| #   | Question                                                          | Recommandation de Claude                                            |
| --- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | À partir de combien de jours de retard la carte s'affiche ?       | 7 jours                                                             |
| 2   | Reprendre à la séance exacte, ou au lundi de la semaine ?         | À la séance exacte : rien de ce qui est fait n'est refait           |
| 3   | Après 3 semaines : la phrase du §3 et le lien, sans baisse auto ? | Oui. Le seuil et la phrase sont à valider mot pour mot              |
| 4   | Une phrase de prudence sur deux séances rapprochées (§2) ?        | Non dans ce lot. Si tu en veux une, c'est toi qui l'écris           |
| 5   | La pause prévue à l'avance ?                                      | Plus tard, après avoir vu la reprise fonctionner sur ton iPhone     |
| 6   | Changer durablement ses jours d'entraînement ?                    | Pas maintenant : il faut d'abord ta règle d'écart entre les séances |

---

## 10. Limites

- Seuls les **résumés** des études ont été lus. Le détail par durée de
  Bosquet 2013 vient d'une revue qui le cite (Travis 2020), pas de
  l'article lui-même.
- Ces études portent sur un arrêt **complet**. Des vacances actives ne
  sont pas un arrêt complet : la baisse réelle est sans doute moindre.
- Le seuil de 3 semaines est un choix de Claude, appuyé sur « s'accélère
  à partir de 15 jours ». Ce n'est pas un seuil écrit par une étude.
- Rien n'a été essayé sur un téléphone : c'est un texte.

---

## 11. Sources

- Bosquet L. et al. (2013). _Effect of training cessation on muscular
  performance: a meta-analysis._ Scand J Med Sci Sports.
  doi:10.1111/sms.12047
- Travis S. K. et al. (2020). _Tapering and Peaking Maximal Strength for
  Powerlifting Performance: A Review._ Sports. doi:10.3390/sports8090125
- Latella C., Haff G. G. (2020). _Global Challenges of Being a Strength
  Athlete during a Pandemic._ Sports. doi:10.3390/sports8070100
- Kraemer W. J. et al. (2002). _Detraining produces minimal changes in
  physical performance and hormonal variables in recreationally
  strength-trained men._ J Strength Cond Res. PMID 12173951
