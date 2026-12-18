/**
 * MASS CONGESTION à 4 ou 5 séances (`regles-mass-cinq-seances.md`, VALIDÉ le
 * 18 décembre, « go 5 séances »).
 *
 * La 5e séance RÉPÈTE la séance du groupe choisi (l'« accent »), sur un jour
 * libre. Le jour n'est pas écrit ici en dur : il sort des trois règles du §2,
 * appliquées à la semaine telle qu'elle est écrite dans `seances.ts`. Si une
 * séance change de jour ou d'exercices, le jour répété suit — et le test, qui
 * relit le tableau du .md, dit s'il a bougé.
 *
 * Fonctions pures : aucun React, aucune base.
 */
import type { DayIndex } from '../../data/types';
import { SEANCES_MASS4 } from './seances';
import { JOURS_MASS4, SEMAINES_MASS4 } from './types';

/** Les quatre accents, dans l'ordre de la semaine (§6, choix 5). */
export const ACCENTS_MASS4 = [
  { id: 'epaules', libelle: 'Épaules', jourSource: 0 },
  { id: 'dos', libelle: 'Dos', jourSource: 1 },
  { id: 'pecs', libelle: 'Pecs', jourSource: 3 },
  { id: 'jambes', libelle: 'Jambes', jourSource: 5 },
] as const satisfies readonly { id: string; libelle: string; jourSource: DayIndex }[];

export type AccentMass4 = (typeof ACCENTS_MASS4)[number]['id'];

/** Ce que le titre de la séance répétée ajoute (§2). */
export const SUFFIXE_REPETEE = ' · 2e de la semaine';

/**
 * Une formule : à partir de quelle semaine, et avec quel accent (`null` =
 * 4 séances). Rangées sur la ligne du cycle (`CycleRow.mass4`).
 */
export interface FormuleMass4 {
  depuisSemaine: number;
  accent: AccentMass4 | null;
}

export function estAccent(v: unknown): v is AccentMass4 {
  return ACCENTS_MASS4.some((a) => a.id === v);
}

const JOURS_SEMAINE = 7;
const idsDe = (jour: number): readonly string[] =>
  SEANCES_MASS4.find((s) => s.jour === jour)?.lignes.map((l) => l.exerciceId) ?? [];

/** Le jour d'origine de la séance d'un accent. */
export function jourSource(accent: AccentMass4): DayIndex {
  return ACCENTS_MASS4.find((a) => a.id === accent)!.jourSource;
}

/**
 * §2 — le jour de la séance répétée, ou `null` si aucun jour libre ne tient
 * les règles 1 et 2 (la formule n'est alors pas proposée).
 *
 * 1. une séance DIFFÉRENTE avant et après (la semaine tourne) ;
 * 2. jamais le même exercice deux jours de suite ;
 * 3. sinon, le jour qui espace le mieux les deux séances répétées.
 *
 * Avec la semaine d'aujourd'hui (lundi, mardi, jeudi, samedi), chaque jour
 * libre touche une séance la veille ET le lendemain : la règle 2 écarte donc
 * déjà tout ce que la règle 1 écarte (vérifié en retirant la règle 1 : les
 * tests restent verts). La règle 1 reste écrite : c'est celle de Guillaume,
 * et elle redeviendrait la seule barrière si la semaine changeait.
 */
export function jourRepete(accent: AccentMass4): DayIndex | null {
  const source = jourSource(accent);
  const exercices = new Set(idsDe(source));
  const libres = ([0, 1, 2, 3, 4, 5, 6] as DayIndex[]).filter((j) => !JOURS_MASS4.includes(j));

  /** La séance d'entraînement la plus proche dans un sens (±1), en tournant. */
  const voisine = (jour: number, sens: 1 | -1): number => {
    for (let i = 1; i <= JOURS_SEMAINE; i++) {
      const j = (jour + sens * i + JOURS_SEMAINE * 2) % JOURS_SEMAINE;
      if (JOURS_MASS4.includes(j as DayIndex)) return j;
    }
    return source;
  };
  /** Un exercice de la séance répétée figure-t-il au programme de ce jour ? */
  const partage = (jour: number): boolean =>
    idsDe((jour + JOURS_SEMAINE) % JOURS_SEMAINE).some((id) => exercices.has(id));
  /** Le plus court des deux écarts (en jours) entre les deux séances. */
  const ecartMin = (jour: number): number => {
    const d = (jour - source + JOURS_SEMAINE) % JOURS_SEMAINE;
    return Math.min(d, JOURS_SEMAINE - d);
  };

  const admis = libres.filter(
    (j) =>
      voisine(j, -1) !== source && voisine(j, 1) !== source && !partage(j - 1) && !partage(j + 1),
  );
  if (admis.length === 0) return null;
  return admis.reduce((a, b) => (ecartMin(b) > ecartMin(a) ? b : a));
}

/** Les deux écarts, en heures, entre la séance d'origine et sa répétition. */
export function ecartsHeures(accent: AccentMass4): [number, number] | null {
  const jour = jourRepete(accent);
  if (jour === null) return null;
  const d = (jour - jourSource(accent) + JOURS_SEMAINE) % JOURS_SEMAINE;
  return [d * 24, (JOURS_SEMAINE - d) * 24];
}

/** L'accent en vigueur une semaine donnée : la dernière formule posée avant. */
export function accentDeLaSemaine(
  formules: readonly FormuleMass4[] | undefined,
  week: number,
): AccentMass4 | null {
  let retenue: FormuleMass4 | null = null;
  for (const f of formules ?? []) {
    if (f.depuisSemaine > week) continue;
    if (retenue === null || f.depuisSemaine >= retenue.depuisSemaine) retenue = f;
  }
  return retenue?.accent ?? null;
}

/** Les jours d'une semaine : les quatre d'origine, plus le jour répété. */
export function joursAvecAccent(accent: AccentMass4 | null): readonly DayIndex[] {
  const jour = accent === null ? null : jourRepete(accent);
  if (jour === null) return JOURS_MASS4;
  return [...JOURS_MASS4, jour].sort((a, b) => a - b);
}

/**
 * Le jour d'ORIGINE de la séance jouée un jour donné : lui-même pour les
 * quatre séances, le jour source pour la séance répétée, `null` un jour sans
 * séance.
 */
export function jourJoue(
  accent: AccentMass4 | null,
  day: DayIndex,
): { source: DayIndex; repetee: boolean } | null {
  if (JOURS_MASS4.includes(day)) return { source: day, repetee: false };
  if (accent !== null && jourRepete(accent) === day) {
    return { source: jourSource(accent), repetee: true };
  }
  return null;
}

/**
 * §3 — la semaine à partir de laquelle un changement vaut.
 *
 * Cycle vierge : la semaine 1. Sinon la semaine SUIVANTE : celle d'après la
 * semaine du calendrier, et d'après toute semaine déjà commencée (une séance
 * faite en avance ne change pas de forme). `null` : il n'y a plus de semaine
 * suivante dans ce cycle.
 */
export function semaineDEffet(etat: {
  vierge: boolean;
  /** La semaine du calendrier aujourd'hui ; `null` avant le début, ou sans date. */
  semaineCalendaire: number | null;
  /** La plus haute semaine où une séance a été commencée ; `null` si aucune. */
  derniereSemaineCommencee: number | null;
}): number | null {
  const premiere = SEMAINES_MASS4[0]!;
  const derniere = SEMAINES_MASS4[SEMAINES_MASS4.length - 1]!;
  if (etat.vierge) return premiere;
  const base = Math.max(etat.semaineCalendaire ?? 0, etat.derniereSemaineCommencee ?? 0);
  const effet = Math.max(base + 1, premiere);
  return effet > derniere ? null : effet;
}

/**
 * La liste des formules après un choix : ce qui était prévu à partir de la
 * semaine d'effet est remplacé, ce qui précède ne bouge pas. Un choix qui ne
 * change rien rend la liste telle quelle.
 */
export function poserFormule(
  formules: readonly FormuleMass4[] | undefined,
  depuisSemaine: number,
  accent: AccentMass4 | null,
): FormuleMass4[] {
  const avant = (formules ?? []).filter((f) => f.depuisSemaine < depuisSemaine);
  if (accentDeLaSemaine(avant, depuisSemaine) === accent) return avant;
  return [...avant, { depuisSemaine, accent }];
}

/** Une liste lue en base ou dans une sauvegarde : seules les lignes valides. */
export function formulesValides(v: unknown): FormuleMass4[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (f): f is FormuleMass4 =>
      typeof f === 'object' &&
      f !== null &&
      SEMAINES_MASS4.includes((f as FormuleMass4).depuisSemaine) &&
      ((f as FormuleMass4).accent === null || estAccent((f as FormuleMass4).accent)),
  );
}

const NOMS_JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const nomDuJour = (jour: number): string => NOMS_JOURS[jour] ?? '';

/** Les deux questions du §3, mot pour mot (`regles-mass-cinq-seances.md`). */
export const QUESTIONS_MASS4 = {
  seances: 'Combien de séances par semaine ?',
  accent: 'Sur quel groupe veux-tu mettre l’accent ?',
} as const;

/** Le titre de la séance d'un groupe : celui du programme, jamais réécrit. */
export function titreDeLAccent(accent: AccentMass4): string {
  return SEANCES_MASS4.find((s) => s.jour === jourSource(accent))?.titre ?? '';
}

/** La semaine en toutes lettres : « lundi, mardi, mercredi, jeudi, samedi ». */
export function semaineEnMots(accent: AccentMass4 | null): string {
  return joursAvecAccent(accent).map(nomDuJour).join(', ');
}
