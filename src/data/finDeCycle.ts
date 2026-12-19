/**
 * Les textes de la fin de cycle (`regles-fin-de-cycle.md` §6, lot 1 VALIDÉ le
 * 19 décembre), mot pour mot. Aucune logique ici ; un test relit le .md.
 */
export const TEXTES_FIN_DE_CYCLE = {
  pastille: 'Cycle terminé',
  bravo: 'Bravo.',
  semainesBouclees: 'semaines bouclées.',
  semaineBouclee: 'semaine bouclée.',
  suite: 'Voici ce que tu as fait, et ce que ça a donné.',

  rubriqueChiffres: 'Ton cycle en chiffres',
  seancesFaites: 'séances faites',
  recordsBattus: 'records battus',
  recordBattu: 'record battu',
  soulevees: 'soulevées en tout',
  aucuneCharge: 'aucune série chargée',

  rubriquePerfs: 'Tes perfs : avant · après',
  repere:
    'Combine initial contre semaine 12. La cible est la progression visée par le programme : un repère, jamais une note.',
  sansS12:
    'Aucune mesure de la semaine 12 : pas d’avant · après à lire. Les tests du combine final se saisissent dans l’onglet Combine.',
  nonMesures: 'Non mesurés :',

  rubriqueAxe: 'Ton axe d’amélioration',
  rubriqueAxes: 'Tes axes d’amélioration',
  sousLaCible: 'sous la cible',

  rubriqueSuite: 'Et maintenant',
  prochainProgramme: 'Choisir mon prochain programme',
  partager: 'Partager mon avant · après',
  mesExercices: 'Mes exercices du prochain cycle',
  toutMonProgres: 'Voir tout mon progrès',
  autreProgramme:
    'Ces écrans sont ceux de ce programme : les ouvrir en refait le programme affiché. Tu reviens à un autre par Programmes.',

  arriveAuBout: 'est arrivé au bout de ses',
  arriveAuBoutUne: 'est arrivé au bout de sa semaine.',
  clore: 'Clore ce cycle et voir mon bilan',
  confirmer:
    'Clore ce cycle ? Il passe dans tes cycles terminés. Rien n’est effacé : tes séances et tes charges restent.',
  ouiClore: 'Oui, clore ce cycle',
  pasMaintenant: 'Pas maintenant',

  // §1.3 et §2 — arrivé au bout sans remplir les conditions.
  pourTerminer: 'Pour terminer ce programme :',
  seancesFaitesSur: 'séances faites sur',
  seanceFaiteSur: 'séance faite sur',
  ilEnFaut: 'il en faut',
  combineAMesurer: 'Combine final à mesurer :',
  ouSaisir: 'Les tests se saisissent dans l’onglet Combine.',
  seancesOuvertes: 'Tes séances restent ouvertes : tu peux encore les faire, même en retard.',
  ouvrirProgramme: 'Ouvrir ce programme',
  arreter: 'Arrêter ce cycle',
  confirmerArret:
    'Arrêter ce cycle ? Il passe dans tes cycles arrêtés, sans bilan de fin. Rien n’est effacé : tes séances et tes charges restent.',
  ouiArreter: 'Oui, arrêter ce cycle',
  arrete: 'Arrêté',
  carteArrete: 'Cycle arrêté',
  calendrierTermine: 'Calendrier terminé',

  termine: 'Terminé',
  voirMonBilan: 'Voir mon bilan',
  etMaintenant: 'Et maintenant ?',
  choisisTonProchain: 'Choisis ton prochain programme',
  carteAujourdhui: 'Cycle terminé',
  carteAujourdhuiSous: 'Ce que tu as fait, et ce que ça a donné.',
  introuvable: 'Ce cycle n’a pas de bilan de fin.',
} as const;

/** §1.1 — la part des séances du programme qu'il faut avoir faites, en %. */
export const PART_MINIMALE_DES_SEANCES = 80;

/** §1.1 — les programmes qui ont un combine en dernière semaine. */
export const PROGRAMMES_A_COMBINE_FINAL: readonly string[] = ['power12'];

/** §4.3 — la plus grande des deux mesures tient cette part de la barre. */
export const PART_DE_LA_BARRE = 80;

/**
 * « Ta progression » et LADIES (`regles-fin-de-cycle.md` §8.5, lot 2 VALIDÉ le
 * 19 décembre), mot pour mot.
 */
export const TEXTES_PROGRESSION = {
  rubrique: 'Ta progression',
  semaine: 'sem.',
  exercicesCompares: 'exercices comparés :',
  exerciceCompare: 'exercice comparé :',
  enHausse: 'en hausse',
  stables: 'stables',
  stable: 'stable',
  enBaisse: 'en baisse',
  voirLesAutres: 'Voir les N autres exercices',
  voirLAutre: 'Voir l’autre exercice',
  replier: 'Replier',
  repere:
    'La meilleure série de ta première séance contre celle de ta dernière, exercice par exercice. Les tenues ne sont pas comparées.',
  repereLadies:
    'Le meilleur tour de ta première séance contre celui de ta dernière, exercice par exercice. Le gainage n’est pas comparé.',
  toutStable: 'Tes charges et tes répétitions sont les mêmes au début et à la fin du cycle.',
  rienAComparer: 'Aucun exercice fait dans deux séances de ce cycle : rien à comparer.',
  ladiesNonFaites:
    'Tes séances « non faites » restent ouvertes : tu peux encore les faire depuis Semaine.',
  ladiesArrete: 'Ce cycle est arrêté. Tes séances et tes charges restent dans Progrès.',
} as const;

/** §8.2 — les lignes montrées d'office : six au plus. */
export const LIGNES_VISIBLES = 6;
