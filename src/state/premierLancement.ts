/**
 * Le premier lancement a-t-il déjà été vu ou passé ?
 * (`regles-premier-lancement.md` §1.)
 *
 * Noté en `localStorage`, jamais en base ni dans l'export : restaurer une
 * sauvegarde ne doit pas le rejouer, et il ne décrit pas un entraînement.
 * Les RÉPONSES, elles, ne sont rangées nulle part.
 */
const CLE = 'majk.premierLancement.vu';

export function premierLancementVu(): boolean {
  try {
    return window.localStorage.getItem(CLE) === '1';
  } catch {
    // Stockage refusé : on ne le remontre pas à chaque ouverture.
    return true;
  }
}

export function noterPremierLancementVu(): void {
  try {
    window.localStorage.setItem(CLE, '1');
  } catch {
    /* rien à faire */
  }
}
