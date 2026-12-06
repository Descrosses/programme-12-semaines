# Mesures d'usage locales

> **Statut : VALIDÉ par Guillaume le 6 décembre 2026** (choix 1, 2, 4 et 5
> du §7 acceptés ; le point 3 reste à confirmer, voir §7). Codé le même jour.
> Suite de l'audit du 4 décembre : dernier chantier de code du P1 (§13,
> « Mesures d'usage locales », 6 h) et condition des tests avec 8 à 10
> personnes (§15).
>
> Chaque règle dit d'où elle vient : **audit** (indicateur déjà listé au
> §15 de l'audit) ou **choix de Claude** (à valider). Les choix à trancher
> sont au §7.

---

## 1. Pourquoi

Aujourd'hui, MAJK ne sait rien de la façon dont on s'en sert. Avant de
vendre, il faut pouvoir répondre à des questions simples : les gens font-ils
leur première séance ? Combien en font-ils par semaine ? Abandonnent-ils en
pleine séance ? Ouvrent-ils l'écran Progrès ?

Ces mesures servent surtout aux **tests avec 8 à 10 personnes** : à la fin
des deux semaines, chaque testeur copie ses statistiques et te les envoie.

---

## 2. La règle qui prime : rien ne quitte le téléphone

**Choix de Claude, dans la ligne de l'appli.**

- Aucun envoi, aucune requête réseau, aucun service tiers de mesure.
- Les statistiques s'affichent **à la personne elle-même**, sur son
  téléphone.
- Elle peut les **copier** (un texte), puis les envoyer elle-même, si elle
  le veut, à qui elle veut. L'appli ne les envoie jamais.
- Le texte copié ne contient **que des compteurs** : ni charge, ni poids,
  ni nom d'exercice, ni date précise, ni remarque. Il est montré **en
  entier avant** d'être copié.

---

## 3. Les indicateurs

Les huit indicateurs du §15 de l'audit. Six se calculent sur ce que la base
contient déjà ; deux demandent de noter quelque chose de nouveau (§4).

| #   | Indicateur                       | Calcul                                                                                                              | Source           |
| --- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 1   | Première séance faite            | Pour chaque cycle démarré : a-t-il au moins une séance terminée ? Et combien de jours entre son démarrage et elle ? | Base             |
| 2   | Temps pour lancer une séance     | Médiane, sur les séances démarrées : minutes entre l'ouverture de l'appli et « Démarrer » (ou la 1re série validée) | **Nouveau** (§4) |
| 3   | Complétion des séances           | Séances terminées ÷ séances démarrées                                                                               | Base             |
| 4   | Abandon pendant une séance       | Séances démarrées, ni terminées ni « non faites », sans série validée depuis 3 h                                    | Base             |
| 5   | Fréquence hebdomadaire           | Séances terminées par semaine civile (lundi → dimanche), sur les 4 dernières semaines                               | Base             |
| 6   | Achèvement des programmes        | Cycles terminés ÷ cycles démarrés (les cycles « arrêtés » comptent comme démarrés, pas comme terminés)              | Base             |
| 7   | Nouveau programme après un cycle | Cycles terminés suivis d'un nouveau cycle démarré dans les 14 jours                                                 | Base             |
| 8   | Usage du suivi                   | Nombre d'ouvertures des écrans Progrès (tous les univers)                                                           | **Nouveau** (§4) |

**Toutes les familles comptent** : POWER, MASS, importés (table `sessions`)
et LADIES (table `femmesSeances`). Une séance LADIES n'a pas d'heure de
fin : elle compte comme terminée (`terminee`), jamais dans l'indicateur 2.

**Choix de Claude** : une séance « non faite » (sautée) n'est ni démarrée ni
abandonnée ; elle ne compte nulle part, sauf dans un compteur à part
« séances passées » (le calendrier souple les crée).

---

## 4. Ce qui est noté en plus

**Choix de Claude.** Deux choses seulement, que la base ne sait pas :

1. **L'heure d'ouverture de l'appli** (au lancement, et à chaque retour au
   premier plan : sur un iPhone, une appli installée reste souvent en
   mémoire), gardée en mémoire le temps de la visite. Quand une séance démarre, l'écart (en minutes, borné à 60) est
   ajouté à une liste. On ne garde que l'écart, jamais l'heure.
2. **Un compteur** d'ouvertures des écrans Progrès.

Rangement : `localStorage` (`state/mesuresUsage.ts`), **jamais en base** :

- ce ne sont pas des données d'entraînement ;
- elles ne partent ni dans l'export, ni dans la sauvegarde en ligne ;
- restaurer une sauvegarde ne les fausse pas.

Limite assumée : un téléphone réinitialisé perd ces deux compteurs. Les six
autres indicateurs, eux, se recalculent sur la base restaurée.

Taille bornée : les 100 derniers écarts au plus.

---

## 5. Où on les voit

**Choix de Claude.** Dans **Réglages → Sauvegarde**, une carte repliée
« Mes statistiques d'usage » :

- repliée : une ligne (« 12 séances terminées ») ;
- ouverte : une phrase (« Ce que MAJK compte sur ton téléphone… Rien n'est
  envoyé. »), puis les indicateurs, chacun avec son libellé ;
- en bas : « Copier mes statistiques », qui montre d'abord le texte entier ;
- sous LADIES (pas d'écran Sauvegarde), la même carte dans le Profil,
  section « Statistiques ».

Un indicateur sans donnée s'écrit « pas encore de donnée », jamais 0.

---

## 6. Le texte copié

**Choix de Claude.** Exemple (chiffres inventés pour l'exemple) :

```text
MAJK — mes statistiques d’usage
Famille suivie : POWER
Programmes démarrés : 2 (terminés : 0, arrêtés : 1)
Première séance faite : 2 programmes sur 2 · le premier : 1 jour après le démarrage
Séances : démarrées : 14 · terminées : 12 · abandonnées : 1 · passées : 2
Séances terminées par semaine (4 dernières, l’actuelle en dernier) : 4, 3, 3, 2
Temps pour lancer une séance (médiane) : 2 min
Nouveau programme dans les 14 jours après un cycle terminé : pas encore de donnée
Écrans Progrès ouverts : 9 fois
```

La ligne « Famille suivie » donne la FAMILLE du programme actif (POWER,
MASS, LADIES, ME, MYSELF & I), jamais le nom d'un programme importé.
**À confirmer** (§7, point 3) : la retirer est un changement d'une ligne.

---

## 7. Les choix (Guillaume, 6 décembre)

| #   | Question                                                     | Décision                                                                                                      |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| 1   | Aucun envoi, copie par la personne seulement ?               | Oui « pour le moment » : une page d'admin est voulue plus tard (§9)                                           |
| 2   | Visible par tous, dans Réglages → Sauvegarde ?               | Oui                                                                                                           |
| 3   | Le texte copié nomme-t-il la famille du programme ?          | **À confirmer.** Codé selon la recommandation : la FAMILLE seulement, jamais un programme importé par son nom |
| 4   | Les deux compteurs nouveaux en `localStorage`, hors export ? | Oui                                                                                                           |
| 5   | La question de satisfaction de fin de cycle (0-10) ?         | Pas dans ce lot                                                                                               |

--- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| 1 | Aucun envoi, copie par la personne seulement ? | Oui |
| 2 | Visible par tous, dans Réglages → Sauvegarde ? | Oui : la transparence est un argument (« tu vois tout ce que l'appli compte ») |
| 3 | Le texte copié nomme-t-il la famille du programme ? | Oui, la FAMILLE seulement (POWER, MASS, LADIES, ME, MYSELF & I), jamais un programme importé par son nom |
| 4 | Les deux compteurs nouveaux en `localStorage`, hors export ? | Oui |
| 5 | La question de satisfaction de fin de cycle (0-10) ? | Pas dans ce lot : elle a sa place à la fin d'un cycle, à écrire avec la suite des cycles |

---

## 8. Ce que ce lot ne fait pas

- Aucune rétention J7 / J30 / J90 comparée entre personnes : elle exige une
  remontée, que ce brouillon refuse.
- Aucun graphique : des chiffres et des phrases.
- Aucun changement de base (aucune migration).

Ordre de grandeur : 6 à 8 h, tests compris.

---

## 9. Une page d'admin plus tard (Guillaume, 6 décembre)

Guillaume : « j'aimerais une page admin à l'avenir, c'est compatible ? »
**Oui, par construction** : le calcul rend un OBJET (`MesuresUsage`,
`engine/mesuresUsage.ts`) et le texte copié n'en est qu'une lecture. Une
page d'admin recevrait ce même objet.

Ce qu'elle demandera, et qui n'existe pas encore :

1. **un envoi**, donc le compte en ligne allumé (après `majk.fr` → Resend →
   SMTP) ;
2. **un consentement à part**, distinct de celui de la sauvegarde, et un
   bouton « Partager mes statistiques » qui montre ce qui part (le §2 reste
   vrai : jamais d'envoi sans geste) ;
3. **une décision RGPD** : des compteurs d'usage reliés à un compte sont des
   données personnelles ;
4. **une table à part** dans Supabase, lisible par l'admin seul.

Rien de cela n'est codé.
