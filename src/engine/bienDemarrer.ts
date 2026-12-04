/**
 * La carte « Bien démarrer » : ce qui est coché, et quand elle s'efface
 * (`regles-premier-lancement.md` §7). Fonctions pures : les faits viennent de
 * l'écran, qui les lit en base et sur le téléphone.
 */

import { ETAPES_BIEN_DEMARRER, type EtapeBienDemarrer, type IdEtape } from '../data/bienDemarrer';

/** Ce que le téléphone sait, étape par étape. */
export type FaitsBienDemarrer = Record<IdEtape, boolean>;

export interface CarteBienDemarrer {
  etapes: (EtapeBienDemarrer & { faite: boolean })[];
  faites: number;
  total: number;
  /** Les trois étapes sont cochées : la carte s'efface, pour de bon. */
  terminee: boolean;
}

export function carteBienDemarrer(faits: FaitsBienDemarrer): CarteBienDemarrer {
  const etapes = ETAPES_BIEN_DEMARRER.map((e) => ({ ...e, faite: faits[e.id] }));
  const faites = etapes.filter((e) => e.faite).length;
  return { etapes, faites, total: etapes.length, terminee: faites === etapes.length };
}

/**
 * Faut-il montrer la carte ? Un programme démarré, la carte jamais terminée
 * (`dejaTerminee` : noté sur le téléphone), et au moins une étape à faire.
 */
export function montrerBienDemarrer(input: {
  programmeDemarre: boolean;
  dejaTerminee: boolean;
  faits: FaitsBienDemarrer;
}): boolean {
  if (!input.programmeDemarre || input.dejaTerminee) return false;
  return !carteBienDemarrer(input.faits).terminee;
}

/**
 * Une sauvegarde a-t-elle été faite ? Un export sur cet appareil, ou une
 * sauvegarde en ligne RÉUSSIE (un compte branché sans envoi ne protège rien).
 */
export function sauvegardeFaite(input: {
  dernierExport: string | null;
  derniereReussiteEnLigne: string | null;
}): boolean {
  return input.dernierExport !== null || input.derniereReussiteEnLigne !== null;
}
