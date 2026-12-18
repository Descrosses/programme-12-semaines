# Orienter vers un programme

> **Statut : VALIDÉ par Guillaume le 23 novembre 2026 — source de vérité.**
> **Révision du 4 décembre (Guillaume, « je valide » le point 3 de
> `regles-premier-lancement.md`) :** le bilan sportif long est RETIRÉ de
> l'appli, et MAJK ne s'associe plus à une image de coaching. Les réponses
> viennent désormais des **sept questions du premier lancement**, traduites
> dans le vocabulaire de ce fichier (§3 de `regles-premier-lancement.md`).
> **Les conditions de chaque programme (§3) n'ont pas changé.** Ce que
> l'écran montre (sécurité, résultat, « aucun programme ») est écrit aux §4
> et §5 de `regles-premier-lancement.md`.
> **Renommage (23 novembre, « go ladies ») :** la famille FEMMES s'appelle
> désormais **LADIES** ; seuls les noms changent, pas les règles.
> Le code le transcrit (`src/data/orientationProgrammes.ts`,
> `src/engine/orientation.ts`) et `orientationProgrammes.test.ts` relit ses
> tableaux. Pour changer une règle : changer ce fichier ET le code.
>
> Chaque règle cite **d'où elle vient** : la fiche du programme au catalogue
> (`src/data/catalogue.ts`, ses « prérequis »), le `.md` du programme, ou
> **une proposition de Claude** à valider. Aucune de ces règles ne sort d'une
> étude : ce sont des choix de l'appli.

---

## 0. Ce que l'orientation fait, et ce qu'elle ne fait pas

- À la fin des sept questions, l'écran « Ton programme » recommande **au plus
  deux** programmes : un recommandé, et une « autre possibilité », chacun avec
  ses raisons.
- C'est une **indication** : tous les programmes disponibles restent
  démarrables au catalogue, recommandés ou non. Rien n'est verrouillé.
- Rien n'est enregistré : ni en base, ni sur le téléphone. Les réponses ne
  font que passer.

---

## 1. Les réponses utilisées

Les libellés entre guillemets des tableaux du §3 sont le **vocabulaire des
règles** (ceux de l'ancien bilan). Le premier lancement y traduit ses
réponses courtes.

| Réponse | Nom dans le code | Usage |
|---|---|---|
| Objectif principal | `q3` | correspondance |
| Niveau | `q9` | prérequis |
| Exercices maîtrisés | `q11` | prérequis (technique des barres) |
| Séances par semaine | `q12` | prérequis |
| Disponibilités (minutes par jour) | `q13` | prérequis (durée des séances) |
| Lieu | `q14` | prérequis (matériel) |
| Sexe | `q2` | LADIES seulement (§5) |

Des objectifs cités au §3 ne sont plus proposés par les sept questions
(« Préparation à un sport ou une épreuve », « Santé / bien-être »…) : ils
restent écrits, sans effet tant qu'aucune question ne les produit.

---

## 2. Avant tout : la sécurité

Une situation cochée à la question de sécurité : **aucun programme n'est
recommandé** (réponse A de Guillaume, étendue le 4 décembre). Le détail est
au §4 de `regles-premier-lancement.md`.

---

## 3. Programme par programme

Un programme est **suggéré** quand **toutes** ses conditions sont remplies.
Pas de score, pas de pondération : chaque raison s'affiche telle quelle.
Au plus deux suggestions (réponse G), dans l'ordre de ce paragraphe :
POWER, MASS, LADIES.

### POWER CYCLE 1 (`power12`)

| Condition | Valeur | Source |
|---|---|---|
| Objectif | « Devenir plus fort », « Améliorer explosivité / vitesse / qualités athlétiques » ou « Préparation à un sport ou une épreuve » | catalogue (objectifs : force maximale, explosivité) |
| Niveau | Intermédiaire, Confirmé ou Avancé | catalogue : « Technique maîtrisée sur les trois barres » |
| Exercices maîtrisés | Squat avec barre **et** Développé couché **et** Soulevé de terre | catalogue : « Technique maîtrisée sur les trois barres » |
| Séances par semaine | 5 ou plus | Guillaume (réponse B) |
| Disponibilités | au moins 5 jours à 60 min ou plus (séances visées : 60 à 75 min) | Guillaume (réponse B) |
| Lieu | Salle ou Plusieurs lieux | **proposition de Claude** (barres, rack, ceinture de lest) |

**À savoir (réponse B) :** le §3 de POWER annonce des séances de 45 à
85 min, et l'appli calcule jusqu'à 81 min le vendredi en S5-7. Quelqu'un
qui a 75 min tout juste dépassera certains jours. La règle reste la tienne :
c'est une indication, pas un verrou.

### La famille MASS — chemin conseillé : HYPERTROPHIE → FORCE → CONGESTION

**Décision de Guillaume (réponses C et D) :** la suggestion suit le chemin
déjà écrit au catalogue. Le point de départ du chemin MASS, et le programme
des débutants, est **MASS HYPERTROPHIE 1.0** (`mass8`, pas encore créé).
MASS FORCE peut être suggéré même en version de travail.

**Tant que HYPERTROPHIE n'existe pas (réponse H) :** l'écran le mentionne
comme point de départ conseillé, bientôt disponible (une mention, pas une
suggestion : elle ne compte pas dans les deux), et
suggère en attendant le programme disponible qui suit sur le chemin :
**MASS FORCE**. MASS CONGESTION, troisième étape, n'est pas suggéré au
départ.

La famille MASS correspond quand **toutes** les conditions du tableau
ci-dessous sont remplies. Ce sont les prérequis du catalogue de MASS
CONGESTION, le seul programme MASS qui en a d'écrits ; ils valent pour toute
la famille tant que HYPERTROPHIE et FORCE n'ont pas les leurs.

### Conditions de la famille MASS

| Condition | Valeur | Source |
|---|---|---|
| Objectif | « Prendre du muscle » | catalogue : « Prise de masse musculaire et congestion » |
| Niveau | Débutant, Intermédiaire, Confirmé ou Avancé (« Jamais pratiqué » écarté) | catalogue + Guillaume (réponse C) |
| Séances par semaine | 4 ou plus | catalogue : « Quatre ou cinq séances par semaine » |
| Disponibilités | au moins 4 jours à 60 min ou plus | catalogue : « environ 60 minutes » |
| Lieu | Salle ou Plusieurs lieux | catalogue : « Smith machine, poulies, machines guidées et haltères » |

### MASS FORCE (`mass-force`)

**Suggéré quand la famille MASS correspond, même en version de travail**
(Guillaume, réponse D : « programme à compléter, mais chemin déjà écrit
comme ça » ; réponse H).

### MASS HYPERTROPHIE (`mass8`)

Le point de départ du chemin MASS et le programme des débutants (réponse C).
Mentionné « bientôt disponible » quand la famille MASS correspond ; il
deviendra LA suggestion MASS quand il existera (ce fichier sera alors
révisé).

### Transitions et cycles suivants (POWER, LADIES)

Jamais suggérés : « à venir », ils ne se démarrent pas, et le parcours les
ouvre après l'étape précédente.

### LADIES CYCLE 1 (`femmes8`)

| Condition | Valeur | Source |
|---|---|---|
| Objectif | « Me renforcer musculairement (sans viser la prise de masse) », « Reprendre le sport », « Santé / bien-être », « Améliorer condition physique / endurance » ou « Prendre du muscle » (prise de masse, volume des fessiers) | Guillaume (réponse E) |
| Sexe | Femme | Guillaume (réponses E et F) |
| Séances par semaine | 3 ou plus | catalogue : « Trois créneaux… par semaine » |
| Disponibilités | au moins 3 jours à 20 min ou plus | catalogue : « de 20 à 45 minutes » |
| Lieu | n'importe lequel | catalogue : « Un tapis, une paire d'haltères légers et un kettlebell — ou une salle de sport » |
| Niveau | n'importe lequel | le programme a trois niveaux (débutante, intermédiaire, confirmée) |

### ME, MYSELF & I

Jamais suggéré : il accueille un programme que la personne apporte.

---

## 4. Quand rien ne correspond

L'écran le dit sans rien promettre (§5 de `regles-premier-lancement.md`).

**Ce sera fréquent, et il faut le savoir :** l'objectif **« Perdre du
poids / de la masse grasse »** n'a **aucun programme** dans l'appli
aujourd'hui (il est à créer). Le seul cycle de perte de poids écrit au
catalogue est LADIES CYCLE 3, « à venir ».

---

## 5. Le sexe : seulement pour LADIES

**Décision de Guillaume (réponses E et F) :** LADIES CYCLE 1 n'est suggéré
qu'à une personne qui a répondu « Femme ». Pour POWER et MASS, le sexe ne
compte jamais.

Il ne décide pas seul : l'objectif, les séances et les disponibilités
doivent aussi correspondre. « Je préfère ne pas répondre » ne reçoit pas
LADIES (lecture stricte de « si c'est une femme »).

---

## 6. Réponses de Guillaume (23 novembre)

| | Question | Réponse |
|---|---|---|
| A | Orange : suggérer quand même ? | Non |
| B | POWER : jours et minutes ? | 5 jours à 60-75 min |
| C | MASS CONGESTION : « Débutant (moins d'1 an) » suffit ? | Oui, mais départ MASS et débutants → HYPERTROPHIE 1.0 (à créer) |
| D | MASS FORCE en version de travail : suggéré ? | Oui, le chemin est déjà écrit ainsi |
| E | LADIES CYCLE 1 : quels objectifs ? | Renforcement, reprise, santé, condition physique, et prise de masse / volume des fessiers si c'est une femme |
| F | LADIES CYCLE 1 à un homme qui correspond ? | Non |
| G | Au plus deux suggestions ? | Oui |
| H | MASS tant que HYPERTROPHIE n'existe pas ? | HYPERTROPHIE « bientôt disponible » + MASS FORCE en attendant |
