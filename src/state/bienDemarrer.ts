/**
 * La carte « Bien démarrer » a-t-elle déjà été terminée ?
 * (`regles-premier-lancement.md` §7 : « elle ne revient pas ».)
 *
 * En `localStorage`, jamais en base : ce n'est pas une donnée d'entraînement,
 * et restaurer une sauvegarde ne doit pas la rejouer.
 */
const CLE = 'majk.bienDemarrer.termine';

export function bienDemarrerTermine(): boolean {
  try {
    return window.localStorage.getItem(CLE) === '1';
  } catch {
    // Stockage refusé : mieux vaut pas de carte qu'une carte qui ne part jamais.
    return true;
  }
}

export function noterBienDemarrerTermine(): void {
  try {
    window.localStorage.setItem(CLE, '1');
  } catch {
    /* rien à faire */
  }
}
