/**
 * Le premier lancement — transcription de `regles-premier-lancement.md`
 * (VALIDÉ par Guillaume le 4 décembre). Les textes s'affichent mot pour mot ;
 * `engine/premierLancement.test.ts` relit le .md. Aucune logique ici.
 */

/** §2 — l'écran « Bienvenue ». */
export const BIENVENUE = {
  promesses: [
    {
      titre: 'Un programme écrit séance par séance',
      texte: 'Tes charges sont calculées pour toi, semaine après semaine.',
    },
    {
      titre: 'Une séance guidée du début à la fin',
      texte: 'Chrono de repos, consignes et fiches techniques.',
    },
    {
      titre: 'Tes repas calculés, tes progrès chiffrés',
      texte: 'Tout reste sur ton téléphone. Aucun compte à créer.',
    },
  ],
  bouton: 'Trouver mon programme',
  duree: '2 min',
  lien: 'Je sais déjà ce que je veux',
} as const;

export type IdQuestion = 'objectif' | 'sexe' | 'niveau' | 'seances' | 'duree' | 'lieu';

export interface QuestionCourte {
  id: IdQuestion;
  titre: string;
  reponses: readonly string[];
}

/** §3 — les six questions à réponse unique, dans l'ordre (la 7e : §4). */
export const QUESTIONS: readonly QuestionCourte[] = [
  {
    id: 'objectif',
    titre: 'Ton objectif',
    reponses: [
      'Devenir plus fort et plus explosif',
      'Prendre du muscle',
      'Me renforcer, reprendre le sport',
      'Perdre du poids',
      "J'ai déjà mon programme",
    ],
  },
  {
    id: 'sexe',
    titre: 'Tu es',
    reponses: ['Une femme', 'Un homme', 'Je préfère ne pas répondre'],
  },
  {
    id: 'niveau',
    titre: 'Ton niveau',
    reponses: ["Je n'ai jamais pratiqué", "Débutant (moins d'1 an)", 'Intermédiaire', 'Confirmé'],
  },
  {
    id: 'seances',
    titre: 'Tes séances par semaine',
    reponses: ['2 ou moins', '3', '4', '5 ou plus'],
  },
  {
    id: 'duree',
    titre: "La durée d'une séance",
    reponses: ['20 à 45 minutes', '45 à 60 minutes', '60 minutes ou plus'],
  },
  {
    id: 'lieu',
    titre: "Où tu t'entraînes",
    reponses: ['En salle', 'À la maison', 'Les deux'],
  },
];

/** §3 — nombre de questions annoncé en bas d'écran (les six + la sécurité). */
export const NOMBRE_DE_QUESTIONS = 7;
export const PIED_DE_QUESTION = 'rien n’est envoyé';

/** §3 — la question en plus, seulement si POWER peut correspondre. */
export const QUESTION_BARRES = {
  texte: 'Maîtrises-tu le squat, le développé couché et le soulevé de terre à la barre ?',
  oui: 'Oui',
  non: 'Pas encore',
} as const;

/** §4 — la question de sécurité (plusieurs cases, jamais enregistrée). */
export const SECURITE = {
  titre: 'Pour ta sécurité',
  phrase: 'Es-tu dans l’une de ces situations ? Coche tout ce qui te concerne.',
  situations: [
    'Une douleur ou une blessure en cours',
    'Un problème de santé suivi par un médecin (cœur, tension, diabète…)',
    'Enceinte, ou accouchement récent',
    'Moins de 18 ans',
  ],
  aucune: 'Aucune de ces situations',
  titreArret: 'Demande d’abord l’avis d’un professionnel de santé.',
  texteArret:
    'Ta situation mérite un regard médical avant de commencer un programme d’entraînement. Tu peux consulter les programmes, mais MAJK ne t’en recommande aucun.',
  boutonArret: 'Voir les programmes',
} as const;

/** §5 — l'écran « Ton programme ». */
export const RESULTAT = {
  commencer: 'Commencer ce programme',
  autres: 'Voir les autres programmes',
  autrePossibilite: 'Autre possibilité',
  massBientot: 'MASS HYPERTROPHIE, le point de départ conseillé, arrive bientôt.',
  aucunTitre: 'Aucun programme de MAJK ne correspond exactement à tes réponses pour l’instant.',
  aucunTexte: 'Tu peux parcourir tous les programmes, ou suivre le tien dans ME, MYSELF & I.',
  voirProgrammes: 'Voir les programmes',
  importer: 'Importer mon programme',
  poidsTitre: 'MAJK n’a pas encore de programme de perte de poids.',
  poidsTexte: 'Il est en préparation. En attendant, tu peux parcourir les programmes existants.',
} as const;
