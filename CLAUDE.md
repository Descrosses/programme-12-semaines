# Dcross-fit — notes pour Claude Code

Application web installable (PWA) de préparation physique. Hors ligne à 100 %.
Sans compte, aucune donnée ne quitte l'appareil. Depuis le lot 1 du compte en
ligne (23 novembre), un compte **facultatif** sauvegarde une copie en ligne
(voir plus bas).

Interlocuteur : **Guillaume**, 34 ans, père de famille, peu de temps, débutant
en IA. **Réponds toujours en français.**

---

## La règle qui prime sur toutes les autres

**Le fichier `.md` est la source de vérité. Le code le transcrit, il ne le
réinterprète pas.**

- `programme-final-12-semaines.md` — le programme POWER 12, section par section
  (§3 semaine type, §8 modifications par bloc, §11 règles de progression,
  §13 objectifs). Il n'y a plus de §14 : le suivi de l'adducteur gauche a
  été retiré, voir plus bas.
- `plan-alimentaire-12-semaines.md` — le plan alimentaire personnel de
  Guillaume.
- `regles-cibles-nutrition.md` — les règles de calcul des cibles
  nutritionnelles (validées le 23 novembre, **codées côté coach seulement**) : Mifflin-St
  Jeor, grille d'activité, objectif (perte −15/−20/−25 %, prise +5/+10/+15 %),
  protéines 1,8 g/kg (2,2 en perte), lipides 25 % (≥ 0,6 g/kg), glucides le
  reste, même cible repos/entraînement, exclusions et planchers, réajustement
  ±100 kcal toutes les 2 semaines. Chaque section sépare les études des choix
  de l'appli : ne pas présenter un choix de l'appli comme une recommandation
  scientifique.
  **Calcul coach — FAIT** (« go calcul coach ») : valeurs dans
  `data/reglesCiblesNutrition.ts` (relues dans le `.md` tableau par tableau,
  exemple du §8 rejoué : `reglesCiblesNutrition.test.ts`), moteur pur
  `engine/calculCibles.ts` (étapes détaillées, exclusions §6, plancher →
  `proposable: false`, chiffres TOUJOURS calculés pour que le coach décide).
  `engine/lireResumeQuestionnaire.ts` relit le résumé du questionnaire collé
  tel quel (message entier, apostrophes typographiques) ; un libellé inconnu
  = donnée manquante, jamais devinée (aller-retour sur 400 profils depuis
  `resume()`). Écran : `components/CalculCoach.tsx` dans la carte
  « Préparer une fiche » de `#/admin` ; « Utiliser cette cible » remplit
  les DEUX journées avec la même cible (§5). Rien n'est enregistré.
  **Côté utilisateur, lot 1 — FAIT** (« go lot 1 », 26 novembre, nutrition
  automatique) : à la fin du questionnaire, carte « Ta cible »
  (`components/CibleCalculee.tsx`, moteur `engine/cibleProposee.ts`). Même
  lecture que le coach (`lireResume(resume(etat))`), donc même chiffre.
  POWER, LADIES, importés, et MASS depuis le 27 novembre
  (`regles-nutrition-mass.md`). Cas du §6
  (exclusion OU plancher) : « Dans ta situation, MAJK ne calcule pas de cible
  automatique. » (« go reformulation » : la phrase dit l'EXCEPTION) + avis d'un
  professionnel de santé (4 décembre ; avant : « posée par Guillaume »), AUCUN
  chiffre ni raison détaillée. Chiffre d'abord, calcul REPLIÉ, UN bouton
  « Utiliser cette cible » → `ciblesNutrition` les deux jours ; cible en
  place annoncée, plan historique masqué annoncé (même règle que la fiche).
  « Aucune cible posée » (Nutrition) mène au questionnaire. Rien avant le
  bouton. `components/cibleCalculee.test.tsx`.
  **Jour de repos − 15 % (perte et maintien) — FAIT** (brouillon VALIDÉ par
  Guillaume le 30 novembre ; §5 de `regles-cibles-nutrition.md`,
  `JOUR_DE_REPOS`) : glucides seulement, moyenne de la semaine GARDÉE (jours
  d'entraînement relevés, arrondis à 10 kcal) ; prise : même cible. Moteur
  `engine/cibleRepos.ts` (`ciblesEntrainementRepos`, garde-fous plancher et
  2 g/kg de glucides → même cible, dit à l'écran). Jours d'entraînement de la
  semaine type : ceux du programme (`joursDeLaSemaine(1)`), sinon (LADIES)
  le nombre de séances du questionnaire (`semaineType`) ; notés dans
  `profilNutrition.joursEntrainement` (absent = profil d'avant, même cible).
  La semaine de repas compose les MÊMES plats, quantités à la cible DU jour
  (`SemaineRepas.repos`, `cibleDuJourDeSemaine`) ; chaque jour se compare à
  la sienne (`ciblesDuJour`). Le point des deux semaines juge la MOYENNE
  (`moyenneDeLaSemaine`) et répartit la nouvelle cible pareil. Pas fait : le
  calcul du coach (`#/admin`) remplit toujours les deux jours pareil ; une
  cible acceptée avant ne change pas tant qu'on ne repasse pas le
  questionnaire. `engine/cibleRepos.test.ts`.
  **Côté utilisateur, lot 2 — FAIT** (« go lot 2 », 26 novembre) : la
  semaine de repas. Source de vérité : `regles-repas-automatiques.md`
  (choix de l'appli, relu par `data/reglesRepasAutomatiques.test.ts`) :
  4 repas (25/30/15/30 %), deux leviers bornés, calories d'abord, pièces
  arrondies puis aliments pesés, ± 10 % par repas, PROTÉINES AVANT LA
  VARIÉTÉ (mesuré : sinon un jour sur deux rate ses protéines d'un quart à
  un tiers), aucun hasard. Moteur `engine/semaineRepas.ts` ; réglage
  `semaineRepas` (non indexé, pas de migration). Composée UNE fois : à
  « Utiliser cette cible » (si aucune semaine ; reprend les aliments du
  questionnaire si la liste est vide) ou par « Composer ma semaine »
  (Nutrition). Elle REMPLACE l'affichage de « Mon plan » (`planPerso`
  jamais effacé) : rangée Lun → Dim ouverte sur aujourd'hui, `PlanPerso`
  en mode `semaine`, « Changer ce repas » = bibliothèque déjà ajustée
  (`ChoixRepas` `ajuster`). Cible changée = bandeau + « Recomposer »,
  jamais seule ; recomposer et « Revenir à mon plan » se confirment.
  Mesuré sur 7 profils (1 200 à 4 000 kcal) : chaque jour entre − 5 et
  + 5 % des calories, protéines à quelques grammes ; 9 à 14 plats par
  semaine ; à 1 200 kcal une seule collation tient sa part (elle revient 6
  jours sur 7) ; l'omelette peut monter à 7 œufs (levier × 2).
  `engine/semaineRepas.test.ts`, `components/semaineRepas.test.tsx`.
  **Lot 3 — FAIT** (« go lot 3 », facteurs validés par Guillaume le 26
  novembre) : « Ma liste de courses » sous les repas de la semaine
  (`components/ListeCourses.tsx`, plein écran). Source de vérité :
  `regles-courses.md` (VALIDÉ), relu par `data/reglesCourses.test.ts`. Facteurs
  de rendement (cuit ÷ cru) de Bognár 2002 (BFE-R-02-03), ligne citée pour
  chacun ; semoule = rapport des calories (choix de l'appli), courgette et
  aubergine = données faibles (ragoût avec ingrédients, n = 3), saumon = la
  ligne du poisson blanc. Poids PRÊT À CUIRE (épluchures en plus, l'écran
  le dit) ; arrondi VERS LE HAUT (10, puis 50 dès 1 000) ; rayons fixes,
  œufs à la crèmerie, pain à la boulangerie ; légumineuses : aussi « en
  conserve, égouttées » (≈ cuit). Coches en `localStorage`
  (`state/coursesCochees.ts`) pour UNE semaine composée (`creeLe`), jamais
  en base. Partage : feuille de partage, sinon presse-papiers. Un test
  refuse tout aliment pesé cuit des repas sans facteur. Les cases à cocher
  sont DESSINÉES (le style commun des champs les étirait). Corrigé au
  passage (lot 2) : en mode semaine, la fiche d'un plat montre les
  quantités DU REPAS (« quantités de ton repas »), plus celles de
  référence. `engine/courses.test.ts`, `components/listeCourses.test.tsx`.
  **Lot 4 — FAIT** (« go lot 4 », précisions validées par Guillaume le 26
  novembre) : le point des deux semaines. Le §7 donnait le tableau ; ses
  « Précisions de calcul » (VALIDÉES, `regles-cibles-nutrition.md`) fixent
  le reste :
  14 jours après la cible acceptée puis après chaque point ; moyenne des 7
  derniers jours contre les 7 d'avant, 4 pesées au moins dans CHACUNE ;
  bornes comprises = on ne change rien ; nouvelle cible = calories ± 100
  puis répartition du §5 refaite (`repartir`, `calculCibles.ts`) sur le
  poids moyen récent ; plancher ou IMC < 18,5 en perte → « MAJK ne descend
  pas plus bas » (4 décembre ; avant : « vu avec Guillaume »), sans chiffre. Moteur pur `engine/reajustement.ts`, valeurs
  `REAJUSTEMENT` (`data/reglesCiblesNutrition.ts`, relues dans le .md).
  Réglage `profilNutrition` (non indexé, pas de migration) : enregistré à
  « Utiliser cette cible », JAMAIS les réponses de sécurité ; il porte la
  date du dernier point. Sans profil : pas de point. Une fiche du coach
  avec des cibles (`patchDeFiche`) ou « Effacer mes cibles » le remet à
  `null` — l'appli n'ajuste pas la cible de quelqu'un d'autre. Écran
  (`components/PointDeuxSemaines.tsx`, sous la cible de Nutrition) : une
  ligne tant que ce n'est pas dû ; le constat AVANT la proposition ;
  « Accepter cette cible » / « Garder ma cible » referment TOUS LES DEUX le
  point pour 2 semaines (un refus n'est pas redemandé chaque jour).
  Accepter écrit la cible les deux jours ; la semaine de repas affiche
  alors « Ta cible a changé » (lot 2), jamais recomposée seule. Cible
  acceptée avant le lot 4 : bouton « Activer le point des 2 semaines » à
  la fin du questionnaire. Pas fait : le contrôle de cohérence avec la
  tendance déclarée sur 4 semaines (§1).
  `engine/reajustement.test.ts`, `components/pointDeuxSemaines.test.tsx`.
  **Cocher un repas mangé** (Guillaume, 26 novembre : « cocher les repas
  faits et pas ajouter "ce que j'ai mangé" qui paraît redondant ») — en
  mode semaine seulement. Une coche par repas posé, à gauche (48 px, pastille
  26, verte une fois mangé) ; SEULEMENT sur le jour même (la semaine est un
  modèle : un autre jour n'a pas de coche). Rangé dans le journal existant
  des repas pris (`mealLog`, clé `semaine:<créneau>` : aucun identifiant du
  plan historique ne s'y confond), par DATE — le lendemain repart vierge.
  « Ce que j'ai mangé » devient « Mon compte du jour » : repas cochés (tels
  qu'ils sont à l'écran) + aliments ajoutés « hors de mes repas », le reste
  à manger dessous. Hors semaine (« Mon plan », plan historique) : rien ne
  change. `cleRepasFait`, `repasFaits`, `mangeDesRepas`
  (`engine/semaineRepas.ts`).
  **Exclusions — « Je ne mange pas »** (Guillaume, 26 novembre, « go
  exclusion » : la semaine ignorait les allergies écrites). Source de
  vérité : §4 de `regles-repas-automatiques.md` (7 familles : viande,
  poisson, œufs, laitiers, arachide, fruits à coque, gluten — avoine
  comprise), transcrit dans `data/exclusionsRepas.ts`, relu par
  `exclusionsRepas.test.ts`. Le questionnaire (copie du site) n'a PAS de
  question « régime » : l'appli ne devine rien, la personne COCHE ; ses
  allergies écrites PRÉ-COCHENT ce qu'elles nomment à « Utiliser cette
  cible » (jamais ne décochent), et le non reconnu est dit mot pour mot
  (`lireAllergies`). Réglage `exclusionsRepas` (non indexé, pas de
  migration). Un repas avec UN aliment écarté n'entre ni dans la semaine
  (même pour remplir : le créneau reste VIDE et c'est dit) ni dans
  « Changer ce repas » / « Choisir un repas », les DEUX modes (seule
  exception à « les cartes s'affichent toujours » : c'est de la sécurité).
  Carte repliable « Je ne mange pas » sous les jours ; phrase de prudence
  TOUJOURS affichée ; changer ses exclusions ne recompose rien (bandeau
  « Ta semaine contient encore… » + « Recomposer »). Limites mesurées : en
  végétalien, 98 g de protéines pour 180 visés ; sans gluten ni laitiers,
  aucun petit-déjeuner ni collation (−40 %). `components/exclusionsRepas.test.tsx`.

  **Grille de la bibliothèque — FAITE** (Guillaume, 27 novembre, « go grille
  bibliothèque, pas d'exclusion soja ») : 33 repas ajoutés (64 au total),
  `photoAVenir` tant que leur photo manque (vignette neutre) — les 33 photos
  livrées le 27 novembre, plus aucun repas en attente. Deux écartées parce qu'elles
  montraient un aliment d'une exclusion absent du repas (flocons d'avoine
  sur un repas sans gluten, fruits à coque sur fromage blanc-pomme) : une
  photo ne doit jamais faire croire qu'un repas « sûr » contient un
  allergène. Les photos livrées avec leur titre incrusté sont recadrées
  SOUS le titre (l'appli écrit le nom). Règle au §5 de
  `regles-repas-automatiques.md`, `GRILLE_BIBLIOTHEQUE` : au moins 7 repas par
  type (petit-déjeuner, collation, plat) pour CHAQUE exclusion seule, au moins
  5 pour CHAQUE paire (`data/grilleBibliotheque.test.ts`, 7 + 21 cas). Quatre
  aliments sourcés NEVO-online 2025/9.0 (Ciqual en maintenance) : `tofu`,
  `boissonSoja`, `yaourtSoja` (rangés `legumineuse`, crèmerie aux courses),
  `galettesRiz`. **Pas d'exclusion soja** : « soja » écrit dans les
  allergies reste « non reconnu ». Exclusions complétées (jambon blanc,
  steak haché, noix, boulgour). Facteurs de courses ajoutés (épinards,
  quinoa ; patate douce et pois chiches « à défaut », pois chiches aussi en
  conserve). **Seuils 5 et 6 repas re-mesurés** : 1 200 kcal tous les deux
  (au lieu de 1 500 / 1 900) — dès 1 200, 5 et 6 repas tiennent aussi bien
  que 4. Plus aucune combinaison des 7 familles ne vide un créneau (la
  phrase « aucun repas pour… » reste en filet). **Au plus un repas au tofu
  par jour** (« go limite tofu », 27 novembre ; §3 de
  `regles-repas-automatiques.md`, `UN_REPAS_PAR_JOUR`) : sans elle, « les
  protéines avant la variété » servait jusqu'à 970 g de tofu un jour sans
  exclusion, 1,2 kg/j en végétalien à 180 g. Relâchée en TOUT DERNIER (un
  créneau ne reste jamais vide pour elle) ; semaine composée seulement,
  jamais « Changer ce repas ». Coût mesuré : végétalien à 180 g visés →
  144-150 g au lieu de 170-177. `engine/limiteTofu.test.ts`.
  **Portions maximales par repas** (« go plafonds », 27 novembre ; §2 de
  `regles-repas-automatiques.md`, `PORTION_MAXIMALE`) : skyr, fromage blanc,
  yaourt grec, yaourt au soja 300 g ; lait, boisson au soja 300 ml ; tofu
  250 g ; lentilles, haricots rouges, pois chiches 300 g ; 5 œufs. Un
  aliment plafonné est FIXÉ et le reste du repas recalculé sans lui (les
  calories tiennent, les protéines manquent). Féculents sans plafond. Une
  quantité réglée à la main n'est jamais plafonnée. **Encadré des
  protéines** (§6, `alerteProteines`, `ALERTE_PROTEINES`) : sous 90 % des
  protéines visées en moyenne, au-dessus de « + Ajouter un repas » ; s'il y
  a ≥ 5 g/jour à gagner avec 5 ou 6 repas, il le chiffre et finit par
  « C’est toi qui décides. » (Guillaume : « lourdement insister […] mais
  c'est lui qui décide ») ; sinon il dit que la bibliothèque ne peut pas
  monter plus haut. Rien ne se recompose seul ; rien quand la cible a
  changé. Mesuré à 2 150/180 : 4 → 6 repas = végétarien 138-150 → 160-164 g,
  végétalien 116-124 → 134-138 g, qui mange de tout ≈ inchangé.
  `engine/portionsEtProteines.test.ts`.

  **Refonte « Journal » + nombre de repas** (Guillaume, 26 novembre, « go
  refonte C avec la possibilité d'ajouter un repas » — maquette C parmi
  trois). Mode SEMAINE de repas seulement : « Mon plan » et le plan
  historique ne bougent pas. Écran : carte « Il te reste aujourd'hui »
  (`components/ResteDuJour.tsx` : le reste en grand, une barre par chiffre
  POSÉ, dépassement dit en mots) — elle REMPLACE « Ta cible aujourd'hui » et
  « Mon compte du jour » ; sept pastilles DATÉES (semaine en cours,
  aujourd'hui repéré par son contour) ; les repas en FRISE (`PlanPerso` mode
  `semaine` : point vert + « · mangé », photo, plat, quantités, kcal, coche
  à droite ; toucher la carte l'ouvre) ; « + Ajouter un aliment hors de mes
  repas » ; pesée ; outils en TUILES (courses, « Je ne mange pas », point
  des 2 semaines tant qu'il n'est pas dû — dû, il monte en carte en haut —,
  recomposer). La phrase de prudence des exclusions reste TOUJOURS
  affichée. Le sélecteur entraînement / repos ne s'affiche en mode semaine
  que si les deux cibles DIFFÈRENT (fiche de coach) : la cible calculée est
  la même les deux jours. **4, 5 ou 6 repas par jour** (§1 de
  `regles-repas-automatiques.md`, relu par le test) : parts 25/30/15/30,
  20/15/25/15/25, 17,5/12,5/22,5/12,5/22,5/12,5 ; 6e créneau `collation3`
  « Collation du soir » (`REPAS_DU_SOIR`, `REPAS_JOURNEE` ; `REPAS_PERSO`
  reste à CINQ pour « Mon plan »), qui puise dans les repas de la collation
  de l'après-midi. **Seuils MESURÉS** (24 cibles, 7 répartitions) : 5 repas
  dès 1 500 kcal, 6 dès 1 900 (`CIBLE_MINIMALE`) — en dessous les collations
  dépassent leur part (jusqu'à + 16 % et + 45 % à 1 200 kcal) : le choix est
  désactivé ET expliqué, `nombreAdmis` plafonne à la recomposition. Des
  collations à 10 % ne tenaient qu'à 2 600 kcal : ne pas y revenir. Le
  nombre vit sur la semaine (`repasParJour`, absent = 4 : une semaine à 4
  repas garde sa forme d'avant) et se choisit EN RECOMPOSANT (tuile, ou
  « + Ajouter un repas » sous le dernier repas), ou par l'emploi du temps
  (ci-dessous). Limite : 11 collations en bibliothèque, la même peut revenir
  7 jours sur 7 à 5-6 repas. Pas fait : le style « Journal » hors mode
  semaine. `components/journalNutrition.test.tsx`,
  `engine/semaineRepas.test.ts`.
  **Emploi du temps alimentaire — FAIT** (brouillon v2 VALIDÉ par Guillaume
  le 30 novembre ; §1 de `regles-repas-automatiques.md`, `HORAIRES`) : à la
  fin du questionnaire, carte OBLIGATOIRE (`components/EmploiDuTemps.tsx`) —
  « Utiliser cette cible » reste fermé (`bloque`) tant qu'elle n'est pas
  validée. Frise de 24 h : la personne pose lever, petit-déjeuner,
  déjeuner, dîner, coucher d'un toucher, puis règle au quart d'heure (− / +).
  L'appli place les collations (`engine/emploiDuTemps.ts`) : après-midi
  toujours (2 h 30 après le déjeuner, à 1 h 30 du dîner, sinon au milieu),
  matin si le trou fait 4 h 30, soir (6e repas) seulement AVEC le matin et à
  2 h du coucher ; retirer le matin retire le soir ; jamais deux repas à
  moins de 1 h 30 ; trou > 5 h signalé. Le nombre de collations DONNE le
  nombre de repas de la semaine composée (plafonné par `nombreAdmis`, MASS
  compris). Réglage `emploiDuTemps` (non indexé, pas de migration). Les
  heures remplacent « Matin / Midi… » sur chaque repas de la semaine ; tuile
  « Mon emploi du temps » dans Nutrition, et un nombre de repas différent de
  la semaine = bandeau « Recomposer à N repas ». JAMAIS dans le résumé
  envoyé au coach. Pas fait : le « prochain repas » en tête de Nutrition.
  `engine/emploiDuTemps.test.ts`, `components/emploiDuTemps.test.tsx`.
  **« Ce menu tous les jours » + quantité touchable** (Guillaume, 30
  novembre, retours sur iPhone). Sous les repas du jour affiché, le bouton
  « Ce menu tous les jours de la semaine » (`copierJourSurSemaine`) pose
  ses repas, quantités réglées à la main COMPRISES, sur les six autres
  jours ; il se confirme (il écrase leurs changements) et laisse place à
  « ✓ Les 7 jours suivent ce menu. » (`semaineSuitLeJour`). Un jour de
  repos à une autre cible (§5) reçoit les mêmes PLATS, chaque repas remis
  à sa part de SA cible (`ajusterRepas`), et la confirmation le dit. Rien
  d'autre ne bouge (cible, date, coches). La quantité d'un aliment est un
  CADRE avec le crayon de la pesée (`data-quantite-reglable`, cadre
  `--accent` sur la ligne ouverte) : toute la ligne reste le bouton, les
  deux modes (« Mon plan » aussi). `engine/copierJour.test.ts`,
  `components/menuTousLesJours.test.tsx`.
  **Changer de programme — adaptation de la cible — FAIT** (« go
  adaptation cible », 30 novembre ; §5 de `regles-cibles-nutrition.md`,
  VALIDÉ). UNE cible par personne, jamais une par programme (Guillaume
  proposait « reprendre mes cibles de X » ou refaire le questionnaire :
  écartés, les ajustements du point des 2 semaines se perdraient). Moteur
  pur `engine/adaptationProgramme.ts` : regard MASS appliqué ou non, ou
  jours d'entraînement différents (perte et maintien seulement) → la
  répartition est refaite (`repartir` + `ciblesPourProfil`), la MOYENNE
  de la semaine en calories GARDÉE ; poids = moyenne 7 jours, sinon
  dernière pesée, sinon celui que supposent les protéines actuelles.
  Carte `components/AdaptationCible.tsx` dans Nutrition (avant le point
  des 2 semaines) : raison, SEULES les lignes qui changent, « Adapter ma
  cible » / « Garder ma cible » (`profilNutrition.contexteRefuse`, se tait
  pour CE contexte seulement). Rien sans profil (fiche de coach). Le
  contexte du programme vient d'UN endroit, `programmes/contexteNutrition.ts`,
  partagé avec la fin du questionnaire. Vu au navigateur : POWER → MASS
  CONGESTION en prise, 78 kg : protéines 140 → 155 g, glucides 395 → 380 g,
  2 850 kcal gardées. `engine/adaptationProgramme.test.ts`,
  `components/adaptationCible.test.tsx`.
  **Résumé du questionnaire — PÉRIMÉ depuis le 4 décembre : plus AUCUN
  envoi, dans aucun cas (voir « Premier lancement, lot 3 »).** Ce qui suit
  décrit l'état du 30 novembre (« go résumé »). Cible CALCULÉE par l'appli (`proposee`) : plus
  de WhatsApp ni d'e-mail (rien à déclencher, données de santé) ; « Mon
  résumé » replié, « Copier le résumé seulement ». Cible NON calculée
  (posée par Guillaume, incomplète, programme sans calcul) :
  `EnvoiDuResume`, exactement comme avant. Rien tant que le cas n'est pas
  connu (`onCas` de `CibleDuQuestionnaire`). Le TEXTE du résumé ne change
  pas. `screens/resumeEnvoi.test.tsx`.

  **Couleurs des macros « Relief »** (Guillaume, 27 novembre, planche de 3
  variantes, « go B, MASS suit aussi » : bleu, rose et jaune « paraissaient
  ternes »). POWER et MASS : glucides `#45a6ff`, protéines `#ff5e9c`,
  lipides `#f2c230`, léger dégradé + liseré (comme les boutons rouges),
  barre de 10 px. Tout passe par des JETONS (`--macro-*-relief`,
  `--macro-liseret`, `--macro-epaisseur`… sur `:root`) : aucune règle de
  thème dans les écrans. LADIES, ME, MYSELF & I et la plateforme restent À
  PLAT avec leur palette — leurs blocs remettent chaque jeton relief à zéro,
  et LADIES écrit désormais ses trois teintes (elle héritait de POWER ; le
  jaune vif tombe à 1,5:1 sur fond clair). Le jaune est proche de `--orange`
  : il ne sert qu'à un remplissage, et un DÉPASSEMENT (`.progressOver`) est
  maintenant hachuré. Variantes non retenues : A (à plat), C (pastilles).
  MASS n'affiche aujourd'hui aucune barre de macros : le réglage attend sa
  nutrition. `styles/macrosRelief.test.ts`.

  **Édito « Combien va coûter ta semaine de courses ? »** (Guillaume, 6
  décembre ; §5 de `regles-courses.md`, texte VALIDÉ le 6 décembre, « texte ok,
  déploie »). `data/editoCourses.ts` (`EDITO_PRIX`, mot pour mot,
  relu par `data/editoCourses.test.ts`). Dans Nutrition, mode semaine, sous
  les tuiles : `<details>` REPLIÉ (titre seul), trois étapes (choisir ses
  repas précisément, ouvrir « Ma liste de courses », « Copier la liste »,
  la coller dans l'assistant IA de son choix ou refaire le panier sur le
  site de son magasin), phrase de prudence, bouton « Ouvrir ma liste de
  courses ». **MAJK ne connaît aucun prix, n'en affiche aucun, ne nomme ni
  magasin, ni site, ni assistant** (le test le refuse). Nouveau bouton
  **« Copier la liste »** dans la liste de courses (presse-papiers direct,
  sous « Partager la liste ») : l'étape 2 nomme un bouton qui existe. Vu au
  navigateur sous POWER et MASS CONGESTION ; pas sous LADIES (même
  composant).

- `regles-nutrition-mass.md` — le REGARD MASS sur la nutrition (Guillaume,
  27 novembre : MASS construit du muscle, POWER vise la performance). **Pas
  un second système** : MASS reçoit le calcul commun, le fichier ne dit que
  ce qui diffère EN PRISE DE MASSE. Cinq points tranchés par lui.
  **Lot 1 — FAIT** (« texte validé, go MASS lot 1 ») : valeurs dans
  `data/reglesNutritionMass.ts` (relues dans le `.md`, exemple du §12
  rejoué : `reglesNutritionMass.test.tsx`). `Regard` = `'commun' | 'mass'`,
  passé à `calculerCibles` et `repartir` : protéines **2,0 g/kg** (1,8
  ailleurs) et alerte glucides sous **3 g/kg**, seulement si
  `regardApplique` (MASS ET prise) — une perte ou un maintien sous MASS =
  règles communes au gramme près. Le regard SUIT LA CIBLE : noté dans
  `profilNutrition.regard` à l'acceptation (absent = commun, un ancien
  profil garde sa forme), le point des 2 semaines refait la répartition
  avec. `FAMILLES_AVEC_CALCUL` compte MASS. Repas par défaut d'une semaine
  composée la 1re fois (`repasParDefaut`, plafonné par `nombreAdmis`) : 5
  sous FORCE et HYPERTROPHIE, **4 sous CONGESTION** (son 1er principe écrit
  « 4 prises par jour » ; DÉCIDÉ par Guillaume : « 4 repas, conseillé 5
  pour une meilleure répartition des macros mais 4 est possible »). D'où le
  CONSEIL des 5 repas (`conseilRepasMass`, `CONSEIL_REPAS_MASS`) : une
  phrase au-dessus de « + Ajouter un repas », sous MASS en prise de masse,
  tant que la semaine a moins de 5 repas et que la cible en tient 5 — un
  conseil, rien ne se recompose seul.
  Écran : `NutritionPrincipesScreen` enveloppe `NutritionScreen`
  (`sansPlanHistorique` : JAMAIS le plan de POWER sous MASS, même réglage
  allumé ; `avant`, `programmeId`). Vues : `nutrition-principes`
  (CONGESTION : ses six principes « gardés » EN TÊTE, ouverts sans cible,
  repliés avec) et `nutrition-calcul` (FORCE : le calcul seul) — jamais
  `nutrition`. Le raccourci d'Aujourd'hui lit la cible posée, jamais les
  menus (`nutritionMass`, `registre.ts`). Pas fait : le calcul du coach
  (`#/admin`) reste aux règles communes.
  **Lots 2 à 5 — FAITS** (« go MASS lot 2-3-4-5 », 27 novembre ;
  `components/massLots2a5.test.tsx` relit tableaux et textes du `.md`) :
  - **Lot 2, collations à boire** : quatre repas « À boire : … » dans la
    bibliothèque (31 repas), deux avec whey, deux sans, AUX COLLATIONS
    seulement, pour TOUS les programmes. La whey est du LAIT : écartée avec
    « Produits laitiers » (§4 des règles des repas ; le test de sécurité le
    vérifie) et rangée à l'épicerie dans les courses. Photos de Guillaume
    (27 novembre, PNG 1254 px ramenés en WebP 600 px par le navigateur,
    ~55 Ko). Filet gardé pour un futur repas sans photo : `photoAVenir` +
    `VignetteRepas` (vignette neutre) ; le test refuse un repas marqué ainsi
    qui a sa photo, et l'inverse.
    Mesuré : elles entrent peu d'elles-mêmes dans une semaine (0 à 3 repas
    sur 28 à 42) ; elles servent surtout par « Changer ce repas ».
  - **Lot 3, « Remplacer » à apport égal** (`engine/equivalence.ts`,
    `MACRO_CONSERVEE`) : même groupe → la quantité qui garde les protéines,
    les glucides ou les lipides (fruits et légumes : inchangée) ; arrondie,
    pièce entière ; une note sous la ligne dit d'où elle vient, oubliée dès
    qu'on règle à la main. Les DEUX modes (semaine et « Mon plan » : c'est
    la quantité de la personne, convertie — pas une quantité inventée).
    Rien à convertir : groupes différents, quantité non posée, aliment déjà
    dans le repas, macro absente.
  - **Lot 4, repères d'horaires** : deux phrases (`REPERES_HORAIRES_MASS`)
    en bas de la Nutrition MASS (`apres`), quel que soit l'objectif.
  - **Lot 5, carte « Créatine »** (`data/creatine.ts`, texte VALIDÉ, comparé
    au `.md` mot pour mot ; `CarteCreatine`) : POWER et MASS seulement
    (prop `creatine`), JAMAIS LADIES ni le plan historique (qui garde sa
    note « 5 g »). Repliée = titre seul : la dose ne s'affiche jamais sans
    la phrase de prudence. AUCUNE marque, aucun lien, aucun code promo (le
    test le refuse). « Compléments : aucun avis ici » retiré des principes
    de CONGESTION.
  L'ebook de départ n'est ni reproduit ni versé au dépôt (ses conditions
  l'interdisent) : seules des idées générales, avec nos valeurs.
  **Le même aliment plusieurs fois dans la journée est ACCEPTÉ** (Guillaume,
  27 novembre : trois repas aux œufs, skyr matin et après-midi, « ce n'est
  pas si dérangeant […] l'utilisateur choisira ») — écrit au §3 de
  `regles-repas-automatiques.md`. Ne pas ajouter de règle « une seule fois
  la même source de protéines ». SEULE exception : le tofu (un repas par
  jour, voir « Grille de la bibliothèque »).
- `regles-orientation-programmes.md` — les conditions de chaque programme
  (validé le 23 novembre, révisé le 4 décembre : lues par les sept questions
  du premier lancement, le bilan sportif long est retiré).
- `regles-bibliotheque-mouvements.md` — la **bibliothèque des mouvements**
  (VALIDÉ le 4 décembre, « go bibliothèque », maquettes du 4 décembre). Carte
  de l'Accueil (avant « Mon parcours ») → `#/bibliotheque`
  (`screens/BibliothequeScreen.tsx`, écran de la plateforme, onglet Accueil
  allumé). UNE fiche par PLANCHE de MAJK : 40 du programme POWER (muscles et
  erreurs de `musclesErreursPower12.ts`, pas recopiés), 46 remplaçants POWER
  (`BIBLIOTHEQUE_LIBRE_POWER`, muscles écrits par Claude, validés), 46 MASS
  (muscles recopiés des planches) = 132. JAMAIS LADIES, illustrations
  importées ni fiches déposées à la main. 12 groupes (`data/bibliothequeMouvements.ts`) ;
  un muscle mène à un groupe par le DÉBUT de son nom (table du §2), un nom
  inconnu ne mène à rien (on ne devine pas) ; lombaires et érecteurs du
  rachis = Dos ET Abdos & tronc (Guillaume). Principal d'abord, puis
  secondaire ; recherche sans accents sur nom et alias ; Tous / POWER /
  MASS. Fiche ouverte dans `body` (au-dessus du menu), croix dans une barre
  AU-DESSUS de la planche (posée dessus, elle cachait les muscles des
  planches MASS) ; « Au programme de » lu dans les séances (POWER S1-11 via
  `applyBlockRules`, exporté ; MASS FORCE et CONGESTION ; remplaçants =
  « Remplaçant possible : X »). Lecture seule, rien en base. Moteur pur
  `engine/bibliothequeMouvements.ts`. Toute nouvelle planche : sa ligne au
  .md (validée) AVANT le code — le test relit §2 à §5 case par case.
  `engine/bibliothequeMouvements.test.ts`, `screens/bibliotheque.test.tsx`.

- `regles-progres.md` — le **progrès** (VALIDÉ le 4 décembre, « progrès
  validé », P1 de l'audit) : records et bilan pour TOUS les univers, lecture
  seule sur les séries réelles, AUCUNE formule (pas de 1RM estimé, pas de
  score), un identifiant = un historique (rien ne fusionne), tout
  l'historique du téléphone (`toutesLesSeries`, cycles terminés et arrêtés
  compris). **Lot 1 — FAIT** (« go les deux », 4 décembre) : moteur pur
  `engine/progres.ts`. Record chargé / poids du corps (0 kg) = aucune série
  précédente ne fait autant de kilos ET autant de reps ou plus ; saut = plus
  loin ; sprint = plus court ; JAMAIS au premier passage (il faut une série
  d'une autre séance), jamais pour une série ratée, un porté, une tenue.
  Ligne « Record » sous la série validée (`RecordsSeanceContext`,
  `state/recordsSeance.ts` : un contexte, pas une propriété de plus ; la
  ligne prend toute la largeur de la grille) ; seul le meilleur de la séance
  par exercice la porte. **Bilan de fin de séance** (`BilanDeSeance`, dans
  `body`) entre « Séance terminée » et la Semaine : durée, séries validées /
  prévues, tonnage (séries chargées, deuxième partie comprise ; poids du
  corps exclu et dit), records, écart avec la séance PRÉCÉDENTE du même
  exercice (« +2,5 kg », « +1 rep », « = », « −5 kg ») — DANS LE MÊME
  PROGRAMME seulement depuis le 16 décembre (le Roman side bench de MASS
  CONGESTION se comparait à celui de POWER : même identifiant), « · au cycle
  précédent » quand la séance comparée est d'un autre cycle ; les records
  restent sur tout l'historique. Recul en encre
  discrète, jamais en rouge ; ni note, ni étoile, ni animation. Un bilan
  qui échoue ramène à la Semaine. POWER, MASS et importés (séances de
  `SessionScreen`) ; LADIES depuis le 5 décembre (ses séances vivent dans
  `femmesSeances`, voir plus bas). `engine/progres.test.ts`,
  `components/bilanDeSeance.test.tsx`.
  **Lot 2 — FAIT** (5 décembre, « on continue sur la suite de l'audit » ;
  §4 et §4 bis du .md) : **le Progrès commun**, quatre blocs dans l'ordre du
  .md (`components/ProgresCommun.tsx` ; `BlocsProgres` = le rendu, sur des
  données déjà lues). Moteur pur `engine/progresCommun.ts` : `regularite`
  (faites / prévues par semaine, JAMAIS de série de jours d'affilée, jamais
  plus de faites que de prévues), `tousLesRecords` (ceux du lot 1, séance par
  séance, exercice par exercice : rien ne fusionne), `historiqueExercice`
  (meilleure série de chaque séance ; kilos, ou répétitions si rien n'a jamais
  été lesté, cm, s), `tonnageParSemaine`. Données : `state/progresCommun.ts`
  (régularité et tonnage = cycle ACTIF ; records et historique = TOUT le
  téléphone ; tonnage jusqu'à la dernière semaine travaillée). Noms :
  `programmes/nomsExercices.ts` (nom figé d'un exercice tapé à la main >
  séances des programmes suivis > noms livrés ; un identifiant inconnu
  s'affiche TEL QUEL, jamais deviné). **Où** : POWER et MASS CONGESTION =
  onglet « Bilan », PREMIER et ouvert par défaut (« Remarques » s'appelle
  « Notes » pour tenir à cinq) ; MASS FORCE = sous ses quatre cartes ; ME,
  MYSELF & I = vue `progress-commun` (plus de « À venir ») ; **LADIES =
  onglet Progrès revenu** (`#/femmes/progres`, `screens/femmes/ProgresFemmes.tsx`,
  bandeau `femmesProgres`, sous-titre « Mes évolutions » choisi par Claude),
  ses séances traduites par `engine/femmes/progres.ts` (un tour validé = une
  série ; gainage et cardio exclus ; maison et salle = deux exercices).
  Lecture seule partout (un test refuse toute écriture). Pas fait : lot 3
  (volume par groupe musculaire).
  **LADIES : records et bilan — FAITS** (5 décembre, suite de l'audit ; §4 bis
  du .md). Ligne « Record » sous le TOUR validé (`recordsParTour`, clé
  `cleTour(exercice, rang)` : jamais une heure), bilan entre « Séance
  terminée » et Aujourd'hui (`bilanSeanceFemmes`, `BilanDeSeance` rendu par
  `EcransFemmes` ; `onTerminer` reçoit le résumé de la séance, la navigation
  n'a lieu qu'à « Continuer »). Le bilan compte TOUS les tours validés,
  gainage compris (le compteur de l'écran) ; tonnage, records et écarts : les
  exercices en répétitions seulement. Les séances LADIES des AUTRES cycles
  comptent (`seancesFemmesDesAutresCycles`, `DonneesFemmes.anciennes`). Une
  séance se range à son heure de début (`debut`), sinon à midi de sa date :
  deux séances du même jour sans heure n'annoncent AUCUN record (jamais un
  faux). `engine/femmes/recordsEtBilan.test.ts`.
  `engine/progresCommun.test.ts`, `engine/femmes/progres.test.ts`,
  `components/progresCommun.test.tsx`.

- `programme-mass-hypertrophie.md` — **BROUILLON de Claude (19 décembre),
  RIEN à coder avant validation.** Le programme manquant de MASS (`mass8`) :
  8 semaines, 4 séances (haut / bas deux fois : A Pecs-dos-triceps, B Jambes
  quadriceps, C Épaules-dos-biceps, D Jambes ischios-fessiers), 5e séance
  « Bras, épaules » PROPOSÉE à partir de la S5 sous trois conditions (8
  séances des S3-S4 faites, séances de S4 ≤ 75 min, récupération déclarée).
  Aucune semaine identique (§5) : réserve 3 → 1, séries +1 en S3/S4/S6,
  zone 10-12 → 8-10 en S5, techniques sur l'isolation en S4/S6/S7 (jamais
  d'échec sur un polyarticulaire), S8 allégée ; charge par la règle
  « plage » de MASS FORCE (augmente / garde / baisse, aucun kilo). Sources
  tierces (programme en captures, livre de prise de masse) : idées
  générales seulement, ni reproduites ni nommées. Sept choix (§11).

- `programme-perte-de-poids.md` — **BROUILLON v2 de Claude (4 décembre),
  RIEN à coder : seule la synthèse du §14.4 est validée.** **EN PAUSE
  depuis le 5 décembre** (Guillaume : « on reprendra ici quand j'aurai décidé
  d'écrire tous les programmes ») : ne pas le rouvrir de soi-même ; à la
  reprise, il relit le §5 (séances) puis tranche le §11. Guillaume (4 décembre) : « écris-le et on
  étoffera ensuite […] pas un programme généraliste » ; il enverra son
  programme de sèche (homme), Claude en fera la CRITIQUE, puis synthèse des
  deux. Contenu : adulte débutant ou intermédiaire, salle, 12 semaines, 3
  séances « corps entier » (A, B, C : 21 séries, puis 23 dès la semaine 5),
  cardio de fin de séance sans choc (continu puis fractionné), marche par
  paliers, double progression, semaine allégée sur signal, AUCUNE règle de
  nutrition nouvelle. Chaque règle dit « étude » (25 références, résumés
  relus) ou « choix de Claude ». Huit choix à trancher (§11), dont le nom et
  la famille. Limites écrites (§12) : assemblage jamais testé, quatre points
  cités de mémoire.
  **§14 (4 décembre) : critique d'un programme de sèche TIERS** fourni par
  Guillaume en captures (5 semaines, vendu par un préparateur) — JAMAIS
  reproduit ni versé au dépôt, ni nommé : idées générales seulement. Verdict
  de Claude : un affûtage avant échéance, pas une perte de poids durable
  (cardio jusqu'à 105 min/jour, séries de 7 à 35 reps, sudation, mégadoses).
  Synthèse VALIDÉE (« go synthèse ») et reportée dans le texte (v2) :
  charges lourdes gardées, marche PRESCRITE les trois jours sans séance (30,
  40 puis 45 min — donc six jours d'activité sur sept, 290 à 370 min par
  semaine), marche inclinée conseillée, liste de ce que le programme ne
  prescrit pas, rien repris de la nutrition, une « sèche » pour entraînés =
  un AUTRE programme, plus tard. Restent à valider avant tout code : les
  séances (§5) et les choix du §11.

- `regles-calendrier-souple.md` — **le calendrier souple** (VALIDÉ le 5
  décembre, « go calendrier », les six recommandations du §9 retenues ;
  audit, axe 6). **Lots 1 et 2 — FAITS.** Sous POWER, MASS et les importés,
  la date d'une séance = date de début + semaine × 7 + jour : après trois
  semaines d'absence l'appli ouvrait la semaine du calendrier, pas celle qui
  restait à faire. **Une PAUSE** = N semaines ENTIÈRES insérées avant une
  séance (`PauseCalendrier`, `glissement`, `engine/calendar.ts`) : elle et la
  suite glissent, ce qui précède garde sa date, un lundi reste un lundi.
  Rangées sur la ligne du cycle (`CycleRow.pauses`, non indexé, sans
  migration, dans l'export ; un cycle recommencé n'en a aucune). `dateFor`,
  `schedule`, `locateToday`, `currentWeek` prennent les pauses en DERNIER
  argument : TOUT écran qui lit le calendrier doit les passer (un test lit
  chaque appel) — sinon deux vérités pour la même séance. Moteur pur
  `engine/calendrierSouple.ts`, gestes en base `db/calendrierSouple.ts` (ils
  relisent la base avant d'écrire), textes `data/calendrierSouple.ts`, écran
  `components/CalendrierSouple.tsx`. **Séance de reprise** = celle qui suit
  la dernière séance COMMENCÉE (une série validée, ou terminée), les « non
  faites » passées ; carte « Tu reprends ? » en tête d'Aujourd'hui quand
  elle a 7 jours de retard — qui saute une séance de temps en temps ne la
  voit JAMAIS. « Reprendre où j'en étais » pose la pause (N = le plus petit
  nombre qui amène la reprise à aujourd'hui ou après) ; « Continuer au
  calendrier » marque les séances passées « non faites ». Rien ne glisse
  seul, une séance commencée ne change jamais de date. Dès 3 semaines de
  pause : « Après plus de N − 1 semaines sans séance… » (jamais l'arrondi
  vers le haut) + lien vers Parcours ; AUCUNE charge baissée seule (aucune
  étude ne donne une règle au kilo). « En retard cette semaine » sous la
  séance du jour (semaine du programme en cours ET six derniers jours ; rien
  d'enregistré, « Ouvrir » / « Non faite »). Semaine : ligne « Pause de N
  semaines » ; Réglages : seule la DERNIÈRE pause se retire, tant que sa
  reprise n'est pas commencée. LADIES non concernée (aucune date).
  `engine/__fixtures__/dates-programmes.txt` fige les dates des quatre
  programmes SANS pause (l'empreinte ne voit pas les dates) : écrit avec le
  calendrier d'avant, ne le régénérer (`DATES_MAJ=1`) que pour un changement
  voulu des jours. Pas fait : prévoir une pause à l'avance, changer
  durablement ses jours (il faut la règle d'écart de Guillaume), noter le
  jour réel d'une séance faite en retard. Vu au navigateur sous POWER, MASS
  CONGESTION et un importé ; MASS FORCE par les tests seulement.
  `engine/calendrierSouple.test.ts`, `engine/datesFigees.test.ts`,
  `db/calendrierSouple.test.ts`, `components/calendrierSouple.test.tsx`.

- **Le jour d'une date s'écrit sur DEUX chiffres : 01, 02, 03…** (Guillaume,
  5 décembre : « on écrit 01,02,03,etc »), dans TOUTE l'appli, jamais « 1er ».
  `humanDate` / `humanDateShort` (`engine/calendar.ts`) et les huit écrans
  qui passent par `toLocaleDateString` (`day: '2-digit'`, plus aucun
  `day: 'numeric'`). `engine/calendar.test.ts` le fige, fichier par fichier.

- `regles-gabarit-programme.md` — **créer son fichier ME, MYSELF & I sans
  aide** (VALIDÉ le 5 décembre, « go consigne », les cinq recommandations du
  §6 retenues ; audit : « inutilisable sans toi »). **FAIT.** Sur la page
  d'import, au-dessus du fichier : bloc « Tu as ton programme en PDF ou en
  photo ? » (`components/perso/GabaritProgramme.tsx`, ouvert tant qu'aucun
  programme n'est importé), trois étapes, « Copier la consigne », phrase de
  prudence, « Voir la consigne » (s'ouvre seule si le presse-papiers est
  refusé). La CONSIGNE (`CONSIGNE_PROGRAMME`, `data/gabaritProgramme.ts`,
  ≈ 5 000 caractères) est écrite champ par champ depuis
  `engine/perso/valider.ts` : la personne la donne, avec son document, à
  l'assistant IA de SON choix. **MAJK n'envoie rien et ne nomme AUCUN
  assistant** (ni marque ni lien ni appel réseau : le test le refuse).
  « Coller la réponse » (`CollerReponse`) : le bloc entre la première « { »
  et la dernière « } » (`extraireJson`, `engine/perso/reponseCollee.ts`),
  rien de réparé, puis le MÊME validateur que pour un fichier ; rien n'est
  enregistré à la lecture. Fichier refusé : « Copier les erreurs » (phrase
  d'en-tête + une ligne par erreur avec son chemin), à recoller à
  l'assistant. L'exemple du §4 n'est PAS dans la consigne copiée (risque de
  recopie). **Toute clé ajoutée au validateur doit entrer dans la consigne**
  (le test lit les listes d'`objetStrict`). Limite écrite : la consigne n'a
  été essayée qu'UNE fois (Guillaume, 5 décembre, son PDF « Training 1 » :
  « Suivi complet », 5 séances) ; le validateur attrape une forme fausse, pas
  un chiffre mal lu. `data/gabaritProgramme.test.ts`.
  **Révision après cet essai (5 décembre, deux retours de Guillaume).**
  (1) **Orthographe** : la consigne fait corriger l'orthographe, les accents
  et la ponctuation PARTOUT SAUF dans « texteOriginal » (la preuve, verbatim),
  sans jamais changer un mouvement, un chiffre ni le sens, et fait écrire la
  décision « Orthographe corrigée… » — l'ancien « verbatim, fautes
  comprises » ne vaut plus que pour `texteOriginal`. (2) **Fiches proches**
  (§7 du .md) : l'import ne proposait une fiche qu'à nom strictement
  identique et planche unique (« Squat » trouvait la fiche d'un autre
  programme, « Barre au front » rien). Désormais `choixDeFiches`
  (`engine/perso/illustrations.ts`) : l'EXACTE reste retenue d'office (règle
  du 25 novembre) ; les PROCHES sont PROPOSÉES, JAMAIS retenues d'office
  (`fichesProches` : au moins DEUX mots du mouvement en commun, un seul si le
  nom n'en a qu'un ; matériel, position et prise ne comptent pas —
  `MOTS_SANS_MOUVEMENT` — mais départagent le classement ; pluriel et accord
  simples ignorés ; huit au plus, une planche une fois). Deux planches au
  même nom : aucune d'office, les deux proposées. Écran `ChoixDesFiches`
  (remplace `FichesProposees`) : une ligne par mouvement, « Changer de
  fiche » / « Choisir une fiche », « Aucune fiche » en dernier ; l'import
  enregistre la fiche RETENUE. Mesuré sur Training 1 : 24 mouvements sur 30
  ont au moins une fiche à choisir (5 avant), 4 retenues d'office. Pas fait :
  chercher dans toute la bibliothèque, choisir une fiche de la bibliothèque
  APRÈS l'import (en séance). `engine/perso/fichesProches.test.ts`,
  `components/perso/importIllustre.test.tsx`.

- `regles-editeur-programme.md` — **BROUILLON de Claude (5 décembre), RIEN à
  coder avant validation** (suite de la consigne ; Guillaume vise la version
  aboutie de ME, MYSELF & I, par étapes). Le fait qui commande tout : chaque
  exercice importé est rangé sous la clé de VERSION (`perso-<uid>-<rev>`) —
  importer un fichier corrigé crée une version 2 et l'historique repart de
  zéro. Proposé : **lot A « Modifier mon programme »** = des corrections
  POSÉES SUR le document (rangées à côté, appliquées à la lecture, comme
  `applyCustom` pour une séance) : même version, mêmes identifiants, tout
  se défait, « Modifié par toi » + le texte du document dessous ; six gestes
  (chiffres, prescription d'une ligne « à lire », titre ou jour, retirer,
  ajouter, remplacer) ; PAS la structure des supersets et circuits. **Lot B
  « Créer un programme »** = l'éditeur fabrique le même document que la
  consigne et passe par le MÊME validateur ; mouvements de la bibliothèque
  ou nom tapé. Inchangé : aucune charge proposée, aucune progression
  calculée (la « progression choisie » est une décision à part). Sept choix
  à trancher (§7), TROIS MAQUETTES avant le code (§6).

- `regles-seance-allegee.md` — **la séance allégée, variante B « une carte
  ouverte »** (VALIDÉ le 5 décembre, « go B », après le comparatif d'écrans ;
  audit, axe 4). **FAIT** pour POWER, MASS et les importés (`SessionScreen`) ;
  LADIES plus tard (`SeanceFemmes` n'est pas touchée). La séance est une liste
  de BLOCS (un exercice, ou un superset qui compte pour UN) ; **un seul est
  ouvert : le premier où il reste une série à valider** (`blocEnCours`,
  moteur pur `engine/seanceAllegee.ts`). Les autres tiennent sur une ligne
  (`components/LigneBloc.tsx` : numéro ou coche, nom, prescription, « fait » /
  « 1 / 3 séries » / « à venir » / « à lire », record de la séance s'il y en
  a un) qui se rouvre au toucher ; une carte rouverte à la main porte
  « Replier », la carte en cours jamais. Faire un exercice dans le désordre
  ne déplace pas le bloc en cours. **Contraste S9-11** : la carte prévient
  l'écran que le saut reste à faire (`onAttenteExplosif` → `enAttente`) —
  sans ça elle se replierait à la dernière série lourde en emportant le
  bouton du saut. **Le saut à faire est ÉCRIT sur la série lourde**
  (`SetRow.explosifFait`, non indexé, sans migration, dans l'export ; 5
  décembre, « règle ce problème ») : `false` à la validation d'une série
  lourde NOUVELLE, `true` au bouton du saut (`marquerExplosifFait`) ; une
  correction de la série garde l'état (le champ n'est pas réécrit) ; absent
  (série d'avant) = rien n'attend. L'écran et la carte le LISENT
  (`explosifsEnAttente`, dernière série seulement) : quitter la séance entre
  la série lourde et le saut retrouve le bouton au retour (vu au navigateur,
  aller-retour et rechargement). `db/explosifEnAttente.test.ts`. **Un bloc fini : l'écran se CALE sur sa ligne**
  (`scrollIntoView` net, jamais animé, `scroll-margin-top` sous la barre
  d'avancement) : la page raccourcit à ce moment-là et Safari ne retient pas
  la position. **« Plus »** (`ExerciseCard`) range Remarque, Documenter et
  Remplacer ; « Consignes » reste dehors ; une remarque déjà écrite reste
  DITE (bouton « n remarques », semaines passées comprises) ; la ligne
  « Ensuite » n'existe plus. **Échauffement** replié (« Échauffement · 2 / 6
  cochés ») quand tout est coché, à la première série validée ou séance
  terminée — PAS au seul « Démarrer » (correction du brouillon : c'est là
  qu'on lit la liste) ; **readiness** replié seulement une fois VALIDÉ, ce
  qu'il change restant écrit dessous. Rien n'est enregistré (états d'écran).
  Mesuré, même séance et même moment (POWER S1 lundi, 402 × 874) : 6 924 px
  → 2 397 px (2,7 écrans), 105 → 28 boutons, 592 → 209 mots, « Valider la
  série 2 » de 3 166 à 1 133 px. À l'ouverture, avant tout geste : 2 760 px
  (échauffement et readiness ouverts, voulu). Pas touché : l'intérieur d'un
  superset (rouvert, il reste long). Vu au navigateur sous POWER (S1 et S9),
  MASS CONGESTION et un importé ; pas sur iPhone.
  `engine/seanceAllegee.test.ts`, `components/seanceAllegee.test.tsx`.

- `regles-mesures-usage.md` — **les mesures d'usage locales** (VALIDÉ le 6
  décembre, les cinq choix ; point 3 « 3 ok » : la ligne « Famille suivie »
  dit la FAMILLE, jamais le nom d'un programme importé). Audit, P1, condition des tests avec 8 à 10
  personnes. **FAIT.** Moteur pur `engine/mesuresUsage.ts` : il rend un
  OBJET (`MesuresUsage`), le texte n'en est qu'une lecture (`texteMesures`) —
  c'est ce qui garde la page d'admin voulue par Guillaume possible (§9 :
  envoi, consentement à part, RGPD, table Supabase à part ; RIEN de codé).
  Huit indicateurs : programmes démarrés / terminés / arrêtés, première
  séance faite (et délai du premier programme), séances démarrées /
  terminées / abandonnées (3 h sans série) / passées, terminées par semaine
  civile (4, jour de FIN), écart ouverture → « Démarrer » (médiane),
  nouveau programme ≤ 14 jours après un cycle terminé, écrans Progrès
  ouverts. TOUT le téléphone, LADIES comprise (`femmesSeances`, son début
  fait foi). Une absence = « pas encore de donnée », jamais 0. Lecture
  `db/mesuresUsage.ts` (lecture seule) : la FAMILLE du cycle actif, jamais le
  nom d'un programme importé. Deux compteurs en `localStorage`
  (`state/mesuresUsage.ts`, clé `majk.mesuresUsage`, JAMAIS en base ni dans
  l'export) : écarts en minutes bornés à 60, au dixième, 100 au plus, jamais
  une heure ; ouvertures de Progrès (un double montage < 1 s ne compte
  qu'une fois). Ouverture = lancement + retour au premier plan
  (`suivreOuvertures`, `main.tsx`) ; démarrage = « Démarrer » ou 1re série
  d'une séance non démarrée (`SessionScreen`) ; Progrès = vues `progress…`
  (`App.tsx`) et `#/femmes/progres`. Carte `components/MesuresUsageCarte.tsx`
  : Réglages → Sauvegarde (sous l'état du stockage) et Profil LADIES
  (« Statistiques ») ; repliée = une ligne ; ouverte = les lignes, puis le
  texte EXACT qui sera copié, puis « Copier mes statistiques ». Rien n'est
  envoyé (un test refuse réseau, cloud, partage). Vu au navigateur sous
  POWER et LADIES (texte copié = texte affiché). `engine/mesuresUsage.test.ts`,
  `state/mesuresUsage.test.ts`, `db/mesuresUsage.test.ts`,
  `components/mesuresUsageCarte.test.tsx`.

- `regles-bilan-s12.md` — **le bilan de fin de cycle POWER** (VALIDÉ le 6
  décembre, « go bilan s12 », les cinq choix du §7). **Lot 1 — FAIT** (§1 à
  §3). Chaque test du combine final lu contre la fourchette du §13
  (`CIBLES_S12`, `data/bilanS12.ts`, relue dans le .md ET dans le §13 du
  programme) : « Sous / Dans / Au-dessus de la cible », bornes comprises,
  JAMAIS une note ; l'écart est arrondi au dixième et c'est CE chiffre qui
  est jugé (le verdict ne contredit jamais le nombre affiché) ; tractions
  lestées en % du lest, Vertical Jump en cm ; tractions strictes 11-28 %
  (le .md ; la colonne « Cible » de l'écran Combine garde 11,1-27,8).
  Mesure absente = « non mesuré », aucun verdict. Sans cible : Hanging Leg
  Raise, sprint 20 m ; le sprint 10 m n'a JAMAIS de verdict (indicateur).
  Poids de corps hors bilan. Deux constats du §13 seulement
  (`constatForce`, `constatTransfert`, règles de calcul écrites au §2).
  Cinq qualités (§3), « à travailler » = au moins un test sous la cible,
  nommées dans l'ordre du tableau. **Corrigé au codage** : le brouillon
  rangeait le Farmer Carry (« Prise et porté »), qui n'est PAS un test du
  combine — retiré, un test le refuse. Moteur pur `engine/bilanS12.ts`,
  carte `components/BilanFinDeCycle.tsx` sur l'écran Combine SOUS « Mon
  avant · après » (POWER seulement), recul en encre discrète, aucun rouge
  (même le filet des constats) ; carte « Mon bilan de fin de cycle »
  d'Aujourd'hui en fin de cycle POWER quand une mesure S12 existe → `#/combine`.
  Rien n'est enregistré. **Lot 2 (§4-§5) : liste VALIDÉE le 8 décembre**
  (« liste ok ») — quatre transitions POWER aux noms PROVISOIRES : Renfo
  chaîne postérieure (Deadlift, tractions), Renfo poussée (Bench, Push
  Press), Renfo squat (Back Squat), Vitesse et explosivité (sauts, sprint ;
  proposée par Claude, le §13 l'appelle). Toutes avec un gros travail
  d'abdos, donc pas de transition « Tronc ». C'est le TEST sous la cible qui
  désigne la transition (deux au plus) ; constat « force sans sauts » →
  Vitesse en premier. **Rien à coder** tant que leurs SÉANCES ne sont pas
  écrites : aucune ligne « à venir » aux noms provisoires au catalogue. `engine/bilanS12.test.ts`,
  `components/bilanFinDeCycle.test.tsx`.

- `regles-faq-nutrition.md` — **BROUILLON de Claude (12 décembre), RIEN à
  coder avant validation.** FAQ **nutrition** (pas générale : Guillaume,
  12 décembre), dix questions validées (« questions ok »), réponses
  proposées mot pour mot. Dans Nutrition, sous l'édito des courses, bloc
  replié ; tous les programmes, créatine retirée de Q10 sous LADIES. Les
  chiffres sont LUS dans le code (`FOOD_LIBRARY`, `JOUR_DE_REPOS`,
  `REAJUSTEMENT`, `ALERTE_PROTEINES`…), jamais recopiés. Aucun prix réel,
  aucune marque, aucun magasin ni assistant (Q2 = une méthode de calcul).
  Q4 (protéines après la séance) sourcée : Schoenfeld 2013 et 2017, Casuso
  2025, ISSN 2017. Cinq choix à trancher (§5).

- `regles-chrono-tenue.md` — **le chrono de tenue** (VALIDÉ le 14 décembre,
  « go chrono tenue »). **FAIT** pour POWER, MASS et les importés (`SetEntry`,
  donc supersets compris) ; LADIES plus tard. Toute série en secondes
  (`MEASURE.tenue`) : « Lancer la tenue · N s [/ côté] », N = le curseur
  TENUE ; 3 s de mise en place, puis le décompte ; PAR CÔTÉ (`perSide` du
  travail de la série) : « 1er côté », 10 s « Change de côté », « 2e côté »
  (jamais gauche/droite). Fin = `beep` / `vibrate` du repos, mêmes réglages
  (`RestTimer.alertes`) ; écran gardé allumé, rendu seulement si aucun repos
  ne court. La série ne se valide JAMAIS seule. « Arrêter » pose dans le
  curseur le temps tenu du côté le plus faible PARMI les côtés commencés
  (mise en place : rien ; changement : le 1er côté complet). Moteur pur
  `engine/chronoTenue.ts` (lu sur le temps écoulé : une veille ne décale
  rien), composant `components/ChronoTenue.tsx`, styles AVANT le bloc
  « SÉANCE MASS » de `Session.module.css`. Rien en base. Bug trouvé au
  navigateur : une tenue finie rendait une phase `null` et faisait tomber
  la séance (testé). `engine/chronoTenue.test.ts`,
  `components/chronoTenue.test.tsx`.

- `regles-mass-cinq-seances.md` — **MASS CONGESTION à 4 ou 5 séances**
  (VALIDÉ le 18 décembre, « go lot A » ; 2e version : la 1re, « go 5
  séances », séance répétée à l'identique le mercredi / vendredi / dimanche,
  n'a JAMAIS été déployée). **Lot A — FAIT.** Cinq règles (§2), les quatre
  premières de Guillaume : deux jours au moins ENTRE les deux séances du même
  groupe ; la séance doublée COMPLÈTE le lundi, la 2e le jeudi ou le
  vendredi ; Épaules et Pecs jamais deux jours de suite (lecture validée : un
  jour de repos entre les deux suffit) ; la 2e séance SANS les exercices du
  2e groupe, abdos gardés ; jamais le même exercice deux jours de suite
  (Claude, gardée : la Barre au front, Épaules et Jambes complètes).
  **Semaine à 5 séances (§4)** : lundi, mardi, mercredi, repos, vendredi,
  samedi, repos — les AUTRES séances changent de jour (`SEMAINES_5`, tableau
  relu case par case). **2e séance (§3)** : `RETIRES_DE_LA_2E` (Épaules :
  barre au front + curl EZ ; Dos : rien ; Pecs : les deux curls ; Jambes :
  barre au front, dips, extension triceps), titre « Épaules · 2e de la
  semaine », ≈ 47 / 61 / 46 / 42 min. Moteur pur
  `programmes/mass4/cinqSeances.ts` : `reglesEnfreintes(semaine)` prouve que
  le tableau tient les règles (12 / 52 / 12 / 48 semaines possibles,
  recomptées par le test) et servira au lot B ; le « jeudi ou vendredi » de la
  règle 2 est déjà imposé par la règle 1 (dit dans le code). **Une séance
  déplacée garde ses réglages** (`exerciceDeplace`, `module.ts`) : le tempo
  de la Barre au front suit la SÉANCE (3 s Épaules, 2 s Jambes), et sa
  consigne nomme la séance au lieu du jour (`direLaSeance`, à 5 séances
  seulement ; à 4, le texte du document ne bouge pas). Mêmes identifiants
  d'exercice (records, bilan, Progrès : rien à faire). Rangé sur le cycle :
  `CycleRow.mass4.formules` = liste « à partir de la semaine N » (non indexé,
  sans migration, dans l'export ; un cycle recommencé repart à 4).
  **`moduleDuCycle(cycle)`** (`programmes/registre.ts`) rend le module à la
  forme du cycle (`moduleMass4`, variante en cache ; à 4 séances : `MASS4` À
  L'OBJET PRÈS) — TOUT lecteur du calendrier passe par lui, plus par
  `modulePourCycle(cycle.programmeId)` (un test lit tout `src` ; seules
  exceptions : le registre et les NOMS d'exercices du Progrès). Geste en base
  `db/mass4Repo.ts` (`choisirFormuleMass4` relit la base et calcule LUI la
  semaine d'effet : rien d'entamé → semaine 1 ; sinon la semaine qui suit le
  calendrier ET toute semaine entamée ; dernière semaine → rien n'est écrit).
  Écrans : démarrage « Deux réglages » (`OnboardingScreen`, carte « Mes
  séances », 4 par défaut, le choix s'enregistre à « C'est parti » AVANT la
  date) ; Réglages, carte « Séances par semaine »
  (`components/ReglageSeancesMass4.tsx`). `components/ChoixSeancesMass4.tsx`
  (n'écrit rien) : chaque groupe DIT ses deux jours et ce que la 2e n'a plus
  (`phraseDeLAccent`, lu dans le titre) ; le groupe choisi, la grille
  « Ma semaine » (lot B) montre la semaine, repos compris. Nutrition : 5 jours d'entraînement
  (`joursDuProgramme` prend le CYCLE). MASS FORCE hors du lot. Vu au
  navigateur (démarrage, Semaine, séances du lundi, vendredi et samedi sous
  l'accent Jambes, Réglages) ; pas sur iPhone. Limites écrites : biceps trois
  jours de suite sous Épaules et Pecs ; la bibliothèque des mouvements dit
  toujours les jours de la semaine à 4 séances ; une ligne de séance ouverte
  sans série sur un jour qui disparaît n'est pas retirée. `programmes/mass4/cinqSeances.test.ts`,
  `db/mass4Repo.test.ts`, `components/choixSeancesMass4.test.tsx`.
  **Lot B — FAIT** (« go lot B », 18 décembre ; §7 du .md, maquette « grille +
  résumé » validée ; règle 5 : la personne PLACE ses séances, à 4 et à 5).
  Écran `components/MaSemaineMass4.tsx` (dans `ChoixSeancesMass4`, donc au
  démarrage ET dans Réglages ; il n'écrit rien). **Placer ses séances est
  FACULTATIF** (Guillaume, 18 décembre : « d'abord l'emploi du temps
  classique, suggéré par l'appli ») : l'écran montre « Semaine proposée par
  l'appli. », le résumé, puis SA question « Souhaites-tu organiser ta semaine
  toi-même ? » ; la grille ne s'ouvre qu'au bouton « Organiser ma semaine »
  (`ouverteAuDepart`, faux par défaut ; une semaine déjà placée : « Semaine
  placée par toi. », repliée aussi, bouton « Modifier ma semaine » ;
  plus rien à changer : le résumé seul). Ne pas rouvrir la grille d'office.
  Ouverte : résumé Lun → Dim qui suit
  chaque toucher (ÉPA, DOS, PEC, JAM, « JAM 2e »), grille séances en LIGNES ×
  jours en COLONNES, bloc replié « Les règles de ta semaine » (les règles et
  leur pourquoi, mot pour mot du §7.4 ; à 4 séances : deux règles seulement).
  Moteur pur `programmes/mass4/maSemaine.ts`. **Un jour est FERMÉ** pour une
  séance quand AUCUNE semaine qui tient les règles ne l'y met (fixe par
  formule ; à 4 séances, aucune case fermée) ; le toucher écrit sa raison
  (six phrases du §7.2), il ne déplace rien. **Un toucher sur un jour ouvert**
  (`placer`) : la séance y va, et l'appli choisit la semaine dans cet ordre —
  les séances déjà placées à la main pendant CETTE visite restent (la plus
  ancienne cède d'abord), puis le moins de séances déplacées, puis le moins
  de jours, puis un choix fixe ; la semaine affichée tient TOUJOURS les
  règles, l'appli annonce ce qu'elle a bougé (« Pecs au samedi. Les Épaules
  passent au jeudi. »), « Annuler » défait le dernier toucher, « Revenir à la
  semaine proposée ». Mesuré : 336 / 12 / 52 / 12 / 48 semaines possibles
  (4 séances, Épaules, Dos, Pecs, Jambes), aucune impasse, toute semaine
  atteinte en 4 touchers au plus, un toucher déplace au plus 3 autres séances.
  **Rangé** : `FormuleMass4.places` (séance → jour, clé `deuxieme` pour la
  2e ; absent = la semaine proposée ; non indexé, sans migration, dans
  l'export) ; des jours égaux à la semaine proposée ou qui enfreignent une
  règle ne sont JAMAIS gardés (`placesRetenues`, relu à la restauration).
  `moduleMass4` lit la semaine de la formule (`semaineDeLaFormule`) ; une
  séance déplacée garde ses réglages, à 4 séances aussi (`exerciceDeplace`) ;
  sans jours placés à 4 séances : `MASS4` À L'OBJET PRÈS, comme avant.
  Changer de nombre ou de groupe repart de la semaine proposée. La carte du
  groupe choisi dit les jours PLACÉS (`phraseDeLAccent(accent, places)`).
  Réglages : « Enregistrer ma semaine », effet à la semaine suivante (règle du
  lot A). Vu au navigateur (démarrage 4 et 5 séances, annonce, jour fermé,
  règles, Semaine, Réglages) ; pas sur iPhone. Limites écrites : cases de
  38 × 48 px (la règle de l'appli est 48) ; aucune limite de jours
  d'affilée ; la bibliothèque des mouvements dit toujours les jours du
  document. `programmes/mass4/maSemaine.test.ts`,
  `components/maSemaineMass4.test.tsx`.

- **Ergonomie A, B, C, D** (Guillaume, 19 décembre, « go ergonomie ABCD »,
  après un audit mesuré et cinq visuels avant / après ; le E, grille aux
  cases plus larges, attend son essai au doigt sur iPhone : ne pas le coder
  avant). **A — « C'est parti » COLLÉ au-dessus du menu** (« Deux réglages »,
  tous les programmes ; `regles-premier-lancement.md` §6) : au bout de la
  page il tombait à 896 px sur un écran de 874. `.pied` (`Onboarding.module.css`)
  en `position: fixed`, mêmes repères que la barre de repos (`--rest-bottom`,
  `--vv-offset`) ; `.ecran` réserve sa hauteur ; ce qui manque pour partir
  (`manque`) se lit dans la barre AU-DESSUS du bouton, la phrase « Poids de
  corps et autres mesures… » ferme la page. **B — les quatre groupes en deux
  rangées de deux** (`ChoixSeancesMass4`, §5 de `regles-mass-cinq-seances.md`)
  : le bouton ne porte que son nom, la phrase du groupe CHOISI une fois
  dessous (`data-phrase-accent`, elle suit les jours placés) ; carte « Mes
  séances » 941 → 716 px. Coût accepté : on ne lit plus ce que retire un
  groupe avant de le toucher. **C — la carte « Séances par semaine » des
  Réglages est REPLIÉE** (`SeancesRepliees`, `ReglageSeancesMass4.tsx`) :
  « 5 séances · accent Jambes » (`formeCourte`), le résumé de la semaine
  (`ResumeDeLaSemaine`, sorti de `MaSemaineMass4`), « Modifier » ; un
  changement prévu se lit repliée, enregistrer la replie, dernière semaine =
  la phrase sans bouton ; 1 047 → 199 px (Réglages 4 984 → 4 135). Ne pas la
  rouvrir d'office. **D — la pastille du programme suivi dit « En cours »**
  (`pastillePour`, `CatalogueScreen.tsx`) : exactement quand le bouton dit
  « Reprendre » ; pleine, `--accent`, blanc 5,0:1. Vu au navigateur sous MASS
  CONGESTION et POWER (démarrage), pas sur iPhone ; la barre fixe pendant
  que le clavier iOS est ouvert n'est PAS vérifiée (Chromium ne le reproduit
  pas). `screens/OnboardingScreen.test.tsx`,
  `components/choixSeancesMass4.test.tsx`, `screens/pastilleCatalogue.test.ts`.

- **Accès direct à un programme** (Guillaume, 19 décembre : « ceux qui
  connaissent déjà n'ont pas 4-5 clics à faire » ; deux maquettes avant /
  après, « go »). La règle : **le bouton du programme est au premier niveau,
  l'explication reste un toucher derrière.** Moteur pur
  `engine/accesDirect.ts` (`actionPour` y vit désormais, toujours exporté de
  `CatalogueScreen`). **Accueil, carte retournée** (`FamilleRetournee`) : le
  bas porte un bouton par programme qu'on peut ouvrir (`boutonsDirects` :
  ceux qu'on SUIT d'abord — « Reprendre MASS CONGESTION » —, puis ceux à
  commencer, ordre du catalogue ; DEUX au plus, le premier plein, le second
  en contour), puis un lien vers le catalogue (`lienDuCatalogue` : « Tout le
  parcours POWER · 6 étapes », « Tout le détail de MASS · 3 programmes »,
  « Importer ou gérer mes programmes » ; nombre compté). Aucun bouton
  possible (famille à venir, rien d'importé, programme terminé) : « Voir les
  programmes », comme avant. **Jamais « Recommencer » depuis la carte** : un
  cycle neuf sur un programme déjà fait se confirme au catalogue. Le geste
  est celui du catalogue (`onProgramme={commencerProgramme}`, `App.tsx`) : la
  carte n'écrit rien en base. À côté du nom de chaque programme décrit : sa
  durée, et « En cours » s'il se reprend. Depuis l'Accueil : 4 touchers → 2.
  **Catalogue** : le bouton (« Commencer » / « Reprendre » /
  « Recommencer », `LIBELLE_LIGNE`) est SUR LA LIGNE, voisin du nom (jamais
  un bouton dans un bouton) ; le chevron (24 px, étroit exprès : il double le
  nom) déplie toujours le détail, qui n'a PLUS de bouton en bas ;
  « Recommencer » déplie la ligne sur sa confirmation. La pastille
  « Disponible » et le badge « ✓ Disponible » ne s'affichent plus (le bouton
  le dit) ; « En cours » passe sous le nom ; « À venir » et « Se débloque
  après… » ne changent pas. Un second appui pendant l'écriture n'ouvre pas
  deux cycles (carte et catalogue). Coûts acceptés : on peut démarrer sans
  avoir lu les prérequis ; un toucher par erreur crée un cycle (il se
  supprime dans Parcours). Vu au navigateur (402 × 874 et 375 × 667, POWER,
  MASS, LADIES, programme terminé) ; pas sur iPhone, ME, MYSELF & I avec un
  programme importé par les tests seulement. `screens/accesDirect.test.tsx`.
  **Boutons de ligne, même taille** (Guillaume, 19 décembre : « un peu gros
  […] même taille, même longueur pour chaque bouton ») : « Commencer »,
  « Reprendre » et « Recommencer » sont la MÊME pastille de 96 × 32 px
  (`.pastilleAction`, texte 12,8 px), dans une zone de toucher qui garde
  48 px de haut (`.actionLigne`, sans fond) — ne pas rétrécir la zone.

- `regles-fin-de-cycle.md` — **la fin d'un cycle** (Guillaume, 19 décembre :
  « J'ai terminé le programme power 1, rien ne me l'indique » ; maquette
  validée, « go fin de cycle lot 1 »). **Lot 1 — FAIT.** Avant, seule LADIES
  passait un cycle à « terminé » : sous POWER, MASS et les importés un cycle
  restait « en cours » pour toujours. **Deux clôtures, elles seules (§1)** :
  « Séance terminée » de la DERNIÈRE séance du programme (dernière semaine,
  dernier jour : `estLaDerniereSeance`, `cloreApresSeance` dans
  `SessionScreen`, AVANT la sauvegarde en ligne ; une clôture en panne ne
  retient personne) ; ou le bouton « Clore ce cycle et voir mon bilan »
  (`components/CloreCycle.tsx`, confirmé, n'écrit rien lui-même) quand le
  cycle est ARRIVÉ AU BOUT (`arriveAuBout`, pauses lues) — sur l'Accueil
  pour CHAQUE cycle en cours concerné (`cyclesAuBout`, affiché ou non), sur
  Aujourd'hui pour le programme affiché. Les deux exigent le seuil de 80 %
  (voir plus bas) ; date de fin = le jour de la clôture ; un cycle clos ne se rouvre
  pas ; un cycle arrêté n'est JAMAIS terminé ; LADIES se clôt seule
  (`seClot`, et sa règle au lot 2). `db/finDeCycle.ts` (`cloreCycle` relit la base dans une
  transaction), moteur pur `engine/finDeCycle.ts`, textes mot pour mot
  `data/finDeCycle.ts` (relus dans le §6 du .md). **Écran « Cycle terminé »**
  (`#/fin-de-cycle/<numéro du cycle>`, `screens/FinDeCycleScreen.tsx`, écran
  de la PLATEFORME au thème de la famille du cycle, lecture seule) : bravo +
  durée, trois chiffres (séances faites / prévues, records DU cycle jugés
  sur tout l'historique, tonnage — « — » sans série chargée, kilos sous une
  tonne), puis POWER seulement : avant · après LU dans le bilan S12
  (`LigneBilanS12.depart` / `arrivee` ; barre à 80 %, `PART_DE_LA_BARRE` ;
  recul hachuré, JAMAIS de rouge ; tests non mesurés NOMMÉS ; sans mesure
  S12 : une phrase, ni axe ni partage) et l'axe d'amélioration (les qualités
  « À travailler » du bilan, leur test, leur cible, puis ses constats) ;
  « Et maintenant » : prochain programme (catalogue de la famille), partager
  (Combine), « Mes exercices », tout mon progrès. MASS et importés : bravo,
  chiffres, suite (aucune cible n'existe pour eux). **Un bouton qui ouvre un
  écran DU programme refait de ce cycle le programme affiché**
  (`ouvrirDansCycle`, `App.tsx` : module posé AVANT de changer d'adresse) —
  dit à l'écran avant le toucher quand ce n'est pas le programme affiché. On
  le retrouve : Accueil (carte « Terminé », « Voir mon bilan », « Et
  maintenant ? »), Aujourd'hui (carte « Cycle terminé »), Parcours (« Voir
  mon bilan » sous un cycle terminé). Vu au navigateur (402 × 874 et
  375 × 667) sous POWER (avec et sans S12) et MASS CONGESTION ; un importé
  par les tests seulement ; pas sur iPhone.
  **Seuil de 80 % — FAIT** (Guillaume, 19 décembre, « go seuil 80 » ; §1.1 à
  §1.3 du .md). Un cycle ne passe à « terminé » que si DEUX conditions
  tiennent : au moins 80 % des séances « faites » (arrondi VERS LE HAUT :
  POWER 52 / 65, MASS CONGESTION 13 / 16, 16 / 20 à cinq séances ; « non
  faite » ne compte pas — `PART_MINIMALE_DES_SEANCES`, `minimumDeSeances`) et,
  sous POWER seul (`PROGRAMMES_A_COMBINE_FINAL`), les CINQ 1RM de la semaine
  12 mesurés (`UN_RM_S12` ; sauts, sprints, tractions strictes et abdos ne
  bloquent pas). `conditionsDeFin` (moteur pur) ; **c'est `cloreCycle` qui
  refuse en base** (séances et combine final relus dans la transaction) :
  aucun écran ne peut passer outre, et la dernière séance d'un cycle
  incomplet ne clôt rien. « Arrivé au bout » = date de la dernière séance
  passée OU dernière séance faite ; `cyclesAuBout` rend chaque cycle avec
  SES conditions. La carte `CloreCycle` a deux états (`data-clore-cycle`) :
  `pret` = « Clore ce cycle… » comme avant ; `manque` = ce qui manque EN
  CHIFFRES (« 41 séances faites sur 65 : il en faut 52. », les 1RM absents
  nommés), « Tes séances restent ouvertes… », « Ouvrir ce programme »
  (Accueil seulement : `ouvrirDansCycle`) et **« Arrêter ce cycle »**,
  confirmé (`arreterCycle` : statut `arrete`, date du jour, rien d'effacé,
  programme affiché INCHANGÉ ; jamais `termine`, donc ni « Bravo » ni étape
  suivante ouverte). Un cycle arrêté resté affiché : pastille « Arrêté » +
  « Et maintenant ? » sur l'Accueil, carte « Cycle arrêté » sur Aujourd'hui.
  **Le titre d'Aujourd'hui, calendrier fini, suit l'état du cycle** :
  « 12 semaines bouclées · Programme terminé » seulement pour un cycle
  terminé ou prêt à l'être ; « Calendrier terminé » s'il manque quelque
  chose ; « Cycle arrêté » (avant : « Programme terminé » dans tous les cas).
  Refaire un cycle reste illimité (catalogue, « Recommencer »). Pas
  rétroactif (un cycle déjà clos le reste) ; LADIES : voir le lot 2.
  Limites écrites : une séance « faite » compte quel que soit son contenu ;
  sous MASS le titre et la carte disent tous deux « Cycle arrêté ». Vu au
  navigateur (402 × 874 et 375 × 667, POWER et MASS CONGESTION), pas sur
  iPhone. **Lot 2 — FAIT** (Guillaume, 19 décembre : « on reste sur ton
  premier choix, pas les barres comme Power. Déploie » ; §8 du .md, les
  quatre choix du §8.7 retenus). **« Ta progression »** (MASS, importés,
  LADIES ; JAMAIS POWER, qui a son avant · après) entre « Ton cycle en
  chiffres » et « Et maintenant » : la meilleure série de la PREMIÈRE séance
  d'un exercice contre la meilleure de sa DERNIÈRE, séries du cycle
  seulement, il faut une série comparable dans DEUX séances (jamais une
  tenue, un porté, une série ratée) ; écart écrit comme au bilan de séance
  (`ecartEntre`, `meilleure`, exportés de `engine/progres.ts` : UNE
  écriture) ; chaque ligne montre les DEUX séries et leurs semaines
  (« 60 kg × 10 → 65 kg × 6 », « sem. 1 → sem. 4 »). Le compte (« 29
  exercices comparés : 19 en hausse, 8 stables, 2 en baisse. », un groupe à
  zéro n'est pas écrit) ; visibles = l'exercice qui OUVRE chaque séance du
  programme (`programmes/ordreExercices.ts`, six au plus,
  `LIGNES_VISIBLES` ; aucune ouverture comparée : les premières lignes du
  programme) ; le reste dans un `<details>` REPLIÉ (« Voir les N autres
  exercices » / « Replier »), ordre du programme, exercices hors programme
  en dernier ; tout stable = une phrase ; rien à comparer = une phrase.
  Hausse en vert, baisse en encre discrète, **ni barre, ni note, ni
  classement : la version à barres a été montrée et REFUSÉE, ne pas y
  revenir** (un test refuse toute barre dans le bloc). Moteur pur
  `engine/progressionCycle.ts`, textes `TEXTES_PROGRESSION`
  (`data/finDeCycle.ts`, relus au §8.5). **LADIES** : même écran
  (`vueLadies`, lu dans `femmesSeances` : `engine/femmes/finDeCycle.ts` —
  un tour = une série, maison et salle = deux exercices, gainage hors du
  compte ; ouvertures = le premier exercice de chaque phase), son repère à
  elle, « Voir tout mon progrès » ouvre SON onglet (`progres-ladies` →
  `#/femmes/progres`). **LADIES aux 80 % (§8.4)** : 24 séances « faites »
  sur 30 (`conditionsLadies`), « non faite » ne compte pas ; la clôture
  reste AUTOMATIQUE (`clotSiFini` appelle `cloreCycle`, qui juge en base :
  24 faites ET plus aucune séance en attente ; un cycle arrêté ne redevient
  jamais terminé) — avant, trente « non faites » donnaient un cycle
  « terminé ». Plus rien n'attend sous 24 : le cycle reste en cours, carte
  `CloreCycle` (`ladies` : « Tes séances « non faites » restent ouvertes :
  tu peux encore les faire depuis Semaine. ») sur Aujourd'hui LADIES et
  l'Accueil, avec « Arrêter ce cycle » (`arreterCycle` accepte désormais
  tout cycle en cours). `aUnBilanDeFin` = tout cycle terminé, LADIES
  comprise ; `seClot` ne dit plus que « se clôt par un geste ».
  Aujourd'hui LADIES lit le STATUT du cycle (`DonneesFemmes.fin`) : « Cycle
  terminé » + « Voir mon bilan », la carte de ce qui manque, ou « Cycle
  arrêté » ; la carte « Programme terminé — Les 30 séances sont faites. La
  transition 1 et le cycle 2 s'ouvrent au catalogue. » est RETIRÉE (un test
  la refuse). Après la dernière séance : bilan de séance, « Continuer »,
  puis « Cycle terminé ». `cyclesAuBout` rend la durée de chaque programme
  (`semaines` : 8 pour LADIES, pas celle d'un module). Dans Femmes.module.css,
  `.finCycle` rend aux boutons de la carte leurs 48 px (la page LADIES lève
  ce plancher). Pas rétroactif. Vu au navigateur (402 × 874 et 375 × 667) :
  MASS CONGESTION (30 exercices comparés, 4 visibles, 26 repliés), LADIES
  terminé à 26 / 30, LADIES à 20 / 30 (carte, arrêt confirmé) ; un programme
  importé et MASS FORCE par les tests seulement ; pas sur iPhone. Limites
  écrites (§8.6) : deux jours, pas une tendance ; « +5 kg » avec moins de
  répétitions compte en hausse ; LADIES à la maison donne surtout « = » ; à
  23 séances on ne voit jamais « Bravo » sans en refaire une.
  `engine/progressionCycle.test.ts`, `engine/femmes/finDeCycle.test.ts`,
  `screens/femmes/finDeCycleFemmes.test.tsx`, `data/finDeCycle.test.ts`, `engine/finDeCycle.test.ts`,
  `db/finDeCycle.test.ts`, `screens/finDeCycle.test.tsx`.

Des tests **relisent ces `.md`** et comparent case par case (`mainLiftTable.test.ts`,
`program.test.ts`). Si le code et le `.md` divergent, le déploiement échoue.
Quand tu changes une prescription, change les deux.

---

## Architecture

| Dossier | Rôle | Interdit |
|---|---|---|
| `src/data/` | Transcription du `.md` : exercices, séances, règles de bloc | Aucune logique |
| `src/engine/` | Fonctions **pures** : séance du jour, progression, feu tricolore | Aucun React |
| `src/db/` | Dexie/IndexedDB — ce qui a été réellement fait | — |
| `src/screens/`, `src/components/` | Affichage (CSS Modules) | — |

Routage par hash : `#/session/{semaine}/{jour}`, `#/settings`, `#/nutrition`,
`#/combine`. Les jours sont indexés 0 = lundi, 2 = mercredi, 4 = vendredi,
5 = samedi, 6 = dimanche.

---

## Commandes

```bash
npm install          # conteneur neuf : vitest n'existe pas sans ça
npm test             # suite complète
npm run typecheck
npm run build
npm run empreinte    # régénère l'empreinte (voir plus bas)
```

Formatage : `npx prettier --write <fichiers touchés>`. **Jamais sur tout le
dépôt.**

---

## L'empreinte, et son angle mort

`src/engine/__fixtures__/empreinte.txt` fige les douze semaines, séance par
séance, exercice par exercice. Toute modification du programme la fait tomber.

Après l'avoir régénérée, **lis le diff et vérifie qu'il ne contient que ce que
tu voulais changer.** C'est le meilleur garde-fou du dépôt.

**Ce qu'elle ne voit pas :** elle compare les séries, le travail, la charge, le
repos et le RPE — **pas les notes de prescription**. Une progression qui passe
par la consigne lui est invisible : on peut vider les consignes et l'empreinte
reste verte (vérifié). Si tu touches à des consignes, écris un test dédié
(modèle : `src/engine/progressionTronc.test.ts`).

---

## Discipline de vérification

Trois obligations avant d'annoncer qu'une chose marche :

1. **Prouve un garde-fou en le cassant.** Casse délibérément la décision que tu
   viens de prendre, vérifie que le test tombe, restaure. Un test qu'on n'a pas
   vu échouer ne protège rien.
2. **Regarde l'app.** Playwright est préinstallé :
   `/opt/node22/lib/node_modules/playwright/index.mjs`, binaire
   `/opt/pw-browsers/chromium`, option `--no-sandbox`. Viewport 402 × 874,
   `deviceScaleFactor: 2`. L'écran Réglages exige un cycle actif : semer avec
   `demarrerCycle` depuis `src/db/repo.ts`.
3. **Dis les chiffres.** Durée de séance, nombre de tests, taille du diff. Pas
   « ça marche ».

---

## À RAPPELER À CHAQUE AUDIT — tant que ce n'est pas fait

Guillaume l'exige (30 novembre : « action à me rappeler obligatoirement lors
du prochain audit et même les suivants ») : à CHAQUE audit, dire en tête si
c'est fait ou non. Ne retirer une ligne que quand il confirme que c'est fait.

- [ ] **Passer à GitHub Pro, PUIS mettre le dépôt en privé.** Le dépôt est
  PUBLIC : son profil (§1 : taille, poids, âge), ses 1RM, son plan
  alimentaire et son prénom sont lisibles par tous. Dans CET ORDRE : en
  privé sur un compte gratuit, GitHub Pages retire le site — plus personne
  ne peut installer ni mettre à jour l'appli. Ne PAS changer d'hébergeur :
  l'adresse changerait et chaque utilisateur perdrait ses données locales.
- [ ] **Acheter `majk.fr` (OVHcloud, 1 an, AUCUNE option), puis brancher
  Resend + SMTP dans Supabase** (Guillaume, 4 décembre : « garde-le en tête
  comme le passage à GitHub Pro »). P0 de l'audit : c'est ce qui permet la
  sauvegarde HORS du téléphone. Depuis décembre 2026, Supabase n'autorise la
  modification des e-mails qu'avec un SMTP personnalisé, et le modèle par
  défaut envoie un LIEN que la PWA ne peut pas recevoir ; une adresse
  hotmail/gmail comme expéditeur est rejetée par Outlook. Le domaine sert
  AUX E-MAILS SEULEMENT : l'appli reste sur GitHub Pages. Déjà fait :
  projet Supabase « Majk » créé (URL `https://aolkqeqynjyukcwxhymh.supabase.co`,
  publique par conception), script `supabase/setup.sql` lancé (résultat à
  confirmer par Guillaume). Reste : domaine → Resend → « Set up SMTP » →
  modèles « code » → les deux valeurs publiques dans `cloud/config.ts`.
- [ ] **Vérifier « MAJK » sur data.inpi.fr AVANT d'investir dans la marque**
  (logo, communication, vente). `majk.com` appartient déjà à quelqu'un.

## Travailler avec Guillaume

- **Ne déploie jamais sans son « déploie » explicite.** Commit et push sur la
  branche, puis attends. Cette règle n'a pas d'exception.
- **Une seule recommandation, tranchée.** Pas de liste d'options sans
  conclusion. Son avis se corrige, pas son temps.
- **Sois honnête, surtout quand ça contrarie la demande.** Les meilleures
  décisions de ce dépôt sont nées d'un « voilà pourquoi c'est une mauvaise
  idée » chiffré. Donne le coût réel (minutes de séance, tests cassés) avant
  de coder.
- **Termine par UNE action concrète.**
- Niveau d'effort : jamais en dessous de `medium` pour la base de données ou un
  calcul sportif.

### Déploiement

Commit → push → `create_pull_request` → attendre `validate-pr.yml` →
`merge_pull_request` en **squash** avec le SHA complet (40 caractères) →
vérifier `deploy.yml`.

**Piège connu :** le merge en squash réécrit l'historique côté `main`. La PR
suivante sur la même branche arrive en conflit (`mergeable_state: dirty`). Le
force-push est bloqué par le classifieur — **fusionne `origin/main` dans la
branche** plutôt que de la réécrire, puis vérifie que
`git diff --stat origin/main..HEAD` ne contient que le travail nouveau.

---

## Le catalogue, et la famille FEMMES

`src/data/catalogue.ts` décrit les familles et leur **état réel**.

Un programme n'est `disponible` que s'il est **réellement jouable de bout en
bout**. Tout le reste est `a-venir`, et un programme `a-venir` ne se démarre
pas : le bouton n'existe pas, il n'est pas seulement grisé.

| Famille | État |
|---|---|
| POWER | Disponible — c'est le programme de ce dépôt |
| MASS | Trois programmes indépendants, ordre conseillé SANS verrou : HYPERTROPHIE (`mass8`, à venir) → FORCE (`mass-force`, **disponible, 4 semaines** : S2-S4 reprennent la S1, seule la charge progresse — ouvert à la demande de Guillaume) → CONGESTION (`mass4`, disponible) |
| LADIES (ex-FEMMES) | Parcours de 8 étapes. Le cycle 1 (FEMMES 8, affiché LADIES CYCLE 1) est **disponible** ; les 7 autres `a-venir` |
| PERSO | Programme apporté par quelqu'un d'autre |

**POWER CYCLE 2 (`power-cycle2`, à venir) — décisions déjà prises**, à
appliquer quand Guillaume l'écrira, RIEN à coder avant : le **Pendlay row
remplace l'Explosive Cable Row** (Guillaume, 27 novembre, « décision
prise »). Le POWER CYCLE 1 (`power12`) garde l'Explosive Cable Row.

**Renommée LADIES** (Guillaume, 23 novembre, « go ladies ») : seuls les
NOMS affichés changent (famille « LADIES », étapes « LADIES CYCLE n » /
« LADIES TRANSITION n », aussi dans `regles-orientation-programmes.md`).
L'identifiant `femmes`, `femmes8`, les routes `#/femmes/*`, le thème
`[data-theme='femmes']`, les tables et le code gardent « femmes », comme
MASS 4 devenu MASS CONGESTION. Le badge retire le préfixe LADIES
(`engine/acces.ts`). `acces.test.ts` fige le nom.

**La place de FEMMES est déjà faite** : l'identifiant existe, l'entrée du
catalogue existe, le bloc de thème `[data-theme='femmes']` existe dans
`src/styles/tokens.css`. Ce qui manque, c'est le contenu sportif et l'identité
visuelle.

**N'invente ni l'un ni l'autre.** Pas d'objectifs, pas d'exercices, pas de
durées. Ces règles viennent de Guillaume ; le code les cite comme « §4 » (ne
rien inventer) et « §15 » (identité visuelle à définir plus tard).

**L'identité visuelle est « Rosée Sculptée »** (planche de Guillaume, 23
novembre, « refonte complète ») — elle REMPLACE l'ancienne identité
synthwave (nuit violette, néon magenta, `#d1006e`) : n'y revenir sous aucune
forme. Thème CLAIR, rose poudré : fond `#fdf7f5`, cartes `#fff1f4`, rose
`#c05a7a` (décors, grands boutons), Oswald (titres, italique synthétique) et
Inter (texte), embarquées en local (`assets/fonts/`, OFL). Trois valeurs de
la planche sont ASSOMBRIES pour le petit texte, et c'est voulu : bouton plein
`#b14f6e` (blanc 4,98), rose écrit `#a8435f`, vert « faite » `#2e6b47` sur
`#d5ecdd`. Seul thème clair : il redéfinit les couleurs d'état de POWER
(orange, rouge, bleu, faites pour un fond sombre) et passe
`color-scheme: light`. **Bandeaux photo** (Guillaume, 23 novembre, générés
SANS texte) : `Bandeau photo=…` — Aujourd'hui `femmesAujourdhui` (squat),
Semaine `femmesSemaine` (kettlebell), Nutrition `femmesNutrition`, Profil
`femmesReglages` (téléphone) ; `femmesMesures` (carnet) attend l'écran
Mesures. **Titres = planche des six bandeaux** (« AUJOURD'HUI / Ma séance
du jour », « SEMAINE / Mon programme · semaine par semaine », « NUTRITION /
Mon suivi nutritionnel », « RÉGLAGES / Mon compte, mes préférences · et mon
programme ») ; le numéro de semaine et la phase passent dans la carte de
Semaine. **Le bandeau REMONTE jusqu'en haut** : `.app` réserve déjà
l'encoche, `.hero` l'annule (marge négative) — sinon un vide doublait
l'encoche (vu sur iPhone). La photo nette commence sous l'heure (têtes en
haut des fichiers), CALÉE EN HAUT (`focus` en `… 0%`) avec un fondu de
10 px au plus — recadrée par le haut et fondue sur 26 px, elle effaçait les
têtes (iPhone de Guillaume) ; **une image REMPLACÉE change de nom de
fichier** : les images sont en `CacheFirst` 180 jours (`vite.config.ts`),
l'ancienne restait sur l'iPhone (bol Nutrition = `55_femmes_nutrition_bol_*`) ; son double flouté passe dessous ; la bande `--barre-etat`
est transparente en haut d'un écran à photo et revient au défilement
(`data-bandeau-photo` / `data-defile`, posés par `Bandeau`). Sur iOS 26
l'heure est NOIRE sur un voile clair posé par le système (captures de
Guillaume) : ne pas compter sur `black-translucent`. Jamais hors des
écrans FEMMES. Progrès FEMMES : depuis le 5 décembre (Progrès commun, lot 2) ;
le menu dit « Mesures », pas « Combiné ».
**Nutrition FEMMES** (`#/femmes/nutrition`, `NutritionFemmes.tsx`) : l'écran
« Mon plan » de l'appli sous le bandeau et le menu FEMMES, JAMAIS le plan
historique (`sansPlanHistorique`). Palier du jour : « entraînement » si une
séance FEMMES a été TERMINÉE ce jour-là, sinon « repos » ; le choix à
l'écran l'emporte. Cibles et fiche dans le Profil (`CartesNutrition`,
partagé avec les Réglages, `avecPlanHistorique={false}`). Sous FEMMES,
`#/nutrition` (retour du questionnaire) mène à `#/femmes/nutrition`. La
page Nutrition n'a PAS la classe `.page` (elle lève le plancher de 48 px
des boutons). `nutritionFemmes.test.tsx`.
Le contenu de la planche (Bloc Congestion, 71-79 %…) est celui de POWER :
seul le STYLE est repris, le contenu FEMMES ne bouge pas.
`styles/themeFemmes.test.ts` mesure les contrastes et refuse le synthwave.
**Écran Semaine — lot 1/6 FAIT** (référence iPhone + planche, « go
semaine ») : bandeau « PHASE n · NOM » + deux lignes (séances · durée,
tours × exercices · repos), cases de semaine défilantes (numéro, nom de la
phase, trait rose-or / mauve / rose par phase, choisie = contour 2 px),
carte de phase (filet rose, haltère, objectif), lignes « Séance n » avec
« ≈ durée » et la date SEULEMENT une fois faite ou passée (pas de date
prévue : la séance du jour est la première non faite). États réels : Faite
(vert), Non faite (gris), Prévue (rose plein), À faire (contour). Les
textes de la référence (Bloc Congestion, Jambes & Fessiers, DIM…) sont des
exemples POWER, jamais repris : `screens/femmes/semaineFemmes.test.tsx`.
Écart voulu : le bandeau passe SOUS l'heure de l'iPhone (barre d'état
`black-translucent`, heure blanche, réglage commun lu au lancement).
**Barre d'état FEMMES** : une bande fixe `--barre-etat` #8f4561 (blanc
6,58:1) tient la zone de l'heure sur TOUS les écrans FEMMES
(`html[data-theme='femmes'] body::before`, `global.css`) — sans elle,
l'heure disparaissait sur la Séance et dès qu'un écran défilait. Hauteur
nulle sans encoche. `themeFemmes.test.ts`.
**Alignement des autres écrans sur Semaine — FAIT** (« go alignement
FEMMES », sans maquette par écran) : titres de carte 22 px, texte 14,5 px ;
Aujourd'hui reprend la carte de phase de Semaine (haltère, filet rose) ;
Profil : niveau choisi = filet + pastille « CHOISI » (jamais la couleur
seule) ; séance : le circuit perd son double contour épais (filet rose à
gauche, sous `:global([data-theme='femmes'])` dans `Session.module.css`,
POWER et MASS inchangés). Les cinq autres écrans : lots 2 à 6.

### Décision prise : le programme FEMMES sera GÉNÉRIQUE

Pas calibré sur une personne. Plusieurs pratiquantes doivent pouvoir le suivre.

**Ce qui est déjà générique, et qu'il ne faut surtout pas réécrire :**

- Les charges des lifts principaux sont des **pourcentages du 1RM**
  (`pct(82, 'back-squat', 95)` dans `mainLiftTable.ts`). Le troisième argument,
  `kgOrigine`, n'est qu'une référence historique affichée : c'est le `%` qui
  calcule la charge, à partir du 1RM saisi par la pratiquante.
- Le **combine initial** (semaine 0) mesure ces 1RM : squat, bench, deadlift,
  tractions. Le moteur en dérive tout le tableau.

Autrement dit : une femme qui démarre à 40 kg de squat reçoit déjà les bonnes
charges, sans qu'une ligne de code change.

**Ce qui était personnel à Guillaume et EST SORTI :** le §14 (adducteur
gauche). Plus de champ `painWatch`, plus d'écran de suivi de douleur, plus
aucune consigne qui nomme sa blessure. Décision de Guillaume : « disparaît »,
pas de mécanisme de blessure déclarée. La table `painLog` reste en base et
dans l'export : on ne supprime pas des données saisies. Les décisions de
programme qu'elle avait motivées (Zercher March déprogrammé, Copenhagen au
vendredi en levier court) sont **gardées telles quelles**. Des tests
(`coreCycle.test.ts`, `program.test.ts`) empêchent tout retour.

**Ce qui reste strictement personnel à Guillaume, et doit sortir :**

1. ~~Les rampes d'échauffement du combine~~ — FAIT le 30 novembre : en %
   du max estimé (voir « Paliers des tests 1RM »).
2. ~~Le plan alimentaire~~ — RETIRÉ de l'appli le 30 novembre (« adapte à
   l'utilisateur ») : `planHistoriqueAffiche()` renvoie toujours `false`,
   plus d'interrupteur « Afficher mon plan » dans les Réglages ; chacun passe
   par le questionnaire → cible → semaine de repas. Le drapeau
   `legacyNutritionPlan` reste en base (données saisies, vieilles
   sauvegardes). Le code de l'écran historique est MORT, à supprimer dans un
   lot dédié (`data/nutrition.ts`, branche `legacyPlan` de
   `NutritionScreen`). **Pesée** : plus de fourchette de prise de l'auteur
   (« viser 80-81 kg… 84 ») ; la moyenne de 7 jours est jugée sur l'objectif
   de la personne — cible acceptée (`profilNutrition`), sinon aucun verdict
   (la question 16 du bilan sportif, second recours, a disparu avec lui le 4
   décembre) — avec les bornes VALIDÉES du point des
   deux semaines (`REAJUSTEMENT`) : `engine/tendancePoids.ts`,
   `engine/planEtPoids.test.ts`.
3. **Les objectifs du §13**, calculés sur ses 1RM à lui.

**FEMMES 8 n'est PAS un programme post-partum** (Guillaume, 23 novembre :
« supprime cette donnée »). Sa base d'origine l'était ; les questions datées
(visite post-natale, diastasis, rééducation périnéale) ont été retirées et
`femmes.test.ts` interdit tout retour de « post-partum », « accouchement » ou
« grossesse » dans ses textes. Ne jamais le présenter, le commenter ni le
calibrer comme une reprise post-partum.

Un programme ne se justifie pas par le sexe seul. Il se justifie par sa
**structure** — ici, des circuits en tours, du matériel léger à domicile, une
question de sécurité (gêne du périnée à l'effort, non bloquante) et des
substitutions automatiques. Rien de tout cela n'existe dans POWER 12, et c'est
bien pour ça que le programme a lieu d'être.

Demande à Guillaume le niveau visé, l'objectif, les jours disponibles, le
matériel et la durée avant d'écrire la moindre séance.

---

## Ce qui est volontaire et n'est pas à « corriger »

- **Compte en ligne : FACULTATIF, lot 1 FAIT (décision de Guillaume, 23
  novembre).** Remplace l'ancien « pas de compte, tout local ». Supabase
  (région Francfort), configuré par `src/cloud/config.ts` : deux valeurs
  publiques ; vides = aucune carte, aucune requête, appli d'avant. Mise en
  route : `docs/compte-en-ligne.md` + `supabase/setup.sql` (un dossier
  privé par compte, `supprimer_mon_compte`). Connexion par CODE e-mail (un
  lien ouvrirait Safari, pas la PWA), consentement explicite (données de
  santé, RGPD). Ce qui part = l'export « Exporter mes données » tel quel,
  SANS photos ni vidéos ; la restauration passe par la même confirmation
  que le fichier. Déclencheurs : « Séance terminée » (POWER/MASS/importés
  et FEMMES), ouverture si dernière réussite > 24 h ou envoi en attente,
  retour du réseau. **Règles à ne pas « corriger »** (`cloud/regles.ts`) :
  une base vierge n'est JAMAIS envoyée, même forcée ; moins de données que
  le compte = rien n'est envoyé, l'écran propose « Restaurer » ou
  « Remplacer quand même » ; la précédente est gardée à côté. Une
  sauvegarde ratée ne bloque jamais une séance (« en attente », repart
  seule). État local (`state/cloudEtat.ts`) en `localStorage`, jamais en
  base. Pas de synchronisation multi-appareils (les clés `++id` l'
  interdisent sans renuméroter toute la base) ; pas d'admin (question RGPD /
  HDS à trancher d'abord). Le client Supabase est un chunk à part
  (`supabase-*.js`), hors pré-cache. Tests : `cloud/regles.test.ts`,
  `cloud/sauvegarde.test.ts`, `components/compteCloud.test.tsx`.
- **Premier lancement — lot 1 FAIT** (Guillaume, 4 décembre : « le but de
  l'appli c'est que l'utilisateur soit complètement autonome », plus d'image
  de coaching ; maquettes validées). Source de vérité :
  `regles-premier-lancement.md` (VALIDÉ point par point, le point 3 compris :
  le bilan long est RETIRÉ).
  Une seule fois, à l'ouverture sur l'Accueil, quand le téléphone n'a AUCUN
  cycle et que l'écran n'a jamais été vu ni passé (`state/premierLancement.ts`,
  `localStorage`, jamais en base). Route `#/bienvenue` (écran de la
  plateforme, SANS menu du bas) : bienvenue → six questions à un choix →
  question des trois barres seulement si POWER peut correspondre → sécurité
  (cases à cocher) → « Ton programme ». `screens/PremierLancementScreen.tsx`,
  textes mot pour mot dans `data/premierLancement.ts`. **Aucune seconde table
  de conditions** : `engine/premierLancement.ts` TRADUIT les réponses courtes
  au format du bilan (`versBilan`) et les fait juger par `raisonsDe`
  (`engine/orientation.ts`) — les règles restent celles de
  `regles-orientation-programmes.md`. Une case de sécurité cochée = AUCUNE
  recommandation. « Perdre du poids » = « pas encore de programme », SANS
  aucune promesse (Guillaume : « une diète seule ne suffit pas et un
  programme sportif seul non plus ») — le programme de perte de poids est À
  CRÉER, avec des études. Les RÉPONSES ne sont rangées NULLE PART (sécurité
  comprise) ; seul « vu » est noté, au résultat et à chaque sortie.
  « Commencer ce programme » = le geste du catalogue (`actionPour`) : jamais
  de doublon, un programme déjà terminé passe par le catalogue. Les « séances
  par semaine » de la carte sont lues dans le PROGRAMME (`seancesParSemaine` :
  LADIES « 3 à 4 »), pas dans le minimum de la règle. On le refait depuis
  Programmes (« Pas sûr de ton choix ? Trouve ton programme »,
  `#/bienvenue/questions`). **« Deux réglages »** (§6) REMPLACE le parcours
  d'accueil en trois étapes (`OnboardingScreen`) : date PRÉ-REMPLIE au
  prochain lundi (`prochainLundi`), enregistrée seulement à « C'est parti » ;
  POWER : « Je les mesurerai la première semaine » par défaut, « Je les
  connais déjà » ouvre les cinq maxima (des maxima déjà en base les ouvrent
  d'office) ; MASS : « Un réglage », la date seule. Poids de corps, référence
  de saut et objectif de poids : dans Réglages seulement.
  `engine/premierLancement.test.ts`, `screens/premierLancement.test.tsx`,
  `screens/OnboardingScreen.test.tsx`.
  **Lot 2 — FAIT** (§7) : carte « Bien démarrer » de l'Accueil
  (`components/BienDemarrer.tsx`, avant « Mes programmes »), dès qu'un
  programme est démarré. Trois étapes cochées par ce que le téléphone SAIT
  (`engine/bienDemarrer.ts`, pur) : une séance terminée (tous programmes,
  `uneSeanceEstTerminee`), une cible posée (`cibleSaisie`), un export fait
  ou une sauvegarde en ligne RÉUSSIE. Une étape faite est barrée et ne se
  touche plus. Les trois faites : elle disparaît et NE REVIENT PAS
  (`state/bienDemarrer.ts`, `localStorage`, jamais en base), même si la
  cible est effacée ensuite. **LADIES n'a pas d'écran Sauvegarde** (seul
  `SettingsScreen` exporte) : sous LADIES la 3e étape lance l'export
  directement. `engine/bienDemarrer.test.ts`,
  `components/bienDemarrer.test.tsx`.
  **Lot 3 — FAIT** (« je valide » le point 3, 4 décembre) : **plus de coach,
  plus de bilan long.** Retirés : l'écran `#/bilan`, ses données, son moteur,
  son état, sa copie du site, ses liens (catalogue, Réglages) — l'adresse
  retombe sur l'Accueil ; ses réponses de santé, restées en `localStorage`,
  sont effacées au lancement (`state/ancienBilan.ts`). Les règles
  d'orientation n'ont PAS changé : `engine/orientation.ts` ne garde que
  `raisonsDe` et son type `Reponses` (les noms `q3`, `q9`… sont le
  vocabulaire du .md) ; `orienter`, `TEXTES_ORIENTATION` et l'encart « Les
  programmes qui te correspondent » n'existent plus. Un test vérifie que
  chaque règle reste ATTEIGNABLE par les sept questions. Nutrition : le cas
  sans chiffre s'appelle `avis-professionnel` (ex-`coach`), textes du §8 dans
  `data/avisProfessionnel.ts` (« Dans ta situation, MAJK ne calcule pas de
  cible automatique. » / « MAJK
  ne descend pas plus bas. ») ; le questionnaire nutrition n'ENVOIE plus rien
  (ni WhatsApp ni e-mail, `ENVOI` supprimé), « Mon résumé » reste replié, à
  copier, dans tous les cas ; sa mention de sécurité est le SEUL écart au
  résumé du site (`MENTION_SECURITE`, le test des 400 profils la remplace
  avant de comparer). La tendance du poids n'est plus jugée que sur la cible
  acceptée (plus de question 16 du bilan). Les quatre consignes « (décision
  de Guillaume) » sont dégagées de leur parenthèse. **Le numéro et l'e-mail
  de Guillaume ne sont plus dans l'arbre du dépôt** (appli et copie du
  script du site), mais restent dans son HISTORIQUE, public. Pas touché :
  `#/admin` (aucun lien ne l'ouvre) et l'échange de fiches des Réglages.
  `screens/sansCoach.test.tsx` garde le tout (aucun texte affiché ne nomme
  Guillaume, un coach, une adresse ou un numéro),
  `screens/resumeEnvoi.test.tsx`, `data/orientationProgrammes.test.ts`.
- **« Recommencer à zéro » — FAIT** (Guillaume, 1er décembre, maquettes
  validées, « go nouveau parcours »). Dans Parcours, sous un cycle EN COURS
  qui porte déjà quelque chose (un cycle vierge garde « Supprimer ») : un
  panneau propose de GARDER le début ou de l'EFFACER, et un cycle neuf du
  même programme devient actif, sans date (Réglages la pose ; LADIES
  redemande son niveau, MASS FORCE ses choix). `recommencerCycle`
  (`db/repo.ts`), UNE transaction. **Garder** = nouveau statut `arrete`
  (`CycleStatut`, sans migration) : JAMAIS `termine`, qui OUVRE l'étape
  suivante (`acces.ts`) — deux séances n'ouvrent pas POWER CYCLE 2 (testé,
  avec contre-épreuve). Historique « Mes cycles terminés et arrêtés »,
  pastille « Arrêté », semaine de l'arrêt. **Effacer** = seconde
  confirmation qui chiffre ce qui part (`bilanDuCycle` : séances, séries,
  photos et vidéos), puis toutes les tables du cycle. Gardés toujours : 1RM,
  références du combiné MASS FORCE, nutrition, pesée, remplacements POWER
  (refigés sur le cycle neuf). Catalogue : un cycle arrêté ne se
  « reprend » pas (`actionPour`, `ouvert`). L'annonce « Nouveau départ »
  survit au remontage de Parcours (`departAnnonce`, 10 s) et se place HORS
  de la carte (le « Supprimer » du cycle neuf la couvrait). Avec le compte
  en ligne, effacer met l'envoi auto en pause (règle « moins de données »).
  `db/recommencerCycle.test.ts`, `screens/recommencerParcours.test.tsx`.
- **Audit du 4 décembre, P0 « protection des données » — lot 1 FAIT** (« go
  P0 »). Constats de l'audit : en production le compte en ligne est ÉTEINT
  (`cloud/config.ts` vide, `deploy.yml` sans variables Supabase), donc la
  seule sauvegarde réelle est l'export manuel. **Stockage protégé**
  (`state/stockagePersistant.ts`) : `navigator.storage.persist()` demandé au
  lancement dès qu'un cycle existe (`main.tsx`), jamais d'erreur, état
  « inconnu » jamais deviné ; ligne d'état + « Demander la protection » dans
  Réglages → Sauvegarde (`EtatDuStockage`) — « protégé » ne veut PAS dire
  « sauvegardé », l'écran le dit. Vu sur l'iPhone de Guillaume (appli
  installée, 4 décembre) : « Stockage protégé ». **Écran de secours** (`GardeErreurs`,
  autour de toute l'appli) : une erreur d'affichage n'est plus un écran
  blanc ; « Exporter mes données », « Revenir à l'accueil » (change
  d'adresse AVANT de recharger), « Recharger cet écran », détail technique
  replié ; styles en ligne et jetons seulement (il ne dépend d'aucun
  composant qui pourrait être en panne). Limite : une promesse rejetée hors
  affichage n'y arrive pas. Reste du P0, à trancher par Guillaume : la
  sauvegarde HORS du téléphone (allumer le compte Supabase déjà codé —
  `docs/compte-en-ligne.md` — ou autre), et le dépôt en privé.
  `state/stockagePersistant.test.ts`, `components/gardeErreurs.test.tsx`.
  **Corrections rapides de l'audit (4 décembre, « on enchaîne »)** : LADIES
  n'a plus d'onglet Mesures (il ramenait en silence à Aujourd'hui ; il
  reviendra avec son écran — Progrès, lui, est revenu le 5 décembre avec le
  sien) ; le badge du 1er cycle dit
  « Disponible » (pas d'inscription dans l'appli) ; un saut (cm) ou un chrono
  au dixième (s) sans historique s'ouvre VIDE (`mesureSansDefaut`) et la
  validation est refusée tant qu'il l'est (« Saisis la distance avant de
  valider. ») — avant, le minimum du curseur (50 cm, 0,5 s) s'enregistrait
  comme une mesure. Portés, tenues et reps gardent leur valeur de départ.
  `components/correctionsAudit.test.tsx`.
- Le Zercher March est **déprogrammé mais conservé au catalogue** : « on ne
  supprime pas d'exercices existants ».
- Le Bear Crawl est **déprogrammé dès la semaine 1 mais conservé au catalogue**,
  pour la même raison. Le tronc du dimanche tient en deux exercices sur les
  douze semaines.
- Le samedi porte deux exercices de « flexion latérale » (Suitcase Carry +
  Roman Side Bench). C'est l'**unique dérogation** à la règle « jamais deux
  exercices du tronc de la même famille le même jour », écrite comme une paire
  nommée et assumée par Guillaume.
- **Case « Charge » vide = à toi de choisir, et l'écran le dit** (POWER).
  Sans historique, un accessoire autorégulé ou un repère de forme n'affiche
  aucun kilo (jamais la charge de l'auteur). `aideChargeVide`
  (`engine/loadEntry.ts`) écrit dessous « Première fois : choisis une charge
  qui tient les répétitions demandées à RPE x… » ; pour les 4 mouvements du
  combine, « Charge calculée sur ton 1RM… ». Jamais au poids du corps, donc
  jamais sur MASS. L'alternative du Landmine Press ne donne plus « 22 kg »
  (charge de l'auteur) mais un repère relatif (−10 à 15 % du Landmine barre)
  et le RPE — `.md` et code, `data/alternativeLandmine.test.ts`. Le RDL (§3
  du `.md`) ne dit plus « S2 : 85 kg, S3 : 90 kg » mais une règle au RPE
  (« monte d'un cran si le RPE […] est resté à 7 ou moins »), décision de
  Guillaume — `data/consigneRdl.test.ts`. Le moteur, lui, n'a pas changé :
  charge « forme » recalée sur le réel ; la règle RPE est une consigne.
- **« PDC » seulement au poids du corps** (Guillaume, 16 décembre : « le
  poids affiché constamment "PDC" lorsqu'il n'a pas été rempli. Ce qui est
  faux »). `emptyLabelForShape` : « PDC » pour la forme `bodyweight` SEULE ;
  « — » pour tout le reste, `none` compris (= « aucune charge prescrite »,
  la forme de TOUS les exercices de MASS et des importés). Avant : 30 cases
  sur 30 sous MASS CONGESTION, 19/19 sous MASS FORCE, 30/30 sous Training 1
  disaient « PDC ». Sous POWER, poulies, conditioning, pogo, Copenhagen et
  tests max passent aussi à « — » (passer pogo et Copenhagen en
  `bodyweight` changeait leur prescription affichée et l'empreinte : non
  fait). Affichage seul : la charge enregistrée reste `null` (rien ne
  change en base, le Progrès lit `?? 0` comme avant). LADIES disait déjà
  « — ». `components/caseChargeVide.test.ts`.
- **« Mon plan » (nutrition sans plan historique) se lit comme les « Repas
  types »** (demande de Guillaume, 15 novembre) : une ligne par aliment (nom,
  quantité, kcal), le curseur / « Remplacer » / « Retirer » seulement sur la
  ligne touchée, les pastilles derrière « + Ajouter un aliment ». Le « % » de
  l'en-tête est la part de la CIBLE du jour (le plan est incomplet), à défaut
  du total du plan. `components/planPersoPresentation.test.tsx`.
- **Photos des plats** (Guillaume, 15 novembre). Toucher une carte de « Choisir
  un repas » ouvre `FicheRepas` (photo en grand, chaque ingrédient avec
  quantité et kcal, « Choisir ce repas »). Dans « Mon plan », le repas porte la
  vignette de son plat tant que TOUS les ingrédients du plat y sont
  (`engine/repasReconnu.ts`) : quantité changée ou aliment ajouté la gardent,
  ingrédient remplacé ou retiré l'efface. Rien n'est écrit en base. Les plats
  aux brocolis utilisent `brocolisCuits` (« Brocolis cuits », fleurettes sur
  les photos), jamais `brocolis` (« Purée de brocolis », celle du plan
  historique, inchangée) ; le questionnaire « brocolis » pointe vers
  `brocolisCuits`. `ficheRepas.test.tsx`, `repasReconnu.test.ts`,
  `bibliothequeRepas.test.ts`.
- **ME, MYSELF & I (programmes importés en JSON) — lots 1 à 6 FAITS.** Source :
  `docs/ADR-perso.md` (branche `docs/adr-perso`). Validateur pur
  (`engine/perso/`), table v25 `programmesImportes` et sauvegardes au format 4
  (`db/programmesImportes.ts`), mémoire synchrone remplie avant le premier
  écran (`programmes/perso/memoire.ts`), module générique
  (`programmes/perso/module.ts`). Règles à ne pas « corriger » : une absence
  n'est jamais 0 ; texte verbatim ; 12 semaines au plus ; aucune charge,
  aucun RPE, aucune progression calculée ; le champ de charge s'ouvre VIDE
  (l'historique n'est qu'un repère écrit) ; un identifiant inconnu ouvre
  « Programme indisponible », jamais POWER 12 (`femmes8`, `null` et le
  catalogue compilé gardent leur repli). Fichier d'exemple : Training 1
  (`engine/perso/__fixtures__/training1.json`, identique à l'annexe B).
  **Lot 5, la page** (`components/perso/`, famille `perso` du catalogue) :
  le fichier est validé et montré AVANT d'être enregistré (suivi complet ou
  « Suivi partiel : X exercices sur Y », « Ce que le document ne disait
  pas ») ; une durée absente est demandée de 1 à 12 semaines, « Choisir »
  sélectionné et bouton désactivé tant qu'il manque — jamais de valeur par
  défaut. Archiver sort la version de la liste (section « Archivés ») ;
  supprimer une version qu'un cycle suit passe par DEUX confirmations
  (Guillaume, 26 novembre : « après sa seconde confirmation, on
  supprime ») : la 1re dit ce qui part (`bilanSuppression` : cycles,
  séances faites, séries), la 2de efface le programme ET ses cycles en une
  transaction (`supprimerProgramme(cle, { avecSesCycles: true })`, toutes
  les tables du cycle, `femmesSeances` comprise ; cycle actif → le plus
  récent en cours, sinon 0). Jamais le programme seul : un cycle orphelin
  rendrait la sauvegarde irrestaurable (`programmesDeSauvegarde`). Sans
  l'option, toujours refusé. Après coup, le téléphone a moins de données
  que le compte en ligne : l'envoi automatique s'arrête et propose
  « Restaurer » / « Remplacer quand même » (règle existante).
  `suppressionDouble.test.tsx`, `programmesImportes.test.ts`. La famille
  n'est jamais « À venir ». La restauration annonce les programmes importés
  qu'elle remplace. `components/perso/importPerso.test.tsx`.
  **Lot 6, non-régression (tests seulement)** : `db/nonRegressionV25.test.ts`
  restaure une VRAIE sauvegarde format 3 (`db/__fixtures__/sauvegarde-avant-v25.json`,
  fabriquée avec la version d'avant le lot 1 : POWER, MASS CONGESTION et
  FEMMES joués) et rejoue Training 1 importé → séance jouée → export → base
  neuve → restauration. Ne pas régénérer ce fichier avec la version
  actuelle : il doit rester d'AVANT la v25. Comparaison navigateur faite le
  22 novembre : les mêmes séances écrivent les mêmes lignes en base avant et
  après les lots 1-5. Un seul PDF réel éprouvé (Training 1) : pas de second
  programme fourni.
- **ME, MYSELF & I illustré — lots 1 à 6 FAITS** (architecture validée par
  Guillaume, 25 novembre). Un programme illustré arrive en **.zip** :
  `programme.json` (le format de toujours, INCHANGÉ), `majk-illustrations.json`
  (fichier de liens : exercice → illustration de l'archive, `{ "majk":
  "power12:…" }` ou `null` déclaré) et les images (PNG, JPEG, WebP). Un .json
  seul s'importe comme avant ; un .zip SANS `programme.json` complète la
  version la plus récente du programme désigné par `programmeUid`. Règles à
  ne pas « corriger » :
  - association par IDENTIFIANT seulement ; tout défaut refuse l'archive en
    entier, toutes les erreurs d'un coup (`engine/perso/illustrations.ts`) ;
    fichier inattendu dans l'archive = refusé et nommé (`media/archive.ts`) ;
  - bombe zip : tailles DÉCLARÉES lues et plafonnées avant extraction
    (2 Mo/image, 15 Mo au total, archive 20 Mo, 4096 px) ; type lu dans les
    octets (`media/enteteImage.ts`) ; image décodée puis ré-enregistrée par le
    navigateur (`media/illustration.ts`) ; `fflate` 0.8.2 figé ;
  - base v26 : table `illustrations`, UNE image par empreinte SHA-256 du
    fichier d'origine ; liens sur la ligne du programme (`illustrations`, non
    indexé) ; import en UNE transaction (`db/programmesImportes.ts`) ; images
    orphelines retirées après suppression ou remplacement ; ajouter des
    illustrations ne crée pas de version 2, en remplacer se confirme ;
  - affichage (`FicheTechnique.tsx`) : fiche déposée à la main > illustration
    importée > fiche de MAJK > rien. Sous ME, MYSELF & I : fond blanc, sans
    voile. La prescription ne bouge pas ;
  - **fiches retrouvées « peu importe le programme »** (`db/fichesRetrouvees.ts`)
    : fiches livrées, illustrations des autres programmes importés, fiches
    ajoutées à la main (LADIES compris). Dans l'aperçu : la fiche au nom
    STRICTEMENT identique (accents et casse mis à part, une seule planche
    possible) est retenue d'office ; depuis le 5 décembre les fiches PROCHES
    sont offertes à côté, jamais retenues d'office (voir
    `regles-gabarit-programme.md` §7). Un exercice que le fichier de liens
    mentionne (même `null`) n'est jamais proposé ;
  - sauvegarde : images dans le fichier de PHOTOS (relues avant tout
    effacement ; un ancien fichier n'y touche pas), JAMAIS dans le fichier de
    données qui part en ligne ;
  - **contenus tiers** : les illustrations du Top Body Challenge (Sonia Tlev,
    extraites du livre) ne vont NI dans le dépôt, NI dans l'appli publiée, NI
    en ligne (décision de Guillaume : « c'est juste un test »). Les tests
    utilisent des images FABRIQUÉES (`media/imagesFactices.ts`). Jamais de
    fiche importée versée à la bibliothèque native.
  Tests : `illustrations.test.ts` (moteur et base), `archive.test.ts`,
  `archiveIllustree.test.ts`, `importIllustre.test.tsx`, `module.test.ts`.
  À vérifier sur iPhone : choisir un .zip dans Fichiers, et le format
  ré-enregistré (PNG si Safari n'écrit pas le WebP).
- **Thème d'un programme importé — lot 1 FAIT** (Guillaume, 26 novembre,
  « go thème lot 1 »). Carte « Thème de ce programme » dans ses Réglages :
  ME, MYSELF & I (défaut), POWER, MASS (`data/themesImportes.ts`,
  `components/perso/ThemeProgramme.tsx`). Le thème = couleurs (`data-theme`)
  ET bandeaux (`BANDEAUX_IMPORTES`, `familleVisuelle`, `themeImporteDe`) ;
  les textes (« ME, MYSELF & I », sous-titres, nom du programme) ne bougent
  pas, la séance n'a jamais de bandeau. Rangé sur la ligne du programme
  (`theme`, non indexé, absent = défaut), repris par une nouvelle version,
  relu à la restauration (thème inconnu ignoré). **Seule exception** à
  « chaque image reste dans son programme » : un programme importé, sur
  choix explicite ; POWER, MASS et LADIES gardent leurs photos. Repère
  `data-importe` sur la page : les illustrations restent sur fond blanc sans
  voile sous tout thème. **Proposé dès l'import** (Guillaume, 26 novembre,
  « dès le début, juste après avoir importé son programme ») : sous
  « « … » est importé. », la même carte `ThemeProgramme` pour CE programme,
  sur son thème actuel, avec « Tu pourras le changer quand tu veux dans ses
  Réglages ». Proposée, jamais imposée ; seulement après un import réussi ;
  un autre fichier choisi la retire. Pas de second cadre dans le panneau
  (`.themeApresImport`). `components/perso/themeApresImport.test.tsx`.
  **Lot 2 — LADIES, FAIT** (« go thème lot 2 ») :
  ses bandeaux Aujourd'hui / Semaine / Réglages, et Progrès
  (`femmesProgres`, `56_femmes_progres_*`, image de Guillaume du 26
  novembre : LADIES n'a pas d'écran Progrès, ce bandeau ne sert qu'aux
  programmes importés) ; l'en-tête commun reprend la planche des bandeaux LADIES sous
  `[data-theme='femmes']` (voile mauve horizontal, titre blanc italique,
  trait rose `#f3a6bb`), les pastilles d'Aujourd'hui passent sur le fond
  des cartes, et le menu du bas commun a son onglet actif en rose écrit
  (`:root[data-theme='femmes']` redéfinit `--ivoire` / `--encre`). Les
  écrans LADIES eux-mêmes n'ont pas bougé (comparés au pixel). Le test
  « aucun bandeau FEMMES hors des écrans FEMMES » n'admet que
  `BANDEAUX_IMPORTES`. `data/themesImportes.test.tsx`.
- **Circuits minutés des programmes importés** (Top Body Challenge, 25
  novembre : « 3 circuits de 3 exercices, circuits 1 & 2 deux fois, 10 min
  chacun, 20 s entre les exercices, 1 à 2 min entre les circuits »). Trois
  champs FACULTATIFS du format (un ancien fichier garde exactement sa forme
  canonique) : `minutesBloc` sur la 1re ligne d'un groupe (minuteur du bloc,
  `useBlocMinute`), `reposApresBloc` sur sa dernière ligne (repos après le
  DERNIER tour, distinct de celui entre deux tours ; `SetEntry` reçoit
  `reposSec`), `prescription.affichage` (le passage tel que le document
  l'écrit : « 20 lentes + 20 rapides » ; dans un groupe il remplace le
  chiffre, seul il s'affiche dessous ; l'objectif reste le total du passage).
  Trois mouvements ou plus = « Circuit », même en alternance
  (`titreRythme`, « Un passage de chaque, 20 s entre les exercices »). Sous
  la fiche d'un bloc : « Séries saisies tour par tour, plus bas » (les fiches
  sont AVANT les tours). Le Top Body Challenge converti (hors dépôt) : 75
  exercices (un par mouvement et par circuit : un même mouvement ne peut
  figurer deux fois dans une séance), 348 lignes, suivi complet, consignes =
  descriptions du livre.
- **Identité ME, MYSELF & I = « ivoire · chocolat · champagne »** (maquette
  de Guillaume, 25 novembre). Troisième identité de la plateforme, CLAIRE :
  `[data-theme='perso']` — ivoire `#f5f0e6` (fonds), chocolat `#49352b`
  (boutons, titres), champagne `#c5a775` (filets, décors). **Le champagne ne
  porte JAMAIS de texte** (2,0:1 sur l'ivoire) : le texte doré passe par
  `--accent-ink` `#7a5a2c`. Nuances ajustées à sa demande : texte courant
  `#3f2d24`, vert olive `#3f6b3a` pour « fait », couleurs d'état redéfinies
  (celles de POWER sont faites pour un fond sombre), `color-scheme: light`.
  Le menu du bas S'INVERSE (`:root[data-theme='perso']` : pastille chocolat,
  écrite en ivoire). Bande de l'heure `--barre-etat` `#6b5548`, prolongée en
  fondu par le haut de l'en-tête. **Quatre bandeaux photo** (Guillaume, 25
  novembre) : Aujourd'hui `persoAujourdhui`, Semaine `persoSemaine`, Progrès
  `persoProgres`, Réglages `persoReglages` (`HABILLAGE.perso.entetes`) ; la
  Séance n'en a pas (aucun fourni, dégradé champagne rayé). Ses fichiers
  portaient le titre INCRUSTÉ : seule la partie PHOTO est servie
  (`60_`–`63_perso_*`), l'appli écrit le titre. La photo tient la DROITE de
  l'en-tête et se fond LARGEMENT vers l'ivoire (masque CSS, opaque dès
  58 %) : choix de Guillaume entre deux captures — « même si le titre mord
  sur le bandeau, on voit mieux le bandeau » ; ne pas reculer la photo
  derrière le titre. Pas de voile clair sur le sujet ; tête de l'athlète
  calée en haut (`focus … 0%`). **Titres = ceux des bandeaux** :
  sur-titre « ME, MYSELF & I », sous-titres « Ma séance du jour », « Mon
  programme », « Mes évolutions », « Mon programme » (`sousTitres`,
  `titresBandeauDe`) ; sur l'Accueil, le nom du programme importé (verbatim)
  et la semaine descendent SOUS le bandeau (`detail`), la date n'y est plus.
  La Semaine ne prend PAS la variante `argent` (réservée à MASS). Jamais une
  photo
  d'une autre famille. Le bloc « Ajouter la fiche technique » est un aplat
  champagne (la seule image de la famille, `cartePerso`, est sombre et
  virait au gris sous le voile clair). Les règles du thème, dans les
  fichiers partagés, sont sous `:global([data-theme='perso'])` et placées
  AVANT les blocs MASS (les tests de confinement MASS lisent jusqu'à la fin
  du fichier). Le contenu de la maquette (Bench Press, Semaine 11,
  Nutrition) est celui de POWER : seul le STYLE est repris.
  **Sélecteurs** (charge, reps, pesée ; `Stepper.module.css`) : cadre brun
  doré `#9a7d4f` (3,2:1 sur la série en cours), valeur sur fond clair,
  boutons − / + champagne `#e2cfa9` — gris beige, ils se perdaient (iPhone
  de Guillaume, 25 novembre).
  `styles/themePerso.test.ts`.
- **Retours du 22 novembre (toute l'appli).** Le TEMPO s'affiche en tête de
  carte, pastille à droite de « RPE · Repos » (`TempoChip`), et en tête de
  superset. Champ `tempo` (`TempoPrescrit` : texte, semaines?, jours?) sur
  les définitions d'exercice des 4 programmes ; le texte est EXTRAIT mot pour
  mot de la consigne, jamais reformulé (`engine/tempo.test.tsx` relit chaque
  segment « · »). Squat : 3-0-X en S1-3, « descente contrôlée ~2 s » en
  S5-7, rien ailleurs ; barre au front MASS CONGESTION : 3 s lundi, 2 s
  samedi. Les programmes importés n'ont pas de tempo extrait (texte
  verbatim). **Rappel de sauvegarde** : carte au-dessus de « Séance
  terminée » le DERNIER jour d'entraînement de la semaine du programme
  (`RappelSauvegarde`, aussi dans la séance FEMMES), qui lance l'export ;
  elle se tait après un export du jour. La date du dernier export vit en
  `localStorage` (`state/dernierExport.ts`), jamais en base : restaurer une
  vieille sauvegarde ne doit pas faire croire qu'un export vient d'être fait.
  **« Préparer une fiche pour quelqu'un »** est sorti des Réglages vers
  `#/admin` (`AdminScreen`), qu'aucun lien n'ouvre : outil de coach.
  **Les questions d'un exercice se posent AVANT ses séries, superset
  compris** (le vrai « point 1 » de Guillaume) : aligner les reps et charge
  de la semaine (§11) vivent dans `PropositionsExercice`. Un « cas 10 »
  (changer la charge après la 1re série) a été écrit sur un malentendu puis
  RETIRÉ à la demande de Guillaume : ne pas le réintroduire sans qu'il l'écrive. Carte seule : au même endroit qu'avant. Superset :
  en tête de bloc, avant « Tour 1 », avec le nom de la station ; la fiche du
  bas (`hideSets`) ne les répète pas. `components/propositionsSuperset.test.tsx`.
- **Recalage sur le réel : EN PROPORTION, sauf le lest** (Guillaume, 22
  novembre, écrit au §11 du `.md`). L'écart réel / prévu se reporte en %
  pour toute charge écrite par le programme : les lifts du §9 (déjà le cas)
  et désormais le RDL et le Pin Squat (seules cases en kilos). Le lest des
  tractions reste en kilos. Le §11 (`enPourcentage`) suit la même règle.
  La proportion est dans la PREMIÈRE phrase du message (seule visible sur la
  carte). `engine/recalageToutEnProportion.test.ts`. Les INCRÉMENTS du §11
  (+5 / +2,5 kg des cas 2-3, +10 kg Hip Thrust, +2,5 kg Front Squat, +1 kg
  poulie) restent en kilos : les passer en % demande des chiffres de Guillaume.
- **Speed Squat = planche du back squat** (`MEME_GESTE`, `fichesPower12.ts`) :
  la planche que Guillaume y avait déposée était celle du back squat, au
  pixel près. **Bibliothèque des exercices LIBRES de POWER**
  (`BIBLIOTHEQUE_LIBRE_POWER`) : un exercice de remplacement tapé à la main
  dont le nom (ou un alias, casse et accents ignorés, via `freeId`) y figure
  reçoit sa planche — sous un cycle POWER seulement (`ficheLibrePower`, passé
  par `useSessionData`). Il est aussi proposé dans le panneau « Remplacer ».
  Première entrée : Rowing buste penché. « On étoffe la bibliothèque dès
  qu'on peut » : chaque planche se vérifie avant d'entrer. **La bibliothèque
  sert aussi les programmes importés** (Guillaume, 26 novembre : « garde-les
  dans la bibliothèque dès que ce mouvement fera partie d'un programme ») :
  chaque entrée est une fiche native désignable (`power12-libre:<fichier>`,
  `fichesNatives.ts`) et PROPOSÉE à l'import sous son nom ET ses alias (une
  même image sous plusieurs noms reste une planche). Entrées du 26 novembre :
  Landmine press assis, Wall ball, Copenhague plank (`bibliothequePlanches.test.ts`).
  Entrée du 27 novembre : **Landmine single leg squat** (générée par ChatGPT
  après trois essais Gemini ratés, d'après des photos qui n'ont servi que de
  repère). Ce qui fait l'exercice, vérifié : barre sur le CÔTÉ, appui sur la
  jambe la plus ÉLOIGNÉE de la barre, jambe libre côté barre et en l'air,
  corps penché vers la barre (buste à angle droit avec elle). Gemini
  remettait la barre devant, ou l'appui côté barre : une telle planche ne
  passe pas. L'athlète n'est pas tout à fait celui des autres planches
  (accepté par Guillaume) ; marques des chaussettes et du short effacées.
  **Huit planches du brouillon des remplacements** (27 novembre, gardées
  ici en attendant) : good morning barre, fentes arrière haltères, RDL
  haltères, glute bridge barre au sol, pull-through poulie basse, leg curl
  allongé, single-leg RDL au landmine, développé haltère unilatéral à genou.
  « Leg curl allongé » existe AUSSI chez MASS CONGESTION : à l'import, ce nom
  exact ne propose donc rien (deux planches possibles) ; « Lying leg curl »
  propose celle de POWER. REFUSÉES : Pendlay row (buste trop redressé) et
  glute-ham raise (extension du dos, pas flexion des genoux).
  **Sept planches du 28 novembre** : rowing haltère unilatéral sur banc
  (UNE planche pour la version sur banc ET l'explosive : « même fiche, pas
  les mêmes consignes »), Y-raise sur banc incliné, oiseau penché, rowing
  machine appui poitrine, développé incliné barre, développé incliné Smith
  (même collision de nom avec MASS CONGESTION que le leg curl), développé
  militaire haltère unilatéral. REFUSÉES : Pendlay row 2e essai (le buste se
  relève au tirage) et rotation externe allongé (le coude quitte le flanc).
  **Glute-ham raise** (28 novembre, 3e essai) : planche à DEUX vignettes,
  départ et arrivée ; celle du milieu est RETIRÉE (le buste s'y relevait en
  pliant les hanches : l'erreur du mouvement). Ne pas la « compléter ».
  **Six planches du tronc** (28 novembre) : rollout barre chargée, planche
  sur swiss ball en cercles (les cercles ne se voient pas : la consigne les
  dira), dead bug haltère tenu bras tendus, hollow hold (1re vignette = mise
  en place), Pallof press UN GENOU AU SOL (plus « à genou dressé »), lancer
  rotatif de médecine-ball contre un mur. Icônes des chaussettes effacées
  par zones (le détecteur automatique gommait des yeux et un doigt : ne pas
  l'appliquer à l'aveugle). Brouillon des remplacements : 50 cases, 47
  planches distinctes, 27 faites, 20 à générer. Puis reverse crunch sur
  banc décliné et relevé de jambes à la chaise romaine ; Pallof isométrique
  REFUSÉ au 1er essai (bras dans l'axe du câble, buste de profil), accepté
  au 2e (torse face, bras devant le sternum, câble perpendiculaire ; ses
  icônes touchaient le bord des chaussettes : repeintes jusqu'au bord
  ajusté, pas effacées par zone). RDL en appui décalé haltères au 2e
  essai : le pied arrière est une BÉQUILLE (orteils à hauteur du talon
  avant), le 1er montrait un RDL en fente. Puis tirage vertical poulie
  prise neutre et tractions supination ; le développé incliné haltères prise
  neutre est REMPLACÉ par le développé incliné Smith (Guillaume). Le « P »
  de POWER sur les vêtements reste ; les virgules Nike et les autres logos
  partent. 32 faites, 15 à générer. Le 2e essai du Meadows row est un
  ROWING UNILATÉRAL AU LANDMINE (face à l'ancrage, barre dans l'axe) :
  et il REMPLACE le Meadows row dans le brouillon (Guillaume, « remplace
  Meadows »). Câble en rotation horizontale au 2e essai (bras TENDUS du
  début à la fin ; le 1er ramenait les mains au sternum). Rotation externe
  à l'élastique au 2e essai (élastique attaché du côté OPPOSÉ au bras ; le
  1er, attaché du même côté, montrait une rotation interne). Rotation
  externe haltère allongé au 2e essai (coude posé sur le flanc). La rotation
  à l'élastique est REMPLACÉE par une version au style des autres planches
  (même nom de fichier). Pendlay row au 4e essai : buste MESURÉ à 10-13° sur
  les trois vignettes (à l'œil, la vignette 2 semblait plus redressée : il
  faut mesurer sur une vue quadrillée). Virgules des chaussures effacées par
  fermeture morphologique + lissage (script de travail, hors dépôt) : la
  diffusion simple laissait la queue de la virgule. Puis six planches :
  marche avec deux kettlebells, marche à la trap bar, side plank montée-
  descente du bassin, pieds sur un banc, genoux fléchis, suitcase hold (livré
  avec une KETTLEBELL : entrée renommée). REFUSÉES : marches kettlebell en
  rack et au-dessus de la tête livrées avec DEUX kettlebells (le brouillon
  veut UN côté) ; acceptées au 2e essai, une seule kettlebell. 45
  planches faites, TOUTES : la landmine en rotation descendante et la barre
  tenue par une extrémité comme une valise sont RETIRÉES du brouillon
  (Guillaume : vrai mouvement introuvable, donc pas de planche juste) ; le
  Woodchop et le Barbell Offset Hold n'ont qu'un remplaçant.
  **`regles-remplacements.md` VALIDÉ** (Guillaume, 28 novembre, « brouillon
  validé ») : source de vérité du questionnaire de fin de cycle (j'aime /
  neutre / je n'aime pas, remplaçant pour le cycle suivant, hérite de la
  ligne de l'original). **Lot 1 — FAIT** (« go remplacement lot 1 ») :
  `data/remplacementsPower.ts` (§3 ligne par ligne, §2 en noms + ids), relu
  case par case par `data/remplacementsPower.test.ts` (aussi : chaque
  remplaçant a sa planche, chaque mouvement est au programme le jour écrit,
  25 / 48 / 45). Deux noms par remplaçant : `libelle` (le .md mot pour mot)
  et `exercice` (le nom ENREGISTRÉ, entrée de la bibliothèque des planches) :
  son `freeId` est celui du panneau « Remplacer », donc UN historique ; le
  rowing explosif garde son nom (même planche que sur banc, pas la même
  charge). Moteur pur `engine/remplacementsPower.ts` (`remplacantsDe`,
  `remplacantChoisi`, `choixValides` : un choix hors liste est ignoré,
  jamais deviné). **Lot 2 — FAIT** (« go lot 2 ») : réglage
  `remplacementsPower` (non indexé, sans migration, part dans l'export ;
  `choisirRemplacement` refuse un remplaçant hors liste), passé au moteur
  par `toEngineSettings` (`settings.remplacements`, choix invalides
  écartés). `getSession` (POWER) l'applique en DERNIER, APRÈS la montée en
  charge (le remplaçant de l'Incline DB Press la garde) : même place,
  séries, travail, repos, RPE, superset ; nom = libellé du .md ; planche de
  la bibliothèque ; règle de progression écrite reprise. PAS repris :
  consignes, notes et intention de l'original (un autre geste), sa charge,
  le §9, l'alignement des reps. Charge = dernière faite sur CE remplaçant,
  sinon vide (« Première fois : choisis… »). Forme de charge déduite du nom
  (`FORME_DE_CHARGE`, CHOIX DE L'APPLI : le .md ne l'écrit pas) ; élastique
  sans kilos. Ajustement « Remplace X — Ton choix de fin de cycle. » Sans
  choix, les 12 semaines sont identiques (testé, empreinte inchangée).
  `engine/remplacementsSeance.test.ts`, `db/remplacementsPower.test.ts`.
  **Lot 3 — FAIT** (« go lot 3 ») : écran « Mes exercices »
  (`screens/RemplacementsScreen.tsx`, route `#/remplacements`), ouvert par
  une carte d'Aujourd'hui en FIN de cycle et par une carte des Réglages,
  sous POWER seulement. Les 25 exercices sous les 4 titres `###` du §3
  (champ `groupe`, relu par le test), chacun avec SA planche en tête de
  carte (Guillaume : « que ça soit parlant tout de suite » ; la Landmine
  Rotation l'a depuis le 28 novembre ; sans planche, la carte dit « Pas
  encore de planche pour ce mouvement. ») ;
  trois réponses (`AVIS`), rangées dans
  `avisExercicesPower` (réglage non indexé : elles ne décident de rien) ;
  « Je n'aime pas » montre les remplaçants du .md avec leur planche ;
  toucher le retenu le retire ; « J'aime » / « Neutre » le retirent aussi
  (`donnerAvis`). **Le choix vaut pour le PROCHAIN cycle, au pied de la
  lettre** (§1, écrit au .md) : les réglages gardent le choix, le moteur ne
  le lit QUE sur la ligne du cycle (`CycleRow.remplacementsPower`), copiée
  à `demarrerCycle` / `cyclePourEcriture` (POWER) et tant que le cycle actif
  est VIERGE (`cycleEstVierge`). Corrige le lot 2, qui lisait les réglages :
  un choix fait en fin de cycle aurait réécrit les séances DÉJÀ faites.
  `toEngineSettings(row, cycle)` — sans cycle, aucun remplacement (les
  écrans Progrès n'en passent pas : ils ne lisent que les lifts du §9).
  **Édito + encadré rouge** (Guillaume, 28 novembre, texte validé, « go
  édito et encadré rouge ») : l'édito (`EDITO`, mot pour mot) ouvre l'écran ;
  son TITRE « Ton cycle est bouclé. Prenons 5 minutes. » n'apparaît qu'en fin
  de cycle (`#/remplacements/fin`, carte d'Aujourd'hui) — depuis les
  Réglages le cycle n'est pas forcément bouclé. Un remplaçant choisi affiche
  un encadré ROUGE `--accent`, texte BLANC (5,3:1) : « Au prochain cycle : X,
  à la place du Y. » (`encadreProchainCycle`, article par exercice :
  `ARTICLE_DE`). **Décision POWER 2** : codé MAINTENANT, l'appli s'adaptera ;
  quand POWER CYCLE 2 sera écrit, ce qu'il prévoit à chaque place (Pendlay
  row à la place de l'Explosive Cable Row…) se lira dans
  `encadreProchainCycle` — rien n'est codé avant qu'il existe.
  `screens/remplacementsScreen.test.tsx`, `db/remplacementsPower.test.ts`.
  Toute nouvelle planche s'inscrit aussi dans `planches-power-relues.json`
  (après l'avoir regardée).
- **Planches POWER : plus de logo NFL** (Guillaume, 26 novembre : « il y
  avait le logo NFL en fond »). L'écusson était sur 35 planches sur 39 (102
  écussons, sur le mur du fond ; pas sur cable chop, rotation externe, lateral
  bound, rowing buste penché). Effacé par retouche locale du mur, mêmes noms
  de fichier (les fiches sont dans le pré-cache, révisé à chaque version :
  la règle « une image remplacée change de nom » ne vaut que pour
  `visuels/`). Athlète, matériel et bannière « POWER » intacts ; 10 écussons
  passaient derrière un disque, un visage ou une main, protégés par un
  contour tracé à la main. Vérifié par détection automatique : 0 restant.
  `data/planchesSansLogo.test.ts` fige l'EMPREINTE des planches relues (86 au 28 novembre)
  (`__fixtures__/planches-power-relues.json`) : toute planche ajoutée ou
  remplacée se REGARDE (logo, marque) avant d'y être inscrite. **Reste,
  non traité** : la virgule Nike sur les chaussettes et les chaussures de
  presque toutes les planches (décision de Guillaume attendue).
- **Planche du Barbell Offset Hold** (Guillaume, 27 novembre) : 39e planche
  du PROGRAMME (`FICHES_POWER12`, mercredi dès S5), pas de la bibliothèque.
  UNE seule pose (un maintien, rien à découper) et UN seul disque — c'est
  voulu, la charge décentrée fait l'exercice : ne pas « corriger » la barre.
  Virgules Nike effacées. Texte muscles/erreurs écrit le 28 novembre (voir
  « Landmine Rotation » ci-dessous).
  **Position = BRAS TENDUS** contre les cuisses, prise en pronation
  (Guillaume, 27 novembre) : la consigne disait « rack avant » et
  contredisait la planche ; l'alternative « comme une valise » reste, sans
  sa condition « si le rack avant est inconfortable ».
  `data/consigneOffsetHold.test.ts`.
- **Planche de la Landmine Rotation** (Guillaume, 28 novembre) : 40e planche
  du PROGRAMME (`FICHES_POWER12`, vendredi). UN seul côté : départ, milieu,
  fin, bras tendus, pied arrière qui pivote. L'ancrage glisse un peu entre
  la 1re vignette et les deux autres (accepté : invisible à taille d'écran).
  Six marques effacées (4 icônes de chaussettes, 2 du short). **Texte
  muscles/erreurs écrit par Claude** (Guillaume, 28 novembre : « génère la
  fiche grâce à tes connaissances et aux études ») pour elle ET l'Offset
  Hold, en fin de `musclesErreursPower12.ts`, hors du tableau MAJK : aucune
  étude EMG ne porte sur ces deux mouvements, le texte suit l'anatomie et
  leurs consignes (les erreurs = ce que la consigne interdit).
  `EN_ATTENTE_DE_TEXTE` est vide ; une future planche s'y inscrit.
- **Contraste S9-11, carte du lourd** : elle porte AUSSI la planche du
  mouvement explosif (box jump, plyo push-up, broad jump), chaque bouton
  nommé (« Fiche — … ») ; elle ne se grise qu'une fois le saut de la DERNIÈRE
  série validé (`onAttenteExplosif`). **Vendredi S9-11 : ordre de Guillaume**
  — Broad Jump, Pogo, Lateral Bound, PUIS Hang High Pull (op `move` des
  règles de bloc ; S1-8 inchangés). `hangHighPull.test.ts`.
  **Vendredi plafonné à 3 séries par exercice, sur les douze semaines,
  Push Press et Speed Squat exceptés (4)** — Guillaume : « trop de séries
  empêchent de rester explosif jusqu'au bout ». Broad Jump 3 × 2 (deload :
  2), Hang High Pull 3 × 3 (tous blocs), Lateral Bound 3, Farmer Carry 3,
  **Jump Squat GARDÉ à 3 séries** (3 × 4 S1-8, 3 × 3 S9-11 ; 2 en deload),
  Push Press et Speed Squat à 4 (§9 ET `mainLiftTable.ts`). Vendredi : 77
  (S1-3), 81 (S5-7), 79 (S9-11), 59 en deload, montée en charge comprise ;
  « 55-85 min » au §3 = `durationLabel` du code (testé).
  `data/vendrediPlafond.test.ts` (81 au plus).
- **Contraste S9-11 : l'en-tête de carte dit le cycle** (« Cycle ≈ 3 min 30 »
  sur les trois jours, §10), plus le repos de base qui n'a pas cours. Le
  chrono suivait déjà la séquence. **Repos : 1 min 30 lourd → explosif, 2 min
  explosif → lourd, squat, bench ET deadlift** (Guillaume, 23 novembre : « 1'30
  après le mouvement lourd et 2' après mouvement explosif » ; le squat du lundi
  était à 2 / 2). `enteteContraste.test.tsx`, `program.test.ts` (relit le §8).
- **Muscles et erreurs sous les 40 planches POWER** (38 du tableau) (repris du lot 6 de
  MAJK, 22 novembre). Texte transcrit tel quel du tableau « MAJK — Fiches
  techniques POWER 12 » (révision 5, toutes lignes « Validé » par Guillaume)
  dans `data/musclesErreursPower12.ts` : le tableau fait foi. Rattaché par
  `def()` d'`exercises.ts`, seulement quand le mouvement a une planche ; les
  tests du combiné empruntent le texte de leur mouvement ; MASS et FEMMES
  n'en ont pas. Affiché sous la planche ouverte (`InfosDeLaFiche`), section
  vide = pas de section, « C'est compris — aux séries » referme la fiche. La
  section CSS est AVANT le bloc MASS de `FicheMouvement.module.css`
  (`confinementMass.test.ts`). `musclesErreursPower12.test.tsx`.
- **Retours du 23 novembre (séance POWER).** La **montée en charge est
  REPLIÉE par défaut** : une ligne (« 5 · 3 · 2-3 · 2 reps · 1 min entre
  chaque », puis « n/4 faits ») ; on l'ouvre pour les kilos et les boutons,
  replier ne perd rien (`monteeEnCharge.test.tsx`). Le **tempo chiffré
  s'affiche en QUATRE CASES** (variante TB, choix de Guillaume) : « 2
  descente · 1 en bas · X montée · 0 en haut » (`phasesTempo`,
  `engine/tempo.ts`), en ivoire DOUX `--ivoire-doux` #d8d1c3 (« pas un blanc
  trop blanc, que ça reste discret »), case X rouge ; le lecteur d'écran lit
  la phrase complète (`expliquerTempo`). Un tempo en mots reste une pastille
  (`tempoExplique.test.tsx`). Les **cartes d'un superset sont AVANT les
  tours** (« Tour 1 »), après les questions (`propositionsSuperset.test.tsx`).
  **« Fiche collée »** (Guillaume, 26 novembre, tous programmes) : leur IMAGE
  n'y est plus — elle est dans la station du tour EN COURS, entre le nom et
  les boutons de saisie (le bloc fini : au dernier tour). En haut, la carte ne
  garde que « Ajouter la fiche technique » quand il n'y a pas de fiche
  (`FicheTechnique` `affichage` : `complet` / `image` / `ajout`). Déposer une
  fiche prévient les deux endroits (`annoncerFicheChangee`).
  `components/ficheCollee.test.tsx`.
- **Choix visuels du 23 novembre** (planches de variantes, Guillaume) :
  **N3** — l'onglet actif du menu du bas porte une pastille IVOIRE, encre
  sombre (jetons `--ivoire` #f4f1ea / `--encre` #151a22 sur `:root`), plus de
  rouge ni de trait au-dessus ; **M2** — l'encadré « Montée en charge » a un
  filet rouge à gauche (comme « Contraste »), plus de contour rouge foncé. **M + boutons en relief** (26 novembre, « le même aspect que
  ceux de MASS, avec l'identité POWER ») : la FORME vient de MASS, la couleur
  et la police restent POWER. Sélecteurs (charge, reps, RPE, pesée) : cadre
  fin, dégradé bleu, grand chiffre blanc en italique extra-gras (jetons
  `--power-curseur-*`). Boutons rouges (Valider, Fiche technique, Démarrer,
  Ouvrir la séance, Fermer, C'est compris…) : dégradé rouge POWER, bord
  clair, liseré, halo, police DROITE (`--power-degrade-action`, 4,76:1 au
  plus clair). Tout sous `[data-theme='power']`. **L'essai ivoire « D » n'a
  PAS été retenu** : ne pas y revenir. À trois sélecteurs, le chiffre se règle
  sur la largeur de l'écran (`clamp`) : à taille fixe, « 102,5 » poussait le
  bouton + hors du cadre. **LADIES, même traitement** (26 novembre) en
  « Rosée Sculptée », thème CLAIR : boutons Commencer / Démarrer / Valider
  en dégradé rose (`--femmes-degrade-action`, blanc 4,61:1), bord plus FONCÉ
  que le bouton (un bord clair disparaît sur le fond poudré) ; sélecteurs
  bordés, fond blanc → rose, grand chiffre en italique Oswald. « Séance
  terminée » reste vert, le choix Maison / Salle n'est pas touché. Une case
  VIDE (« à poser », « — ») s'écrit en petit, droit et gris sous POWER et
  LADIES (`data-vide` posé par `Stepper`) ; « PDC » n'est PAS une case vide
  (le poids du corps est une valeur : `emptyIsValue`, `loadEntry.ts`).
  `styles/touchesClaires.test.ts`. Tempo : variante TB (voir « Retours du
  23 novembre (séance POWER) »).
- **Police du TEXTE = Barlow Semi Condensed** (Guillaume, 26 novembre,
  planche de 8 réglages, « go police E » : le texte, qui prenait la police
  du téléphone, était « trop fade »). `--font` sur `:root`, donc plateforme,
  POWER, MASS et ME, MYSELF & I ; **LADIES garde Inter** (sa planche). Les
  titres (`--font-cond`) et les gros chiffres ne bougent pas. Trois réglages
  de la planche vivent dans `fonts.css`, sans toucher une règle d'écran :
  PAS de coupe 400 (la 500 couvre 400-500 : le texte courant sort « un cran
  plus gras »), la 700 couvre 700-900, `size-adjust: 107%` (« légèrement
  agrandi » : une police étroite paraît plus petite). Sous POWER seulement,
  `--ink-2` éclairci (#aebecd → #cdd8e3) ; MASS et ME, MYSELF & I gardent
  leurs couleurs de maquette. +69 Ko (3 fichiers, OFL, même projet que
  Barlow Condensed). Les capitales des petits libellés et les noms
  d'exercice de la planche existaient déjà dans l'appli. Réglages NON
  retenus : Barlow, Archivo, Saira, Exo 2, Kanit. `styles/policeTexte.test.ts`.
- **Accueil : les cartes « ressortent »** (Guillaume, 26 novembre, capture de
  référence). Les photos des cartes (programme en cours, familles) sont à
  PLEINE opacité — toute photo d'ambiance est à 38 % (`.visuelCover`,
  `Decor.module.css`), c'est ce qui les éteignait ; ailleurs elle le reste.
  Voile ramené à mi-hauteur, bord et halo à la couleur de la famille, nom
  centré, barres en bas à droite ; dégradé sur « Prochaine séance » et « Mon
  parcours » ; fumée légère en fond (bruit SVG `feTurbulence`, aucun
  fichier). **Programmes et Parcours, même traitement** (« également ») :
  bannières de famille et carte de cycle à pleine opacité, voile à gauche
  seulement, bord et halo à la couleur de la famille, dégradé sur le bilan
  sportif et les rubriques ; la fumée vit dans `styles/plateforme.module.css`
  (`.fumee`), prise par les trois écrans de la plateforme, jamais par ceux
  d'un programme. `styles/accueilCartes.test.ts`.
- **Accueil : la carte d'une famille SE RETOURNE** (Guillaume, 26 novembre,
  « volets explicatifs […] comme une carte qu'on retourne »). Toucher une
  tuile la fait pivoter d'un demi-tour en s'agrandissant presque à la taille
  de l'écran (`components/FamilleRetournee.tsx`, rendue dans `body` : sinon
  le menu du bas passait devant). Le verso ne dit QUE le catalogue, mot pour
  mot : sous-titre, résumé, puis « Ce que tu développes » = les `objectifs`
  ÉCRITS de chaque programme (`qualitesDe`), CHACUN SOUS SON NOM (un
  objectif est celui d'un cycle, pas de la famille) ; ME, MYSELF & I n'a que
  son résumé. N'en inventer aucun. Retours du 26 novembre : demi-tour
  ralenti à 950 ms (`DUREE_RETOURNEMENT`, passée au CSS par `--duree`,
  « la vitesse est parfaite ») ; le VERSO est dessiné à sa taille FINALE et
  mis à l'échelle de la carte (`.versoInterieur`, même courbe) — dessiné à
  la largeur du moment, son texte se recomposait à chaque image (« effet
  bizarre ») ; photos de la carte en `prioritaire` (Safari laissait noire une
  image différée dans la carte en 3D) ;
  l'objectif POWER « rattraper l'écart chaîne postérieure / squat » est
  RETIRÉ du catalogue (personnel à Guillaume) ; MASS FORCE a son objectif,
  dans ses mots (« devenir plus fort et continuer de progresser, sans se
  blesser ») — la force n'est pas le but premier de MASS, mais elle n'en
  est pas absente. Le résumé de LADIES annonce ses cycles tels qu'ils
  existent (renforcement en circuits, congestion, perte de poids, prise de
  masse) : le cycle 1 n'est pas une prise de masse (`acces.test.ts`).
  « Voir les programmes » mène au catalogue sur la famille (ce que faisait
  la tuile). Échap et ✕ ferment ; mouvement réduit = sans animation.
  `components/familleRetournee.test.ts`.
- **« Mon avant · après » — l'image à publier** (Guillaume, 23 novembre,
  maquette B2 thème POWER, « go comparatif »). Carte de l'écran Combine
  (`components/ComparatifPartage.tsx`) : combine INITIAL (S0) face aux tests
  FINAUX (S12) — l'appli ne mesure pas en S1. Moteur pur
  `engine/comparatif.ts` : quatre barres (squat, bench, deadlift, tractions
  lestées) + deux tuiles (broad jump, sprint 10 m) ; **une mesure absente
  s'écrit « non mesuré S0 / S12 »** (décision de Guillaume), jamais 0, jamais
  une ligne retirée ; **vert = progrès, rouge = recul** (hachuré), jugement
  d'`ecartCombine` (sprint plus court = progrès) ; 1RM en %, lest en kg.
  Image 1080 × 1350 dessinée au canvas dans le téléphone
  (`media/comparatifImage.ts`), partagée par la feuille de partage, sinon
  téléchargée. Photos : première et dernière photo de suivi du cycle par
  défaut, remplaçables à l'écran ; le choix n'est enregistré NULLE PART.
  S'ouvre dès une mesure S12 ; avant, la carte l'annonce. POWER seulement
  (MASS et FEMMES n'ont pas de combine S0/S12). `comparatif.test.ts`,
  `comparatifPartage.test.tsx`.
- **Alignement des reps** : la question n'est posée que sur un exercice
  marqué `alignable` par la séance POWER (MASS, importé, remplacé : jamais),
  et les curseurs des séries non validées suivent l'attendu accepté.
  `components/alignementApplique.test.tsx`.
- **Montée en charge avant le PREMIER mouvement lourd de la séance**
  (Guillaume, 23 novembre ; §6 du `.md` POWER, §2 bis de MASS FORCE, même
  tableau) : 5 reps à 50 %, 3 à 70 %, 2-3 à 85 %, 2 à 90-95 % de la charge
  de travail, 1 min de repos. Données `data/monteeEnCharge.ts`, kilos
  arrondis au pas par `engine/monteeEnCharge.ts` (sans charge connue : des
  %, jamais un kilo). POWER : le premier lift `main` de la séance (squat,
  Pin Squat en S5-7, bench, push press, deadlift — même APRÈS un explosif),
  combiné S8 compris, jamais en S0 ni S12. **Dimanche** (Guillaume, 27
  novembre) : pas de lift principal, c'est l'Incline Dumbbell Press qui la
  reçoit (kilos par haltère), lui seul ; +5 min (S1 : 64 → 69, fourchette
  30-70 inchangée). Front Squat, tractions lestées, Speed Squat, RDL, Hip
  Thrust : jamais (le 2e lourd d'une séance n'en a pas). MASS FORCE : le mouvement évalué
  qui ouvre chaque séance. Jamais MASS CONGESTION, FEMMES ni importés. Bloc
  `MonteeEnCharge` en tête de carte, retiré à la 1re série de travail ;
  « Fait → 1 min » lance le chrono ; RIEN n'est enregistré. Compté dans les
  durées (`SEC_MONTEE_EN_CHARGE`, ~5 min) : §3 relevé à 50-85 / 55-85 /
  55-85 / 45-85. `components/monteeEnCharge.test.tsx`.
- **Questionnaire « Votre plan alimentaire » dans l'appli** (Guillaume, 23
  novembre : « une appli, pas dix liens »). Route `#/questionnaire`, ouverte
  depuis « Mon plan » vide et Réglages → Partager une fiche. Source FIGÉE :
  `docs/questionnaires/plan-alimentaire/` (copies exactes du site) ; texte
  transcrit mot pour mot (« vous », apostrophes droites) dans
  `data/questionnairePlanAlimentaire.ts`, logique dans
  `engine/questionnairePlanAlimentaire.ts`. Le test EXÉCUTE le code du site
  et compare erreurs et résumé sur 400 profils : le résumé envoyé est le
  même au caractère près (Guillaume et ses outils le relisent). Un seul
  écart voulu : AUCUNE valeur nutritionnelle sur les cartes (celles du site
  sont « non vérifiées », celles du catalogue comptent 5 aliments à
  l'unité) — la phrase « Valeurs moyennes pour 100 g » n'est pas reprise.
  Réponses en `localStorage` (`state/questionnairePlan.ts`), jamais en base,
  ni export ni cloud. Seul geste propre à l'appli, à la fin : « Utiliser ces
  N aliments dans Mon plan » (`alimentsPreferes`, traduits par
  `alimentPour`) ; une liste existante est annoncée avant d'être remplacée ;
  les aliments ajoutés à la main restent dans le résumé seulement.
  Aucun calcul de cibles : le questionnaire recueille, Guillaume décide.
- **Bilan sportif et nutrition dans l'appli — RETIRÉ le 4 décembre** (voir
  « Premier lancement, lot 3 » ; seules les CONDITIONS d'orientation
  survivent, lues par les sept questions). Ce qui suit décrit ce qui
  existait (Guillaume, 23 novembre, « go bilan sportif »). Route `#/bilan`, ouverte par la carte « Pas sûr de ton
  choix ? Fais ton bilan sportif » du catalogue et par Réglages → Partager une
  fiche. Source FIGÉE : `docs/questionnaires/bilan-sportif/bilan.js` (script
  du site, copie exacte). Transcription mot pour mot (« tu », apostrophes
  droites, noms de champs du site) dans `data/questionnaireBilanSportif.ts` ;
  logique dans `engine/questionnaireBilanSportif.ts`, fonction par fonction.
  Le test EXÉCUTE le script du site et compare, sur 400 jeux de réponses,
  sections montrées, conditions, questions obligatoires, vigilance, arrêt de
  sécurité et résumé (au caractère près). Réponses en `localStorage`
  (`state/questionnaireBilan.ts`), jamais en base, ni export ni cloud.
  L'appli n'en tire RIEN : ni programme, ni charge, ni cible. Les « bases
  candidates » du résumé sont celles du site (Force + explosivité, Prise de
  masse, Perte de poids H/F, Pilates), indicatives pour le coach, et ne
  désignent AUCUN programme de l'appli. Le « max estimé ≈ » du résumé est la
  formule du site (Epley), affichée au coach seulement : elle ne doit jamais
  servir à une charge (règle « aucune formule validée » de MASS FORCE).
  **Orientation — FAIT** (« go brouillon orientation », réponses A à H de
  Guillaume) : `regles-orientation-programmes.md` (VALIDÉ, source de vérité)
  → `data/orientationProgrammes.ts` (relu tableau par tableau par
  `orientationProgrammes.test.ts`, qui rejoue chaque réponse) →
  `engine/orientation.ts`. Encart « Les programmes qui te correspondent » en
  tête de l'écran de fin du bilan, JAMAIS dans le résumé envoyé. Une
  indication : « Voir le programme » ouvre le catalogue, rien ne démarre ni
  ne se verrouille. Toutes les conditions doivent passer, programme
  `disponible` seulement, au plus deux. Orange = aucune suggestion ; rouge
  et hors périmètre = rien. POWER : 5 séances, 5 jours à 60 min, salle, trois
  barres maîtrisées, intermédiaire+. MASS : MASS FORCE en attendant
  HYPERTROPHIE (mention « bientôt disponible »), CONGESTION jamais au départ.
  FEMMES CYCLE 1 : seulement « Femme » (décision de Guillaume, écart assumé
  au « le sexe ne décide jamais » du site, écrit au §5 du `.md`). Perte de
  poids, mobilité, Pilates : aucune suggestion (aucun programme).
- **Nutrition, lot 1 — un objectif en CALORIES suffit** (Guillaume, 23
  novembre). `cibleSaisie` (`data/ciblesNutrition.ts`) : calories dans les
  bornes OBLIGATOIRES, protéines / glucides / lipides FACULTATIFS un par un ;
  une macro absente reste `null`, JAMAIS 0 ; une macro hors bornes rend la
  journée inutilisable. `macrosValides` garde son sens (les 4 chiffres) et ne
  sert plus qu'à la barre de répartition (`macrosPosees`) et au contrôle
  d'écart kcal/macros. Le reste à manger et l'écart de « Mon plan » ne citent
  que les macros posées (`ecartCible`, `phraseReste` : avec les 4 chiffres,
  la phrase d'avant mot pour mot). FICHE : une macro absente s'écrit « - »
  (`C=2400,-,-,-`), JAMAIS une case vide — l'ancienne lecture prenait « »
  pour 0 ; l'ancien format à 4 nombres se relit tel quel. Les deux journées
  restent exigées par la fiche. `engine/caloriesSeules.test.tsx`. Lots 2 et
  3 (écran du choix, mises en place, écran du jour fusionné : maquettes du
  23 novembre) attendent les maquettes de la refonte visuelle.
- **Paliers du test final (S12) en % du 1RM mesuré** (Guillaume, 30
  novembre, « go paliers S12 ») : ils étaient en kilos fixes calés sur ses
  maxima (110 / 115 / 140 / +45), donc faux pour tout le monde sauf lui.
  `PALIERS_S12` (`data/testSessions.ts`, relus dans le §12 du `.md`),
  convertis par `engine/paliersCombine.ts` sur `settings.oneRM` (arrondi
  2,5 kg ; échauffement < maximum et doublons fusionnés ; barre ≥ 20 kg ;
  1er essai ≥ record + 2,5 ; essais croissants de 2,5 au moins). Les %
  redonnent EXACTEMENT ses anciens kilos sur ses maxima (testé : son combine
  ne change pas). Le push press est recalé comme les autres (son maximum est
  mesuré au combine initial). Sans 1RM saisi : les % à l'écran, jamais un
  kilo (`paliersSansMax`). Séance ET écran Combine. Consignes S12 en kilos
  (« 152,5 », « 147,5 kg ») rendues génériques.
  `data/program.test.ts` (§12, tous maxima de 20 à 250 kg).
  **Paliers des tests 1RM : UN protocole en %, combine initial ET final**
  (Guillaume, 30 novembre : « chaque charge de test en %, […] sans trace de
  mon passage »). `PALIERS_1RM` (ex-`PALIERS_S12`) ; `Slot.paliers.base` =
  `'estime'` en S0 (max estimé au parcours d'accueil ou dans Réglages),
  `'mesure'` en S12. Sans max : les % et la phrase qui convient
  (`phraseSansMax`). Plus AUCUN `RAMP_*` en kilos, plus de `MESURES_COMBINE`
  dans le code (l'exemple du §12 est neutre : 100 kg, +20 kg de lest).
  Le §12 « Test initial » suit enfin les six jours du code (lundi → samedi).
  **Fin du combine initial : ses 1RM mesurés deviennent les maxima**
  (`maximaApresCombine`, `maximaDuCombineInitial`) — à « Séance terminée »
  d'un jour de S0 et à « Enregistrer le combine » (phase initiale), JAMAIS
  pendant le test (les paliers bougeraient) ni au combine final. Avant, rien
  ne recopiait : sans retaper ses 1RM dans Réglages, on gardait son
  estimation douze semaines. Parcours d'accueil : « Je les connais déjà »
  (« Deux réglages », 4 décembre). **Champ de charge d'un test 1RM** : un seul champ,
  vide « — » (`chargeTestee`, `measureOf`) — il y avait « PDC » + un second
  champ kg à 0. `db/maximaCombine.test.ts`,
  `components/champChargeTest.test.ts`.
  **RDL S9-11 sans plafond** (« décision perso, adaptée à moi ») : le RPE 7
  borne la charge. **Jump Squat en %** : une haltère par main, 5-7 % du 1RM
  Back Squat chacune, consigne en sensation (« sauter haut, avec une légère
  contrainte ») — plus de « 2 × 6-8 kg » ni « Ne mets pas 40 kg ».
  **S12 calquée sur la S0** (Guillaume, 30 novembre, « go s12 calquée sur
  s0 ») : lundi taper (inchangé), mercredi deadlift, VENDREDI tractions
  lestées PUIS push press (+ speed squat léger), SAMEDI sauts, sprints puis
  squat (`readinessTest` false), DIMANCHE bench + ab wheel, tractions
  strictes et leg raise au max. Règles figées par `getSession.test.ts` :
  efforts de tirage/grip à 48 h au moins, push press à 2 jours au moins du
  bench, push press le même jour que les tractions lestées, après elles.
  Durées : 88 / 75 / 64 min. Le §9 (ligne 12) dit « TEST ven » pour les
  tractions lestées.
- **Plus d'« écart deadlift − squat »** (Guillaume, 30 novembre : « il
  n'appartient qu'à moi et dépendait de mes suggestions de 1RM ») : la carte
  de l'écran Combine, le « vrai critère » du §13, le paragraphe « Pourquoi le
  deadlift a été revu », la puce du §1 et la consigne « Le 130 estimé… » du
  deadlift sont RETIRÉS. Le critère du §13 ne garde que « 1RM qui montent,
  sauts qui stagnent = demi-échec ». `program.test.ts` refuse tout retour
  (« rattrap », « écart deadlift »).
- Le chrono de sprint est un **indicateur de transfert**, pas un objectif :
  aucune séance ne fait sprinter.
- **Quantités alimentaires** : « Mon plan » n'en propose AUCUNE (il
  additionne et affiche l'écart). **Exception décidée par Guillaume (26
  novembre)** : la semaine de repas automatique, pour les programmes sans
  plan propre (voir « Côté utilisateur, lot 2 »), MASS compris depuis le 27
  novembre. Le plan historique n'est pas concerné.
- **FEMMES 8 n'est pas un module, il a ses propres écrans.** L'App aiguille
  tout cycle `femmes8` vers `#/femmes/*` (et renvoie au catalogue un
  `#/femmes/*` sans cycle FEMMES). Ses séances vivent dans `femmesSeances`
  (v23), son niveau et ses deux réponses de sécurité sur la ligne du cycle
  (`cycle.femmes`). **La séance du jour est la première non faite**, pas une
  date : une séance manquée n'est jamais sautée (`avancement.test.ts`).
  `femmesSeances` n'est PAS dans `TABLES_PAR_CYCLE` (la montée v17 tournerait
  sans elle) mais DOIT rester dans `TABLES_DU_CYCLE` de `repo.ts`, sinon un
  cycle FEMMES avec des séances passe pour vierge et peut être supprimé.
  **La séance FEMMES se présente comme celle de POWER** (demande de Guillaume) :
  `SeanceFemmes.tsx` reprend `Session.module.css`, `WarmupSection`, `Stepper`
  et la carte de circuit de POWER — le thème FEMMES repeint le tout. Chaque
  tour se valide sur sa ligne ; `actual` = le plus petit des tours, `kg` = la
  charge du dernier (`tours.ts`), pour que la progression des charges lise les
  mêmes champs qu'avant. Le repos se lance en fin de tour, jamais entre deux
  exercices d'un même tour.
- **Le parcours FEMMES ne s'ouvre PAS comme celui de POWER.** POWER est
  linéaire : chaque étape attend la précédente. FEMMES (4 cycles de 8
  semaines, 4 transitions de 4) suit l'exception de Guillaume : **terminer un
  cycle ouvre la transition qui le suit ET le cycle suivant**. Une transition
  n'ouvre rien. Des tests de `acces.test.ts` figent cette règle.
- **Les transitions seront AU CHOIX — décision de Guillaume, pas encore codée.**
  À chaque étape « Transition » d'un parcours, l'utilisateur choisira UN cycle
  de renfo parmi plusieurs, selon le point faible qu'il veut travailler (par
  exemple dos, ischios, pecs-épaules, fessiers — toujours avec un gros travail
  CORE). Rien n'est imposé. Deux règles tranchées :
  1. **Chaque famille a ses propres renfos** (POWER, MASS, FEMMES) : un
     « renfo fessiers » FEMMES n'est pas celui de POWER.
  2. **Un même renfo peut se refaire** plusieurs fois dans le parcours (« si le
     besoin de continuer à renforcer son dos se fait ressentir »).
  Terminer n'importe lequel des renfos proposés compte comme la transition
  faite. **Ne rien construire avant que Guillaume ait écrit les cycles** : pas
  de lignes « À venir » aux noms provisoires. Les noms ci-dessus sont des
  exemples, pas des titres.
- **MASS : trois programmes, aucun verrou** (décisions de Guillaume, audit MASS
  FORCE). L'ancien « MASS 4 » s'appelle MASS CONGESTION : seul son NOM a changé,
  l'identifiant `mass4` et le contenu sportif sont strictement inchangés.
  MASS 12 est retiré. L'ordre conseillé (hypertrophie → force → congestion) se
  lit au catalogue — numéros + « Ordre conseillé, pas obligatoire » —, jamais
  comme un déverrouillage (`ordreConseille`, pas `deblocage`).
  Décisions déjà prises pour la suite, À NE PAS CODER sans « go » du lot :
  1. **MASS FORCE ne démarre qu'après un combiné** (développé couché, tirage
     vertical, squat, push press). Le combiné n'est jamais imposé à
     CONGESTION.
  2. **Ses références de force sont dans une table À PART** — FAIT (lot 2,
     base v24, `referencesForce`) —, jamais dans `settings.oneRM` (qui pilote
     tout le tableau de POWER). Une ligne = exercice, variante de matériel,
     `direct` (1RM, 1 rep) ou `sous-maximal` (charge × reps BRUTES), date.
     Ajout seul : `db/references.ts` n'a volontairement ni modification ni
     suppression. Pas rattachée à un cycle (hors `TABLES_DU_CYCLE`) : supprimer
     un cycle ne l'emporte jamais. `referenceCourante` (moteur) ne cherche que
     le MÊME exercice et la MÊME variante : aucune conversion de matériel.
     Des tests (`references.test.ts`, moteur et base) figent tout cela.
  3. **Le sous-maximal enregistre ses données brutes** (charge × reps) sans
     estimation : aucune formule n'est validée. Ne pas en inventer.
     L'écran du combiné existe — FAIT (lot 3, `#/evaluation`,
     `EvaluationScreen.tsx`), accessible depuis MASS FORCE au catalogue même
     tant qu'il est « à venir ». Matériels en LISTE FERMÉE
     (`data/combineMass.ts` : barre, Smith, haltères, poulie, machine
     guidée ; décision de Guillaume) ; un matériel hors liste est refusé.
     Chaque test ne propose que les matériels qui lui conviennent (push
     press : Smith ou barre). Le test direct porte la phrase de Guillaume
     (« pour les pratiquants expérimentés, dans des conditions appropriées »)
     et AUCUN critère d'éligibilité inventé.
  4. Les séries fractionnées ne s'implémentent pas avant validation, et
     jamais via `secondReps` (qui veut dire « dégressive » à l'écran).
  5. **MASS FORCE, lot 4a — FAIT, semaine type S1 seulement.** Source :
     `programme-mass-force.md` (§1 tableau, §3 consignes/vigilance), relu case
     par case par `massforce.test.ts`. Module `programmes/massforce/`
     (`semaines: [1]`) : aucune charge, aucun %, aucun champ RPE (« RPE 8 »
     est une consigne). Les 4 mouvements évalués portent « charge libre en
     attendant ». Ouvert ensuite au catalogue (statut `disponible`, S1 seule).
     Chaque option (matériel/variante) est un exercice à part (`mf-…`), donc
     un historique à part ; le choix est fait une fois par cycle
     (`CycleRow.massForce.choix`, passé aux séances par `ctx.choixCycle`).
     **La porte** (`depart.ts`, `PorteMassForce`) : Aujourd'hui, Semaine et
     les séances restent fermés tant que les choix ne sont pas confirmés ET
     que chaque test a une référence AU MATÉRIEL CHOISI (une référence barre
     n'ouvre pas un cycle Smith). Onglet Combiné = `EvaluationScreen` ;
     Progrès = vue `progress-force` depuis le 27 novembre (voir plus bas) ; Nutrition = `nutrition-calcul`
     depuis le 27 novembre (`regles-nutrition-mass.md`). Superset biceps :
     3e rythme `transition` (repos court puis long), le chrono dit
     « Transition → … ». Combiné : bench barre/Smith, plus d'haltères.
     Reste à écrire par Guillaume : S2–S4.
  6. **MASS FORCE, lot 5 — FAIT : fourchettes de charge S1.** Paramètres
     propres à MASS FORCE dans `programmes/massforce/charges.ts`, rangés PAR
     SEMAINE (seule la S1 existe ; une semaine absente n'hérite de rien) et
     par exercice-matériel : bench et tirage vertical 75–82,5 % (les deux
     matériels, chacun sur SON 1RM), squat **75–82,5 % sur les DEUX matériels**
     (30 novembre, « go squat 75–82,5 » ; avant : 70–80 % Smith seulement —
     règle Nuzzo 2023 : 4 × 6 à RPE 8 = 8 répétitions max ≈ 82,5 %), push
     press AUCUNE. Les autres polyarticulaires (incliné haltères, rowing /
     tirage horizontal, supination, fentes) n'ont PAS de test 1RM, décision
     du 30 novembre écrite au §1 du .md : ne pas en proposer. Seul un 1RM **mesuré** (test direct), même exercice et
     même matériel, sert ; le plus récent ; un sous-maximal n'est jamais pris
     pour un 1RM (aucune formule validée). Fourchette sans arrondi. Depuis
     le lot 6, le champ kg s'ouvre sur la charge cible (décision de Guillaume). Affichage `chargeCible` dans `ExerciseCard` (absent
     pour POWER et MASS CONGESTION). `charges.test.ts` fige tout cela.
  7. **MASS FORCE, lot 6 — FAIT : progression S1 → S4** (§1 ter du .md).
     Prescription IDENTIQUE sur 4 semaines (`SEMAINES_FORCE = [1,2,3,4]`) ;
     seule la charge évolue, selon les séances réellement faites
     (`programmes/massforce/progression.ts`, fonctions pures sur les séries
     BRUTES du cycle — jamais `buildHistoryIndex`, dont `completed` veut dire
     « au moins une série »). Fourchettes = couloir : départ au bas, +2,5 %
     après réussite, plafond au haut, −5 % après deux échecs, suspendu au bas.
     Tolérance de 2,5 points (sous-charge = même %). Sans RIR : deux
     réussites au même % avant de monter. Ancre figée à la hausse, baisse
     immédiate. Trois champs FACULTATIFS sur `SetRow` (`pctPrescrit`,
     `kgCible`, `rirSaisi`), non indexés : pas de migration, l'export les
     garde. **Ne jamais réutiliser `actualRpe` pour le RIR** : son sélecteur
     est pré-rempli (une absence deviendrait une valeur) et les écrans
     Progrès en font la moyenne. Complémentaires : `plage` (+2), `fixe` (RPE
     prescrit, superset), `push-press` (RIR ≥ 2) — conseil sans kilos.
     `progression.test.ts` rejoue les anomalies et trois profils.
     Le bouton « Rep ratée » s'affiche sur TOUS les exercices MASS FORCE
     (`signaleEchec`, posé par le module ; POWER : rôle `main` seulement,
     MASS CONGESTION : jamais). Une série ratée = échec pour la progression.
     `repRatee.test.tsx` fige les trois programmes.
     **Mouvement évalué SANS charge cible** (« go règle sans 1RM », 30
     novembre ; §1 ter du .md, validé) : sans 1RM MESURÉ au matériel choisi
     (un sous-maximal ouvre la porte mais ne donne aucun %) ou au squat à la
     barre libre (aucune fourchette jusqu'au 30 novembre : il a désormais la
     sienne), l'appli ne donnait ni charge ni conseil sur le mouvement
     principal. Désormais la règle du push press,
     étendue (`conseilSansCharge`) : complet avec RIR ≥ 2 → augmente ; RIR
     0-1 ou non saisi, séance incomplète → garde ; série manquée deux
     séances de suite → baisse. Aucun kilo, aucun 1RM estimé ; le RIR est
     demandé (`demandeRir`). Un 1RM mesuré rend la main à la fourchette ; une
     charge SUSPENDUE garde son message. Sources citées au .md (Hickmott
     2022, Graham & Cleather 2021, Robinson 2024). Le résumé du catalogue ne
     dit plus « seule la semaine 1 est écrite ». La carte sans fourchette (squat barre libre, push press) dit « Pas de
     fourchette pour ce mouvement : charge au ressenti. » — plus « prescription
     en cours de validation » (Guillaume, « déploie avec la phrase »).
  8. **Le parcours d'accueil et l'écran Aujourd'hui dépendent du programme**
     (régression signalée par Guillaume : MASS FORCE ouvrait le parcours de
     POWER avec ses 1RM de septembre). `OnboardingScreen` (« Deux réglages »
     depuis le 4 décembre) ne montre les maxima que si `reglages.force` ;
     sinon, la date seule (« Un réglage »). Les textes hors séance (combine
     initial, « N semaines bouclées », raccourci Nutrition) passent par
     `programmes/textesCycle.ts`. POWER ne change pas d'un mot — des tests
     (`OnboardingScreen.test.tsx`, `textesCycle.test.ts`) le figent.
  9. **Identité MASS = « SCULPTED » (maquette de Guillaume, 25 novembre)** —
     elle REMPLACE celle du 14 novembre décrite ci-dessous, pour toute la
     famille. Toujours sombre, mais noir chaud (`--bg` #141212), BORDEAUX
     (`--accent` #a5313f, dégradé #a5313f → #561520) à la place du rouge
     vif, blanc chaud, texte « rouge » en vieux rose (`--accent-ink`
     #ee7f8f). Décisions du 14-15 novembre RENVERSÉES, ne pas y revenir :
     plus AUCUN « // » ; « MASS » est une étiquette devant la date de
     l'Accueil (« MASS · mercredi 18 novembre »), le nom du cycle est le
     grand titre ; le trait est court et COLLÉ au sous-titre (sauf Semaine
     et Combiné) ; titres blanc chaud (`--mass-argent` n'est plus argenté) ;
     Semaine : UNE CARTE PAR SÉANCE ; numéros « Au programme » en chiffres
     vieux rose ; Nutrition : un trait bordeaux par principe. Les PHOTOS
     des bandeaux restent celles en place (« les bandeaux sont déjà bons ») :
     un `filter` CSS accorde leur teinte et leur lumière, aucun fichier
     nouveau. Boutons toujours en italique (maquette), menu ivoire inchangé.
     Plus de rouge vif en dur : tout passe par les jetons `--mass-*`
     (`themeMass.test.ts` le refuse, comme le « // »). Essais NON retenus,
     à ne pas ressortir : FORGE, ivoire et rouge, ivoire-chocolat-champagne,
     bandeaux bronze. Ce qui suit décrit l'ANCIENNE identité (dimensions et
     confinement toujours valables, couleurs et « // » périmés) :
     **Maquettes sombres de Guillaume (14 novembre)**, pour
     toute la famille (FORCE et CONGESTION) : `[data-theme='mass']` presque
     noir et rouge, « // » rouge après les titres, semaine choisie rouge.
     Elle REMPLACE la palette claire ardoise (décision antérieure, renversée
     par Guillaume). Contrastes mesurés par `styles/themeMass.test.ts`.
     **Photos d'en-tête MASS — FAIT** : quatre photos fournies par Guillaume
     (885 px de large, pas agrandies), une par écran
     (`HABILLAGE.mass.entetes` : athlète → Accueil, disque → Semaine, salle →
     Séance, disques → Combiné). Sujet à droite, voile horizontal à gauche
     sous le titre. **L'en-tête de l'Accueil MASS est PERMANENT** (décision
     de Guillaume) : « MASS // » argent, nom exact du cycle (MASS FORCE ou
     MASS CONGESTION, lu au catalogue), « Semaine X / Y ». L'état du jour
     (« Ça commence bientôt », nom de séance, « Repos ») descend sous
     l'en-tête, en petit (`.titreJour`). POWER et FEMMES : rien ne change —
     `data/enteteMass.test.tsx` le fige.
     **Écrans Semaine et Combiné MASS — FAIT**, transcrits des références
     iPhone de Guillaume (mesurées : 1 px de référence = 1,336 px CSS pour
     Semaine, × 0,473 pour le Combiné). Titres en vrai italique extra-gras
     (famille `Barlow Mass` dans `fonts.css` : même fichier que l'italique
     800 de FEMMES, zéro octet de plus) et en argent. Semaine : variante
     `argent` de `ScreenHeader`, sans « // ». Combiné : « MASS FORCE » est
     une ÉTIQUETTE dans le cycle (pas de bouton retour : on navigue par les
     onglets), trois encadrés à icône (haltère ajoutée à `Icon.tsx`).
     Écarts VOULUS aux références, à ne pas « corriger » : boutons, curseurs
     et date gardent 48 px (`--tap`), « Enregistrer le test » reste.
     `screens/combineMass.test.tsx` fige l'étiquette et la variante.
     **Écran Séance MASS — FAIT** (référence × 0,473), pour FORCE et
     CONGESTION. Tout le bloc « SÉANCE MASS » de `Session.module.css` est
     préfixé `:global([data-theme='mass']) .ecranSeance` : ces classes sont
     partagées avec la séance POWER, la séance FEMMES et le COMBINÉ MASS (une
     première version les repeignait aussi). `screens/seanceMass.test.ts`
     refuse tout sélecteur non confiné. Pas de trait sous le titre de séance ;
     « DUR » (et toute intensité MASS) en bord rouge. Écarts voulus : curseurs
     et bouton de fiche à 48 px, zone du retour qui mord de 12 px sur la
     barre d'état, photo de fiche inchangée (pas de fichier fourni).
     **Harmonisation de toute la famille MASS — FAIT** (lots B à E, audit
     validé par Guillaume). Les valeurs validées vivent dans des jetons
     `--mass-*` sur `:root` (`tokens.css`) : les réutiliser, n'en inventer
     aucune. En-têtes sans photo : compacts, sans le décor de POWER, titre
     argent. Cartes, boutons, champs, sélecteurs, panneaux de séance, barre
     de repos : tous en jetons MASS. Décisions de Guillaume : le « // » reste
     partout sauf sur Semaine ; le VERT reste pour « fait » (séance, série,
     interrupteur, fin de repos) ; le premier lancement MASS n'a pas de
     photo (le stade est à POWER). Chaque règle MASS d'un fichier partagé
     avec POWER est sous `:global([data-theme='mass'])` — trois tests de
     confinement (`enteteMassCss`, `confinementMass`, `seanceMass`) le
     vérifient. Photo de Semaine calée à DROITE (à gauche, un iPhone de
     430 px montrait une bande noire).
     **Fiches de MASS FORCE — COMPLÈTES : 28 exercices sur 28.** Table
     propre `programmes/massforce/fiches.ts` : 10 planches de MASS CONGESTION
     au même geste et au même matériel, 2 rattachements décidés par
     Guillaume (leg curl → leg curl allongé ; élévations frontales →
     alternées), 16 planches générées par Guillaume pour MASS FORCE, fond
     BLANC (décision de Guillaume pour toute la bibliothèque MASS), avatar
     MASS. Jamais un `power12-*`. MASS CONGESTION garde sa table
     (`mass4/fiches.ts`), inchangée. Les pièges de l'audit ont LEUR planche —
     ne jamais leur rattacher la voisine : tirage horizontal large ≠ prise
     serrée, push press ≠ développé militaire, incliné haltères ≠ incliné
     Smith. Toute planche fournie se vérifie (geste, matériel, muscles,
     cohérence avec la prescription) avant intégration : le curl et
     l'extension triceps ont été refaits pour des muscles ou un tempo faux.
     Le fond du bloc fiche (exercice sans fiche) de MASS FORCE est la salle
     MASS (`massSalle`, `ambianceFicheDe`). `massforce/fiches.test.ts`.
     **Bandeaux du 14 novembre — FAIT.** Sept images de Guillaume (3:1,
     ramenées à 1200/640 px). POWER : Nutrition (`nutritionPower`), Combine
     (`combinePower`, logo de chaussure effacé du fichier), Semaine
     (`semainePower`) ; leur voile est allégé (règle `data-visuel` de
     `ScreenHeader.module.css`), les autres en-têtes POWER ne changent pas.
     MASS (famille, `HABILLAGE.mass.entetes`) : nutrition, progres, mesures,
     reglages — aussi sur les onglets « à venir » de MASS FORCE. Jamais une
     image d'une famille chez l'autre : `data/bandeaux.test.ts`. `ballon` et
     `casque` supprimés (plus utilisés) ; `stade` reste (Aujourd'hui).
     Séance et Combiné MASS : le contenu commence SOUS la barre d'état
     (`--haut-ecran + 10px`), la photo reste dessous ; le rebond iOS est
     bloqué sur `html[data-theme='mass']` (bande vide sous l'heure, vidéo de
     Guillaume du 15 novembre).
     **Retours du 15 novembre** (`ScreenHeader.module.css`, thème MASS) :
     UN seul trait rouge sous les titres MASS, celui de Semaine et du
     Combiné (court, qui s'éteint) — plus de ligne de sous-titre entre deux
     traits ; le sous-titre reste dessous. Le voile du titre des bandeaux naît
     en fondu dans les 40 px au-dessus du texte (sinon arête nette, « film
     noir ») ; contraste des titres mesuré ≥ 3,5:1. Accueil : la photo de
     l'athlète commence SOUS la barre d'état (sa tête est en haut du fichier,
     elle passait sous l'heure). La Séance MASS n'a toujours pas de trait.
- **MASS CONGESTION : consignes d'exécution EN TÊTE de carte** (Guillaume, 27
  novembre : « c'est la bonne exécution des consignes qui fait que le
  programme est bon […] il ne se voit pas assez »). Encadré « Consignes
  d'exécution » toujours visible, entre le travail et les séries
  (`ExerciseDef.consignesEnAvant`, rempli par `consignesEnAvant()` de
  `programmes/mass4/module.ts`) : la technique de la ligne (sauf séries
  droites), puis la consigne du mouvement, MOT POUR MOT ; une consigne qui
  répète la technique (les deux dégressives) n'est dite qu'une fois. Le
  tiroir « Consignes » ne répète pas l'encadré et disparaît s'il n'a plus
  rien ; la 4e série facultative y reste (ce n'est pas une exécution).
  Style fort dans le bloc « SÉANCE MASS » de `Session.module.css` (bord
  `--mass-rouge` 2 px, filet gauche 6 px, halo, titre `--accent-ink`).
  **Variante C, « go C »** (planche de 3, 27 novembre) : la technique est
  une FRISE (`etapesExecution`, `etapesExecution()` du module) — « trois
  séries » coupée devant chaque « Série n : », une étape par série, celle
  EN COURS allumée (« Série n — maintenant », `aria-current`), les faites
  cochées en vert (« — faite ») ; dégressives coupées devant « puis
  aussitôt », deux temps identiques à chaque série, rien d'allumé. Texte
  COUPÉ, jamais réécrit (le test le recolle au caractère près). Séries
  droites et superset : encadré simple. Variantes non retenues : A (frise
  fixe), B (onglets, phrases coupées aux virgules).
  POWER et MASS FORCE inchangés. `components/consignesEnAvant.test.tsx`.
- **Séance : pastille « Bloc » et barre d'avancement** (iPhone de Guillaume,
  14 décembre). L'écran lit `session.blockName` (le nom donné par le
  programme), plus `BLOCKS[session.block]` : « Bloc Accumulation » (POWER)
  s'affichait sous MASS CONGESTION et à la place du libellé d'un programme
  importé. MASS CONGESTION n'a PAS de blocs : `sansBloc: true` (comme MASS
  FORCE). Sous MASS, la règle grise `.avancementPas` écrasait le vert : les
  barres ne se remplissaient jamais ; `.avancementFait` / `.avancementEnCours`
  ont leur règle MASS de même force. `screens/enteteSeanceBlocBarre.test.ts`.
- **MASS CONGESTION : 1 min entre les séries du gainage debout**
  (Guillaume, 14 décembre, « on part sur 1 min ») : le document n'en donnait
  aucun, l'appli mettait 0 s et aucun chrono ne partait. Choix de Guillaume,
  écrit comme tel dans `mass4/seances.ts`. Lundi : 57 → 59 min. Un test
  refuse toute ligne hors superset sans repos. `mass4/reposGainage.test.ts`.
- **Barre du repos remontée au milieu de l'écran après le clavier**
  (iPhone de Guillaume, 15 décembre). Le contournement iOS
  (`state/useViewportOffset.ts`, `--vv-offset`) remontait les barres du bas
  de la hauteur du clavier (≈ 240 px) dès qu'un champ s'ouvrait (« Remarque
  de séance »), et iOS ne signalant pas toujours la fermeture, la barre
  restait au milieu. Désormais : AUCUN décalage pendant une saisie
  (`champEnSaisie` : textarea, input texte/nombre, contenteditable ; pas les
  boutons, cases, curseurs), relecture au focus/défocus puis à 150, 400 et
  800 ms (`RELECTURES_CLAVIER_MS`), et au défilement de la fenêtre.
  Chromium ne reproduit pas le clavier iOS : vérifié par les tests seulement.
- **MASS FORCE : l'onglet Progrès** (audit POWER/MASS du 27 novembre, « go
  code progrès FORCE », maquette validée). Vue `progress-force`
  (`screens/massforce/ProgresForce.tsx`), moteur pur
  `programmes/massforce/progres.ts` : une carte par mouvement du combiné
  (développé couché, tirage vertical, squat, push press), au matériel choisi.
  Référence la plus récente (1RM mesuré + date, ou « test sous-maximal :
  60 kg × 8 »), cible de la prochaine séance = `chargePour` sur la semaine qui
  suit la dernière séance FAITE (le test la compare au kilo à celle de la
  séance), graphique (bande = fourchette, un point par séance en % de l'ancre,
  vert réussie / rouge échec, jugé par `classer`), liste des séances. Rien
  d'inventé : sans 1RM mesuré, pas de % (« un test direct au combiné
  l'ouvrira ») ; push press et squat barre sans fourchette = charges réelles
  seulement. `programmes/massforce/progres.test.tsx`.
- **FEMMES 8, phase 2 : la confirmée rejoint l'intermédiaire, et c'est voulu.**
  La grille donne 4 tours fixes à la confirmée tandis que l'intermédiaire y
  monte de 3 à 4 : en semaine 5 les deux séances sont identiques. Le
  comportement a été montré à Guillaume avec son correctif (5 tours, comme la
  phase 3) ; il a tranché pour 4. La phase 2 est une construction commune,
  c'est la phase 3 qui sépare les niveaux — 3, 4 et 5 tours. Un test de
  `niveaux.test.ts` fige cette décision : s'il tombe, c'est qu'un chiffre a
  bougé par mégarde, pas qu'il faut « réparer » la grille.
