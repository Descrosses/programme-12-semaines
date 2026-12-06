# Le bilan de fin de cycle POWER (combine S12) et la transition qui suit

> **Statut : VALIDÉ par Guillaume le 6 décembre 2026** (« go bilan s12 » :
> les cinq choix du §7). **Lot 1 (§1 à §3) codé le même jour.** Le §4 est
> BLOQUÉ : il attend que Guillaume écrive les transitions de 4 semaines.
>
> Demandes de Guillaume (6 décembre) : « proposer des interprétations des
> résultats après le combiné S12 et suggérer un cycle de 4 semaines pour
> rattraper tel ou tel retard » ; « proposer les cycles de 4 semaines après
> S12 en expliquant brièvement ce que chaque cycle travaille ».
>
> Chaque règle dit d'où elle vient : **§13** (cibles déjà VALIDÉES du
> programme, `programme-final-12-semaines.md`), **décision de Guillaume**
> (écrite dans `CLAUDE.md`) ou **choix de Claude** (à valider). Aucune
> étude nouvelle n'est citée : rien ici ne s'appuie sur autre chose que le
> programme lui-même.

---

## 0. Ce qui existe déjà

- L'écran Combine montre « Mon avant · après » : chaque test S0 contre S12,
  vert pour un progrès, rouge pour un recul, « non mesuré » s'il manque une
  des deux mesures (`engine/comparatif.ts`).
- Le §13 du programme donne, test par test, la **progression visée en 12
  semaines**, et un **« vrai critère »**.
- Les transitions POWER existent au catalogue (`power-transition1`,
  `power-transition2`, `power-transition-finale`), toutes « à venir », avec
  une phrase : « Travail des points faibles : renforcement, core, mobilité,
  unilatéral. » **Aucune séance n'est écrite.**
- Décision de Guillaume (déjà prise) : à chaque transition, on choisira
  **UN** cycle de renfo parmi plusieurs, selon le point faible à travailler,
  toujours avec un gros travail de tronc. Rien n'est imposé, un même renfo
  peut se refaire. **Rien ne se construit avant que Guillaume ait écrit les
  cycles.**

Ce qui manque aujourd'hui : l'appli montre les écarts, mais **ne les lit
pas**. Elle ne dit ni « c'est dans la cible », ni « c'est là que tu as pris
du retard », ni quoi faire ensuite.

---

## 1. Lire chaque test contre sa cible (§13)

**Source : §13.** Pour chaque test qui a une cible, l'écart S0 → S12 se lit
contre la fourchette du §13 :

| Test du combine       | Cible du §13 (12 semaines) | Mesuré en     |
| --------------------- | -------------------------- | ------------- |
| Back Squat 1RM        | +7 à 11 %                  | % du S0       |
| Bench 1RM             | +3 à 6 %                   | % du S0       |
| Deadlift 1RM          | +4 à 7 %                   | % du S0       |
| Tractions lestées 1RM | +3 à 5 %                   | % du lest S0  |
| Push Press 1RM        | +5 à 8 %                   | % du S0       |
| Tractions strictes    | +11 à 28 %                 | % des reps S0 |
| Broad Jump            | +5 à 8 %                   | % du S0       |
| Vertical Jump         | +4 à 6 cm                  | cm            |
| Ab Wheel              | +20 à 30 %                 | % des reps S0 |

Trois verdicts, **jamais une note** :

- **« Sous la cible »** : en dessous du bas de la fourchette (un recul
  compris) ;
- **« Dans la cible »** : bornes comprises ;
- **« Au-dessus de la cible »**.

**Choix de Claude** (à valider) :

1. Une mesure absente (S0 ou S12) : « non mesuré », **aucun verdict**.
2. Les tests **sans cible au §13** (Hanging Leg Raise, sprint 20 m) :
   l'écart est dit, sans verdict. Le poids de corps n'entre pas dans le
   bilan (ce n'est pas une performance, et il n'a plus de cible).
3. **Le sprint 10 m n'a jamais de verdict** : le §13 dit que c'est un
   indicateur, pas un objectif. Il n'apparaît que dans le constat du §2.
4. **Le recul est dit en mots, jamais en rouge vif** : même règle que le
   bilan de séance (`regles-progres.md`).

**Précisions de calcul** (choix de Claude, écrites au codage) :

- l'écart est arrondi au dixième (« +6,8 % », « +5 cm ») et c'est CE
  chiffre qui est comparé à la fourchette : le verdict ne contredit jamais
  le nombre affiché à côté ;
- tractions strictes : les bornes écrites au §13, 11 et 28 % (l'écran
  Combine calcule sa colonne « Cible » sur 11,1 et 27,8 % : même règle,
  arrondie autrement ; aucune des deux ne change ici).

**Limite à écrire à l'écran** (choix de Claude) : une seule mesure de 1RM
varie d'un jour à l'autre (sommeil, échauffement, motivation). Un écart de
1 ou 2 % au bord d'une fourchette ne veut pas dire grand-chose. L'appli ne
le corrige pas (aucune formule), elle le dit une fois, en une phrase.

---

## 2. Le constat d'ensemble

**Source : §13**, mot pour mot ou presque. Deux constats seulement, parce
que le programme n'en écrit que deux :

- **« Le vrai critère »** : si les 1RM montent mais que les sauts stagnent,
  « le programme n'a produit que de la force : demi-échec ». À l'écran :
  « Tes charges ont monté, tes sauts non : ce cycle a surtout produit de la
  force. »
- **Le transfert** : si le squat, le deadlift et les sauts progressent et
  que le sprint ne bouge pas du tout, « le transfert ne se fait pas ». C'est
  une information, pas une note.

**Précisions de calcul** (choix de Claude, écrites au codage) :

- « les charges ont monté » = chaque 1RM mesuré aux deux combines (squat,
  bench, deadlift, tractions lestées, push press) a progressé, et il y en a
  au moins deux ; « les sauts non » = chaque saut mesuré aux deux combines
  est **sous la cible**, et il y en a au moins un ;
- « le transfert ne se fait pas » = squat, deadlift et au moins un saut
  mesurés aux deux combines, tous en progrès, et le sprint 10 m mesuré aux
  deux sans être plus rapide. À l'écran : « Ton squat, ton deadlift et tes
  sauts progressent, ton sprint 10 m non : le transfert vers la vitesse ne
  se fait pas. C'est une information, pas une note. »
- aucun des deux : aucune phrase (pas de « tout va bien » inventé).

**Tranché par Guillaume** (§7, point 3) : pas d'autres constats. Par exemple
« sauts en progrès, 1RM stables » ou « haut du corps en retard sur le bas ».
Le §13 ne les écrit pas : **je ne les invente pas.**

---

## 3. Ranger les tests par qualité

**Choix de Claude** (à valider) : pour pouvoir dire « ton point faible,
c'est… », chaque test est rangé sous UNE qualité :

| Qualité                 | Tests                                 |
| ----------------------- | ------------------------------------- |
| Force du bas du corps   | Back Squat, Deadlift                  |
| Pousser (haut du corps) | Bench, Push Press                     |
| Tirer (haut du corps)   | Tractions lestées, Tractions strictes |
| Explosivité             | Broad Jump, Vertical Jump             |
| Tronc                   | Ab Wheel, Hanging Leg Raise           |

**Corrigé au codage** : le brouillon avait une sixième qualité, « Prise et
porté » (Farmer Carry). Le Farmer Carry n'est PAS un test du combine (il
est au programme du vendredi) : la qualité est retirée, aucune n'est
inventée à sa place. Les sprints ne sont rangés sous aucune qualité : ce
sont des indicateurs (§1, point 3).

**La qualité « en retard »** (choix de Claude) : celle qui a au moins un
test **sous la cible** du §13. Il peut y en avoir plusieurs, ou aucune.
L'appli ne classe pas les retards entre eux par une formule : elle les
nomme, dans l'ordre du tableau.

---

## 4. Suggérer une transition de 4 semaines — BLOQUÉ

**Ce qu'il faut d'abord, et que seul Guillaume peut écrire** : la liste des
transitions POWER, avec pour chacune son nom, **une phrase** sur ce qu'elle
travaille, et la ou les qualités du §3 qu'elle sert.

Exemple de la FORME attendue (les noms sont des exemples, PAS des titres) :

| Transition           | Ce qu'elle travaille (une phrase) | Qualités servies              |
| -------------------- | --------------------------------- | ----------------------------- |
| _Renfo dos_          | _à écrire par Guillaume_          | _Tirer, Tronc ?_              |
| _Renfo ischios_      | _à écrire par Guillaume_          | _Force du bas ?_              |
| _Renfo pecs-épaules_ | _à écrire par Guillaume_          | _Pousser ?_                   |
| _Renfo fessiers_     | _à écrire par Guillaume_          | _Force du bas, Explosivité ?_ |

**Quand cette liste existera**, la règle proposée (choix de Claude) :

1. Une qualité en retard → l'appli **propose** la ou les transitions qui la
   servent, avec leur phrase. Elle ne choisit jamais à la place de la
   personne : toutes les autres transitions restent affichées dessous.
2. Plusieurs qualités en retard → une proposition par qualité, deux au plus.
3. Aucune qualité en retard → « Tout est dans la cible : choisis la
   transition qui te tente. »
4. Le constat « demi-échec » du §2 (force sans vitesse) → la phrase du §13
   (« le bloc suivant sera orienté vitesse ») est rappelée, sans imposer de
   transition.

---

## 5. La liste des transitions après S12

**Choix de Claude** : une seule liste, sous le bilan : toutes les
transitions de la famille, chacune avec son nom et **sa phrase du
catalogue, mot pour mot** (la même que le verso des cartes de l'Accueil).
Celles que le §4 propose sont signalées « Proposée pour ton point faible :
… ». Aucune n'est verrouillée par le bilan.

Tant que les transitions ne sont pas écrites, la liste n'apparaît pas : un
bouton vers un programme « à venir » ne se démarre pas, et ce brouillon ne
crée **aucune** ligne aux noms provisoires.

---

## 6. Où, et quand

**Choix de Claude** :

- Sur l'écran Combine, **sous** « Mon avant · après », dès qu'une mesure
  S12 existe ; et en fin de cycle sur Aujourd'hui, avec la carte « Mes
  exercices » (remplacements de fin de cycle) qui y est déjà.
- POWER seulement : MASS et LADIES n'ont pas de combine S0 / S12.
- Rien n'est enregistré : le bilan se recalcule sur les mesures.

---

## 7. Les choix (Guillaume, 6 décembre : « go bilan s12 »)

| #   | Question                                                                                    | Décision                          |
| --- | ------------------------------------------------------------------------------------------- | --------------------------------- |
| 1   | Les verdicts « sous / dans / au-dessus de la cible » du §1 ?                                | Oui                               |
| 2   | Le sprint sans verdict, seulement dans le constat de transfert ?                            | Oui (c'est ce que dit le §13)     |
| 3   | D'autres constats que les deux du §13 ?                                                     | Non, tant que tu ne les écris pas |
| 4   | Les qualités du §3 ?                                                                        | Oui                               |
| 5   | Lot 1 = §1 à §3 maintenant (le bilan lu), lot 2 = §4 et §5 quand tes transitions existent ? | Oui                               |
