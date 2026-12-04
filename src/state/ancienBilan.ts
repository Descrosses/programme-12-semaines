/**
 * Le bilan sportif long est retiré de l'appli (Guillaume, 4 décembre).
 *
 * Ses réponses — dont des informations de santé — restaient sur le téléphone,
 * en `localStorage`, sans plus aucun écran pour les relire ni les effacer.
 * On les efface donc au lancement. Rien d'autre ne les lisait.
 */
const CLE = 'p12s:questionnaire-bilan-sportif';

export function effacerAncienBilan(): void {
  try {
    window.localStorage.removeItem(CLE);
  } catch {
    /* stockage refusé : il n'y a rien à effacer */
  }
}
