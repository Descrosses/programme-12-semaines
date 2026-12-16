/**
 * Saisie de la charge réellement soulevée, sur TOUS les exercices.
 *
 * Le programme chiffre une charge pour une partie des mouvements seulement.
 * Pour les autres — poulies, poids du corps, portés — l'appli n'avait aucun
 * endroit où noter ce qui a été fait. Un ab wheel lesté de 10 kg, des tractions
 * strictes à +5 kg, une poulie à 27 kg : rien ne se retrouvait dans
 * l'historique, donc rien ne pouvait alimenter §11.
 *
 * Ce module porte les deux décisions, hors de React, pour qu'elles soient
 * testables : quel champ proposer, et comment lire ce qui est tapé.
 *
 * Il ne touche PAS au plan. La ligne en gros continue d'afficher la charge
 * planifiée du .md ; ce qui est saisi ici est la charge réelle de la série.
 */

import type { ResolvedExercise } from './getSession';
import type { LoadShape } from './loadResolver';
import { parseNombre } from './numberEntry';

/** Bornes et précision de la saisie, communes au clavier et aux boutons. */
export const KG_MIN = 0;
export const KG_MAX = 300;
/** Une décimale : les disques descendent à 1,25 kg, pas en dessous. */
export const KG_DECIMALES = 1;

/**
 * Pas des boutons +/−.
 *
 * 2,5 kg sur une barre, c'est le plus petit disque de chaque côté. Partout
 * ailleurs — haltères, poulies, lest de ceinture — l'incrément réel est plus
 * fin, et forcer 2,5 empêcherait de noter la charge qu'on a vraiment mise.
 */
export function stepForShape(shape: LoadShape): number {
  return shape === 'barbell' ? 2.5 : 1;
}

/**
 * Ce que le champ affiche tant que rien n'est saisi.
 *
 * « PDC » SEULEMENT quand le mouvement se fait au poids du corps
 * (`bodyweight` : tractions, pompes, ab wheel…) : il n'y a pas absence de
 * charge, il y a le corps, et le champ sert à noter un lest.
 *
 * Partout ailleurs « — » : rien n'est saisi. `none` n'est PAS le poids du
 * corps : c'est « le programme ne donne pas de charge » — tous les
 * exercices de MASS, des programmes importés, une poulie de POWER. Y écrire
 * « PDC » faisait croire qu'un squat ou un gainage haltère se faisait à vide
 * (Guillaume, 16 décembre : « PDC lorsqu'il n'a pas été rempli, ce qui est
 * faux […] ça porte à confusion »).
 */
export function emptyLabelForShape(shape: LoadShape): string {
  return shape === 'bodyweight' ? 'PDC' : '—';
}

export interface LoadEntry {
  step: number;
  emptyLabel: string;
  /**
   * « PDC » est une VALEUR (le corps), pas une case vide : il s'écrit comme
   * un chiffre, jamais en petit gris comme « — » ou « à poser ».
   */
  emptyIsValue: boolean;
  /**
   * Valeur de départ du champ : la charge planifiée quand le programme en
   * donne une, sinon la dernière réellement enregistrée sur cet exercice.
   */
  initialKg: number | null;
}

/**
 * Un test 1RM (combine) : la charge EST la mesure. Son champ vide n'est pas
 * le poids du corps — c'était « PDC » sur un squat 1RM — mais une charge à
 * poser.
 */
export function chargeTestee(ex: ResolvedExercise): boolean {
  return ex.def.role === 'test' && ex.def.measure === 'kg';
}

/** Le champ de charge d'un exercice résolu. Il y en a toujours un. */
export function loadEntryFor(ex: ResolvedExercise, saved?: number | null): LoadEntry {
  const vide = chargeTestee(ex) ? '—' : emptyLabelForShape(ex.load.shape);
  return {
    step: stepForShape(ex.load.shape),
    emptyLabel: vide,
    emptyIsValue: vide === 'PDC',
    initialKg: saved ?? ex.load.kg ?? ex.lastKg ?? null,
  };
}

/**
 * Lit ce qui a été tapé au pavé numérique.
 *
 * Règle unique : en cas de doute, on garde la valeur précédente. Un champ vidé
 * par erreur, une faute de frappe, un collage bizarre ne doivent jamais écrire
 * un NaN ni un 0 dans l'historique — un 0 passerait pour une série faite à
 * vide, et fausserait la progression de la semaine suivante.
 *
 * Accepte la virgule ET le point : le clavier décimal d'un iPhone en français
 * envoie une virgule, un collage depuis ailleurs envoie souvent un point.
 */
export function parseKg(raw: string, previous: number | null): number | null {
  return parseNombre(raw, previous, { min: KG_MIN, max: KG_MAX, decimales: KG_DECIMALES });
}

/**
 * La phrase d'aide sous une case « Charge » VIDE, la première fois.
 *
 * Pour un nouvel utilisateur, le moteur ne propose aucun kilo sur un
 * accessoire autorégulé (Face Pull, Landmine Press…) ni sur un repère de
 * forme : il ne sait rien de lui, et lui servir la charge de l'auteur du
 * programme serait faux. La case affiche « — » ; sans explication, on croit à
 * un oubli. Cette phrase dit quoi faire et ce qui se passera ensuite.
 *
 * `null` dès qu'un kilo existe (prévu, repris, ou déjà tapé), et partout où la
 * case vide a un autre sens : le poids du corps (« PDC »), ce qui couvre aussi
 * les modules MASS, dont le champ reste vide par construction.
 */
/** Les mouvements testés au combine, dont la charge est un % du 1RM. */
const LIFTS_DU_COMBINE: readonly string[] = [
  'back-squat',
  'bench-press',
  'deadlift',
  'weighted-pullup',
];

export function aideChargeVide(ex: ResolvedExercise, kgSaisi: number | null): string | null {
  if (kgSaisi !== null || ex.load.kg !== null || ex.lastKg !== null) return null;
  if (ex.load.source !== 'aucune') return null;
  /* Ni au poids du corps, ni sans charge prescrite (MASS, importés, sauts) :
     la phrase n'y a jamais été dite, la case « — » ne change pas cela. */
  if (ex.load.shape === 'bodyweight' || ex.load.shape === 'none') return null;
  /*
   * Les quatre mouvements du combine se calculent sur le 1RM : vide, c'est
   * qu'il manque le 1RM, pas qu'il faut choisir. Leur dire « choisis » ferait
   * oublier le combine, qui pilote tout le tableau.
   */
  if (ex.def.liftId !== undefined && LIFTS_DU_COMBINE.includes(ex.def.liftId)) {
    return 'Charge calculée sur ton 1RM : saisis-le dans Réglages, ou passe le combine.';
  }
  const rpe = ex.targetRPE === null ? '' : ` à ${ex.targetRPE.label}`;
  return `Première fois : choisis une charge qui tient les répétitions demandées${rpe}. Elle sera reprise la prochaine fois.`;
}
