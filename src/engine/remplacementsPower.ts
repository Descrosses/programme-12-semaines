/**
 * Remplacements de fin de cycle — POWER. Fonctions pures, sans React ni base.
 *
 * Source de vérité : `regles-remplacements.md` (VALIDÉ), transcrit dans
 * `data/remplacementsPower.ts`. Un remplacement de fin de cycle n'est PAS le
 * remplacement « pour cette séance seulement » (`customExercise.ts`), qui ne
 * change pas : celui-ci vaut pour le prochain cycle, jusqu'à ce que la
 * personne revienne dessus.
 *
 * Lot 1 : les règles et leur lecture. Lot 2 : le remplaçant en séance.
 */

import {
  JAMAIS_REMPLACABLES,
  REMPLACEMENTS_POWER,
  type LigneRemplacable,
  type Remplacant,
} from '../data/remplacementsPower';
import { ficheLibrePower, freeId } from './customExercise';
import type { ExerciseDef } from '../data/types';
import { loadLine as formatLoadLine } from './format';
import type { ResolvedExercise } from './getSession';
import type { LoadShape, ResolvedLoad } from './loadResolver';
import type { Occurrence } from './types';

/**
 * Les choix d'une personne : exercice du programme → identifiant du
 * remplaçant retenu (`idRemplacant`). Un exercice absent = on garde
 * l'original.
 */
export type ChoixRemplacements = Readonly<Record<string, string>>;

const PAR_ORIGINAL = new Map<string, LigneRemplacable>(
  REMPLACEMENTS_POWER.map((l) => [l.original, l]),
);

/**
 * L'identifiant sous lequel le remplaçant est enregistré : celui du panneau
 * « Remplacer » pour le même nom, donc un seul historique de charges.
 */
export function idRemplacant(r: Remplacant): string {
  return freeId(r.exercice);
}

/** L'exercice peut-il être remplacé d'un cycle à l'autre ? */
export function estRemplacable(exerciceId: string): boolean {
  return PAR_ORIGINAL.has(exerciceId);
}

/** Jamais remplaçable (§2) : lift du §9, explosif, test, conditioning. */
export function estJamaisRemplacable(exerciceId: string): boolean {
  return (
    JAMAIS_REMPLACABLES.some((j) => j.id === exerciceId) ||
    exerciceId.startsWith('test-') ||
    exerciceId === 'conditioning'
  );
}

/** Les remplaçants proposés pour un exercice, dans l'ordre du .md (vide sinon). */
export function remplacantsDe(exerciceId: string): readonly Remplacant[] {
  return PAR_ORIGINAL.get(exerciceId)?.remplacants ?? [];
}

/**
 * Le remplaçant retenu pour un exercice, ou `null` (on garde l'original).
 *
 * Un choix qui ne correspond plus à la liste (remplaçant retiré du .md,
 * exercice devenu non remplaçable) est ignoré, jamais « deviné » vers un
 * voisin : l'original revient.
 */
export function remplacantChoisi(exerciceId: string, choix: ChoixRemplacements): Remplacant | null {
  const id = choix[exerciceId];
  if (id === undefined) return null;
  return remplacantsDe(exerciceId).find((r) => idRemplacant(r) === id) ?? null;
}

/**
 * Les trois réponses du questionnaire de fin de cycle (§1) : « j'aime »,
 * « neutre », « je n'aime pas ». Seul un remplaçant choisi change une séance.
 */
export type AvisExercice = 'aime' | 'neutre' | 'naimepas';

/** Les trois réponses, dans l'ordre du .md, avec le libellé du bouton. */
export const AVIS: readonly { id: AvisExercice; libelle: string }[] = [
  { id: 'aime', libelle: 'J’aime' },
  { id: 'neutre', libelle: 'Neutre' },
  { id: 'naimepas', libelle: 'Je n’aime pas' },
];

/** Les seuls choix encore valables, tels quels ; tout le reste est écarté. */
export function choixValides(choix: ChoixRemplacements): ChoixRemplacements {
  const garde: Record<string, string> = {};
  for (const [original, id] of Object.entries(choix)) {
    if (remplacantChoisi(original, { [original]: id }) !== null) garde[original] = id;
  }
  return garde;
}

// ---------------------------------------------------------------------------
// Lot 2 — le remplaçant en séance
// ---------------------------------------------------------------------------

/**
 * La forme de charge de chaque remplaçant — CHOIX DE L'APPLI, le .md ne
 * l'écrit pas : déduite du matériel que dit son nom (barre, haltère(s),
 * kettlebell, poulie ou machine, poids du corps, élastique). Elle décide du
 * champ de charge : des kilos à la barre, « PDC » au poids du corps.
 * `elastique` n'a pas de kilos : le champ reste vide.
 */
export type FormeRemplacant = LoadShape | 'elastique';

export const FORME_DE_CHARGE: Readonly<Record<string, FormeRemplacant>> = {
  'Landmine single leg squat': 'barbell',
  'Fentes arrière haltères': 'dbPair',
  'RDL haltères': 'dbPair',
  'Good morning barre': 'barbell',
  'Glute bridge barre au sol': 'barbell',
  'Pull-through à la poulie basse': 'cable',
  'Leg curl allongé': 'cable',
  'Glute-ham raise': 'bodyweight',
  'RDL en appui décalé haltères': 'dbPair',
  'Single-leg RDL au landmine': 'barbell',
  'Landmine press assis': 'barbell',
  'Développé haltère unilatéral à genou': 'dbSingle',
  'Développé militaire haltère unilatéral debout': 'dbSingle',
  'Développé incliné barre': 'barbell',
  'Développé incliné Smith': 'barbell',
  'Rowing buste penché': 'barbell',
  'Rowing machine appui poitrine': 'cable',
  'Oiseau penché haltères': 'dbPair',
  'Y-raise allongé sur banc incliné': 'dbPair',
  'Rotation externe haltère, allongé sur le côté': 'dbSingle',
  "Rotation externe à l'élastique": 'elastique',
  'Pendlay row': 'barbell',
  'Rowing haltère unilatéral explosif': 'dbSingle',
  'Tirage vertical poulie prise neutre': 'cable',
  'Tractions supination': 'bodyweight',
  'Rowing haltère unilatéral sur banc': 'dbSingle',
  'Rowing unilatéral au landmine': 'barbell',
  'Rollout barre chargée': 'barbell',
  'Planche sur swiss ball en cercles': 'bodyweight',
  'Relevé de jambes à la chaise romaine': 'bodyweight',
  'Reverse crunch sur banc décliné': 'bodyweight',
  'Dead bug haltère tenu bras tendus': 'dbSingle',
  'Hollow hold': 'bodyweight',
  'Pallof press, un genou au sol': 'cable',
  'Pallof isométrique bras tendus': 'cable',
  'Lancer rotatif de médecine-ball contre un mur': 'dbSingle',
  'Câble en rotation horizontale, debout': 'cable',
  'Side plank avec montée-descente du bassin': 'bodyweight',
  'Side plank pieds sur un banc': 'bodyweight',
  'Copenhague plank': 'bodyweight',
  'Side plank genoux fléchis': 'bodyweight',
  'Suitcase hold kettlebell, statique': 'dbSingle',
  "Marche kettlebell en rack, d'un seul côté": 'dbSingle',
  "Marche kettlebell bras tendu au-dessus de la tête, d'un seul côté": 'dbSingle',
  'Marche à la trap bar': 'barbell',
  'Marche avec deux kettlebells': 'dbPair',
};

/** La charge d'ouverture : la dernière réellement faite sur CE remplaçant, sinon vide. */
function chargeDuRemplacant(r: Remplacant, derniere: Occurrence | null): ResolvedLoad {
  const forme = FORME_DE_CHARGE[r.exercice] ?? 'barbell';
  if (forme === 'elastique') {
    return { kg: null, shape: 'text', step: 1, text: 'Élastique', source: 'aucune' };
  }
  const step = forme === 'barbell' ? 2.5 : 1;
  if (forme === 'bodyweight') {
    // Le poids du corps est une valeur ; un lest déjà noté revient tel quel.
    return derniere?.kg != null
      ? { kg: derniere.kg, shape: forme, step, source: 'historique' }
      : { kg: null, shape: forme, step, source: 'programme' };
  }
  return derniere?.kg != null
    ? { kg: derniere.kg, shape: forme, step, source: 'historique' }
    : { kg: null, shape: forme, step, source: 'aucune' };
}

/**
 * Le remplaçant, à la place de l'original, avec la LIGNE de l'original :
 * séries, répétitions ou durée, repos, RPE, place dans la séance (superset et
 * montée en charge compris). Seul le mouvement change (§1 de
 * `regles-remplacements.md`).
 *
 * Ce qui ne passe PAS : les consignes et notes de l'original (elles décrivent
 * un autre geste), sa charge (le remplaçant a son propre historique, sans
 * conversion), son tableau de charge (§9) et la question d'alignement des
 * reps (réservée au programme). Sa règle de progression écrite, elle, passe
 * (§4.2 : la règle du RDL vaut pour le Good morning).
 */
export function remplacantEnSeance(
  original: ResolvedExercise,
  r: Remplacant,
  derniere: Occurrence | null,
): ResolvedExercise {
  const id = idRemplacant(r);
  const fiche = ficheLibrePower(id);
  const def: ExerciseDef = {
    id,
    name: r.libelle,
    fn: original.def.fn,
    role: original.def.role,
    ...(original.def.measure === undefined ? {} : { measure: original.def.measure }),
    ...(original.def.progressionRule === undefined
      ? {}
      : { progressionRule: original.def.progressionRule }),
    ...(fiche === undefined ? {} : { fiche }),
  };
  const load = chargeDuRemplacant(r, derniere);
  const {
    alignable: _alignable,
    chargeCible: _chargeCible,
    conseilProgression: _conseil,
    objectifsParSerie: _objectifs,
    contrast: _contrast,
    ramp: _ramp,
    signaleEchec: _echec,
    ...ligne
  } = original;
  return {
    ...ligne,
    def,
    id,
    name: r.libelle,
    load,
    loadLine: formatLoadLine(original.sets, original.work, load),
    notes: [],
    planKg: null,
    lastKg: derniere?.kg ?? null,
    lastMeasure: derniere?.measure ?? null,
    suggestion: null,
    adjustments: [
      {
        source: 'remplacement',
        what: `Remplace ${original.name}`,
        why:
          'Ton choix de fin de cycle. Mêmes séries, répétitions, repos et RPE que ' +
          `${original.name} ; sa charge suit son propre historique.`,
      },
    ],
  };
}

/**
 * Applique les choix à une séance POWER. Sans choix, la liste revient
 * IDENTIQUE (même tableau) : les douze semaines ne bougent pas.
 */
export function appliquerRemplacements(
  exercises: ResolvedExercise[],
  choix: ChoixRemplacements | undefined,
  derniere: (exerciceId: string) => Occurrence | null,
): ResolvedExercise[] {
  if (choix === undefined || Object.keys(choix).length === 0) return exercises;
  return exercises.map((ex) => {
    const r = remplacantChoisi(ex.id, choix);
    return r === null ? ex : remplacantEnSeance(ex, r, derniere(idRemplacant(r)));
  });
}

// ---------------------------------------------------------------------------
// Lot 3 bis — l'encadré rouge « Au prochain cycle »
// ---------------------------------------------------------------------------

/**
 * L'article devant le nom de l'exercice remplacé : « à la place DU Nordic
 * Curl », « DE LA Landmine Rotation ». Masculin par défaut ; seuls les noms
 * féminins, pluriels ou à voyelle sont écrits ici.
 */
const ARTICLE_DE: Readonly<Record<string, string>> = {
  'cable-external-rotation': 'de la ',
  'neutral-grip-pullup': 'des ',
  'ab-wheel': 'de l’',
  'landmine-rotation': 'de la ',
};

/**
 * Le texte de l'encadré rouge qui confirme le choix (Guillaume, 28 novembre :
 * « un petit encadré, couleur rouge, texte blanc, lui indiquera quel
 * mouvement est justement prévu pour le prochain cycle »).
 *
 * Aujourd'hui le prochain cycle POWER est POWER CYCLE 1 : c'est le remplaçant
 * choisi qui est prévu. Quand POWER CYCLE 2 sera écrit, ce qu'il prévoit à
 * chaque place (ex. le Pendlay row à la place de l'Explosive Cable Row) se
 * lira ici — rien n'est codé avant qu'il existe.
 */
export function encadreProchainCycle(exerciceId: string, remplacant: Remplacant): string | null {
  const ligne = PAR_ORIGINAL.get(exerciceId);
  if (ligne === undefined || !ligne.remplacants.includes(remplacant)) return null;
  const article = ARTICLE_DE[exerciceId] ?? 'du ';
  return `Au prochain cycle : ${remplacant.libelle}, à la place ${article}${ligne.nom}.`;
}
