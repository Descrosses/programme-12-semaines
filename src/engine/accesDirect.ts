/**
 * L'accès direct à un programme (Guillaume, 19 décembre, « go » sur les
 * maquettes « accès direct »).
 *
 * La règle : **le bouton du programme est au premier niveau, l'explication
 * reste un toucher derrière.** Avant, il fallait quatre touchers depuis
 * l'Accueil (tuile, « Voir les programmes », ligne, bouton) ; il en faut deux.
 *
 * - Sur la carte retournée d'une famille (Accueil) : un bouton par programme
 *   qu'on peut ouvrir tout de suite, celui qu'on SUIT en premier.
 * - Sur la ligne d'un programme (catalogue) : son bouton, sans déplier.
 *
 * Ce module ne fait que DIRE quoi proposer ; il n'écrit rien en base. Le
 * geste lui-même reste celui du catalogue (`commencerProgramme`, `App.tsx`).
 */

import type { Famille, ProgrammeDefinition } from '../data/catalogue';
import type { CycleRow } from '../db/db';

/** Ce que l'utilisateur peut faire d'un programme, ici et maintenant. */
export type ActionProgramme = 'reprendre' | 'commencer' | 'recommencer' | 'aucune';

/**
 * Un cycle qu'on peut reprendre : en cours ou prévu. Un cycle terminé, ou
 * ARRÊTÉ (« Recommencer à zéro », 1er décembre), ne se reprend pas.
 */
export const cycleOuvert = (c: CycleRow) => c.statut === 'en-cours' || c.statut === 'prevu';

export function actionPour(programme: ProgrammeDefinition, cycles: CycleRow[]): ActionProgramme {
  if (programme.statut !== 'disponible') return 'aucune';
  const siens = cycles.filter((c) => c.programmeId === programme.id);
  if (siens.some(cycleOuvert)) return 'reprendre';
  return siens.length === 0 ? 'commencer' : 'recommencer';
}

/** Le mot du bouton posé sur la LIGNE d'un programme, au catalogue. */
export const LIBELLE_LIGNE: Record<ActionProgramme, string> = {
  reprendre: 'Reprendre',
  commencer: 'Commencer',
  recommencer: 'Recommencer',
  aucune: '',
};

/**
 * Deux boutons au plus sur la carte retournée : au-delà, la barre du bas
 * mangerait l'explication. Les autres programmes restent au catalogue, par le
 * lien du dessous.
 */
export const BOUTONS_AU_PLUS = 2;

export interface BoutonDirect {
  programme: ProgrammeDefinition;
  /**
   * Jamais « recommencer » : ouvrir un cycle neuf sur un programme déjà fait
   * se CONFIRME, et la confirmation vit au catalogue.
   */
  action: 'reprendre' | 'commencer';
  /** « Reprendre MASS CONGESTION », « Commencer POWER CYCLE 1 ». */
  texte: string;
}

/**
 * Les boutons de la carte retournée : les programmes qu'on SUIT d'abord, puis
 * ceux qu'on peut commencer, chacun dans l'ordre du catalogue.
 */
export function boutonsDirects(
  programmes: readonly ProgrammeDefinition[],
  cycles: CycleRow[],
): BoutonDirect[] {
  const de = (action: 'reprendre' | 'commencer'): BoutonDirect[] =>
    programmes
      .filter((p) => actionPour(p, cycles) === action)
      .map((p) => ({ programme: p, action, texte: `${LIBELLE_LIGNE[action]} ${p.nom}` }));
  return [...de('reprendre'), ...de('commencer')].slice(0, BOUTONS_AU_PLUS);
}

/**
 * Le lien discret sous les boutons : il mène au catalogue, sur la famille —
 * prérequis, matériel, étapes à venir. Le nombre est celui des programmes de
 * la famille, compté, jamais écrit à la main.
 */
export function lienDuCatalogue(
  famille: Famille,
  programmes: readonly ProgrammeDefinition[],
): string {
  if (famille.id === 'perso') return 'Importer ou gérer mes programmes';
  const n = String(programmes.length);
  return programmes.some((p) => p.deblocage !== undefined)
    ? `Tout le parcours ${famille.nom} · ${n} étapes`
    : `Tout le détail de ${famille.nom} · ${n} programmes`;
}
