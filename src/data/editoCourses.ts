/**
 * L'édito « estimer le prix de sa semaine » (`regles-courses.md` §5), mot
 * pour mot. Aucune logique : le test compare chaque phrase au .md.
 *
 * MAJK ne connaît aucun prix et ne nomme ni magasin, ni site, ni assistant.
 */
export const EDITO_PRIX = {
  titre: 'Combien va coûter ta semaine de courses ?',
  etapes: [
    'Choisis tes repas de la semaine le plus précisément possible, jour par jour : la liste de courses se calcule sur eux. Un repas changé après coup change la liste.',
    'Ouvre « Ma liste de courses » et touche « Copier la liste ».',
    'Colle-la dans l’assistant IA de ton choix et demande-lui une estimation du prix, ou refais-la sur le site de ton magasin : le total du panier est le vrai prix.',
  ],
  prudence:
    'MAJK ne connaît aucun prix. L’estimation d’un assistant reste approximative : les prix changent d’un magasin et d’une région à l’autre.',
  bouton: 'Ouvrir ma liste de courses',
} as const;
