/**
 * Les deux cas où MAJK ne propose AUCUN chiffre de nutrition — transcription
 * du §8 de `regles-premier-lancement.md` (VALIDÉ le 4 décembre).
 *
 * Avant, ces écrans renvoyaient vers Guillaume (« Ta cible sera posée par
 * Guillaume »). L'utilisateur est autonome : l'appli dit qu'elle ne propose
 * rien et oriente vers un professionnel de santé, sans jamais donner de
 * chiffre ni de raison détaillée (§6 de `regles-cibles-nutrition.md`).
 *
 * « Dans ta situation… automatique » (Guillaume, « go reformulation ») : la
 * première version, « MAJK ne te propose pas de cible », lue seule, laissait
 * croire que l'appli ne calcule jamais rien. C'est une EXCEPTION, et la
 * phrase le dit.
 */
export const AVIS_PROFESSIONNEL = {
  /** Fin du questionnaire nutrition : exclusion ou plancher. */
  cibleTitre: 'Dans ta situation, MAJK ne calcule pas de cible automatique.',
  cibleTexte: 'Demande l’avis d’un professionnel de santé (médecin ou diététicien).',
  /** Point des 2 semaines : la nouvelle cible passerait sous un plancher. */
  pointTitre: 'MAJK ne descend pas plus bas.',
  pointTexte: 'Pour aller plus loin, demande l’avis d’un professionnel de santé.',
} as const;
