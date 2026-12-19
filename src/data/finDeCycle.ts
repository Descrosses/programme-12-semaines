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

  termine: 'Terminé',
  voirMonBilan: 'Voir mon bilan',
  etMaintenant: 'Et maintenant ?',
  choisisTonProchain: 'Choisis ton prochain programme',
  carteAujourdhui: 'Cycle terminé',
  carteAujourdhuiSous: 'Ce que tu as fait, et ce que ça a donné.',
  introuvable: 'Ce cycle n’a pas de bilan de fin.',
} as const;

/** §4.3 — la plus grande des deux mesures tient cette part de la barre. */
export const PART_DE_LA_BARRE = 80;
