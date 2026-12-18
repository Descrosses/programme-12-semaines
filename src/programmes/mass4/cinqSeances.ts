/**
 * MASS CONGESTION à 4 ou 5 séances (`regles-mass-cinq-seances.md`, VALIDÉ le
 * 18 décembre, « go lot A »).
 *
 * À 5 séances, la séance du groupe choisi (l'« accent ») est DOUBLÉE :
 * complète le lundi, puis une 2e fois le vendredi SANS les exercices de son
 * 2e groupe (§3). Les trois autres séances changent de jour (§4) : la semaine
 * entière est écrite ici, case par case, et le test la relit dans le .md.
 * `reglesEnfreintes` dit si une semaine tient les règles du §2 — c'est lui
 * qui prouve que le tableau les respecte.
 *
 * Fonctions pures : aucun React, aucune base.
 */
import type { DayIndex } from '../../data/types';
import { SEANCES_MASS4 } from './seances';
import { SEMAINES_MASS4, type LigneMass4 } from './types';

/** Les quatre accents = les quatre séances, dans l'ordre du programme. */
export const ACCENTS_MASS4 = [
  { id: 'epaules', libelle: 'Épaules', jourSource: 0 },
  { id: 'dos', libelle: 'Dos', jourSource: 1 },
  { id: 'pecs', libelle: 'Pecs', jourSource: 3 },
  { id: 'jambes', libelle: 'Jambes', jourSource: 5 },
] as const satisfies readonly { id: string; libelle: string; jourSource: DayIndex }[];

export type AccentMass4 = (typeof ACCENTS_MASS4)[number]['id'];

/** Ce que le titre de la 2e séance ajoute au premier groupe (§3). */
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

/** Le jour d'origine de la séance d'un groupe (là où `seances.ts` l'écrit). */
export function jourSource(seance: AccentMass4): DayIndex {
  return ACCENTS_MASS4.find((a) => a.id === seance)!.jourSource;
}

const libelleDe = (seance: AccentMass4): string =>
  ACCENTS_MASS4.find((a) => a.id === seance)!.libelle;

/** Une case de la semaine : quelle séance, complète ou 2e (sans le 2e groupe). */
export interface CaseSemaine {
  seance: AccentMass4;
  allegee: boolean;
}

/** Sept cases, lundi → dimanche ; `null` = repos. */
export type SemaineMass4 = readonly (CaseSemaine | null)[];

const complete = (seance: AccentMass4): CaseSemaine => ({ seance, allegee: false });
const deuxieme = (seance: AccentMass4): CaseSemaine => ({ seance, allegee: true });

/** §1 — la semaine du programme : chaque séance à son jour d'origine. */
export const SEMAINE_4: SemaineMass4 = [0, 1, 2, 3, 4, 5, 6].map((jour) => {
  const a = ACCENTS_MASS4.find((x) => x.jourSource === jour);
  return a === undefined ? null : complete(a.id);
});

/** §4 — la semaine à 5 séances, accent par accent (tableau du .md). */
export const SEMAINES_5: Record<AccentMass4, SemaineMass4> = {
  epaules: [
    complete('epaules'),
    complete('dos'),
    complete('pecs'),
    null,
    deuxieme('epaules'),
    complete('jambes'),
    null,
  ],
  dos: [
    complete('dos'),
    complete('pecs'),
    complete('jambes'),
    null,
    deuxieme('dos'),
    complete('epaules'),
    null,
  ],
  pecs: [
    complete('pecs'),
    complete('dos'),
    complete('epaules'),
    null,
    deuxieme('pecs'),
    complete('jambes'),
    null,
  ],
  jambes: [
    complete('jambes'),
    complete('dos'),
    complete('pecs'),
    null,
    deuxieme('jambes'),
    complete('epaules'),
    null,
  ],
};

/**
 * §3 — ce que la 2e séance n'a pas : les exercices du 2e groupe de la séance.
 * Des lignes entières (aucun superset ne mélange les deux groupes) ; les
 * abdos restent. Le Dos n'a pas de 2e groupe : rien n'est retiré.
 */
export const RETIRES_DE_LA_2E: Record<AccentMass4, readonly string[]> = {
  epaules: ['barre-au-front', 'curl-barre-ez'],
  dos: [],
  pecs: ['curl-halteres-alterne', 'curl-machine'],
  jambes: ['barre-au-front', 'dips-banc', 'extension-triceps-corde'],
};

/** La semaine d'un accent ; `null` = 4 séances. */
export function semaineDe(accent: AccentMass4 | null): SemaineMass4 {
  return accent === null ? SEMAINE_4 : SEMAINES_5[accent];
}

/** Les lignes d'une case : la séance du programme, sans son 2e groupe si c'est la 2e. */
export function lignesDeLaCase(c: CaseSemaine): readonly LigneMass4[] {
  const lignes = SEANCES_MASS4.find((s) => s.jour === jourSource(c.seance))?.lignes ?? [];
  if (!c.allegee) return lignes;
  const retires = RETIRES_DE_LA_2E[c.seance];
  return lignes.filter((l) => !retires.includes(l.exerciceId));
}

/** Le titre de la séance d'un groupe : celui du programme, jamais réécrit. */
export function titreDeLAccent(accent: AccentMass4): string {
  return SEANCES_MASS4.find((s) => s.jour === jourSource(accent))?.titre ?? '';
}

/** Le titre d'une case : celui du programme ; la 2e : le premier groupe seul (§3). */
export function titreDeLaCase(c: CaseSemaine): string {
  return c.allegee ? `${libelleDe(c.seance)}${SUFFIXE_REPETEE}` : titreDeLAccent(c.seance);
}

/** Les groupes que la 2e séance n'a plus : ceux que le titre nomme après le premier. */
export function groupesRetires(accent: AccentMass4): string[] {
  return titreDeLAccent(accent).split(', ').slice(1);
}

/** Les règles du §2 qu'une semaine peut enfreindre. */
export type RegleMass4 =
  | 'deux-jours-entre'
  | 'lundi-puis-jeudi-ou-vendredi'
  | 'epaules-pecs'
  | 'meme-exercice';

/**
 * §2 — les règles qu'une semaine enfreint ; liste vide = la semaine tient.
 *
 * 1. deux jours au moins ENTRE les deux séances d'un même groupe (la semaine
 *    tourne) ;
 * 2. la séance doublée : complète le lundi, la 2e le jeudi ou le vendredi ;
 * 3. Épaules et Pecs jamais deux jours de suite (dimanche → lundi compris) ;
 * 5. jamais le même exercice deux jours de suite — lu sur les lignes que
 *    chaque case JOUE (la 2e séance n'a plus la Barre au front).
 *
 * La séance complète une fois au lundi, la règle 1 ne laisse déjà que le
 * jeudi et le vendredi à la 2e : le « jeudi ou vendredi » de la règle 2 ne
 * refuse rien de plus (vérifié en y admettant le mercredi : les tests restent
 * verts). Il reste écrit : c'est la règle de Guillaume.
 */
export function reglesEnfreintes(semaine: SemaineMass4): RegleMass4[] {
  const out = new Set<RegleMass4>();
  for (const { id } of ACCENTS_MASS4) {
    const jours = semaine.flatMap((c, jour) => (c?.seance === id ? [jour] : []));
    if (jours.length < 2) continue;
    const [premier, second] = jours as [number, number];
    const ecart = second - premier;
    if (jours.length > 2 || ecart - 1 < 2 || JOURS_SEMAINE - ecart - 1 < 2) {
      out.add('deux-jours-entre');
    }
    const bienPlacee =
      jours.length === 2 &&
      premier === 0 &&
      (second === 3 || second === 4) &&
      semaine[premier]!.allegee === false &&
      semaine[second]!.allegee === true;
    if (!bienPlacee) out.add('lundi-puis-jeudi-ou-vendredi');
  }
  for (let jour = 0; jour < JOURS_SEMAINE; jour++) {
    const a = semaine[jour] ?? null;
    const b = semaine[(jour + 1) % JOURS_SEMAINE] ?? null;
    if (a === null || b === null) continue;
    const groupes = new Set([a.seance, b.seance]);
    if (groupes.has('epaules') && groupes.has('pecs')) out.add('epaules-pecs');
    const ids = new Set(lignesDeLaCase(a).map((l) => l.exerciceId));
    if (lignesDeLaCase(b).some((l) => ids.has(l.exerciceId))) out.add('meme-exercice');
  }
  return [...out];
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

/** Les jours d'entraînement d'une semaine, lundi → dimanche. */
export function joursAvecAccent(accent: AccentMass4 | null): readonly DayIndex[] {
  return semaineDe(accent).flatMap((c, jour) => (c === null ? [] : [jour as DayIndex]));
}

/**
 * Ce qui se joue un jour donné : la case, et le jour d'ORIGINE de sa séance
 * (là où le programme l'écrit) ; `null` un jour de repos.
 */
export function jourJoue(
  accent: AccentMass4 | null,
  day: DayIndex,
): (CaseSemaine & { source: DayIndex }) | null {
  const c = semaineDe(accent)[day] ?? null;
  return c === null ? null : { ...c, source: jourSource(c.seance) };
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

/** Les deux questions du §5, mot pour mot (`regles-mass-cinq-seances.md`). */
export const QUESTIONS_MASS4 = {
  seances: 'Combien de séances par semaine ?',
  accent: 'Sur quel groupe veux-tu mettre l’accent ?',
} as const;

/** La semaine en toutes lettres : « lundi, mardi, mercredi, vendredi, samedi ». */
export function semaineEnMots(accent: AccentMass4 | null): string {
  return joursAvecAccent(accent).map(nomDuJour).join(', ');
}

const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * §5 — ce que dit chaque groupe avant d'être choisi : les deux jours de sa
 * séance, et ce que la 2e n'a plus (lu dans le titre, jamais écrit en dur).
 */
export function phraseDeLAccent(accent: AccentMass4): string {
  const jours = semaineDe(accent).flatMap((c, jour) => (c?.seance === accent ? [jour] : []));
  const [premier, second] = jours.map(nomDuJour) as [string, string];
  const retires = groupesRetires(accent);
  if (retires.length === 0) return `${majuscule(premier)} et ${second} : la même séance.`;
  const sans =
    retires.length === 1
      ? `sans les ${retires[0]}`
      : `sans les ${retires.slice(0, -1).join(', ')} ni les ${retires[retires.length - 1]}`;
  return `${majuscule(premier)} : la séance complète. ${majuscule(second)} : la même, ${sans}.`;
}

/** §5 — la semaine jour par jour, repos compris : « Lundi », « Dos »… */
export function semaineJourParJour(
  accent: AccentMass4 | null,
): { jour: string; seance: string | null }[] {
  return semaineDe(accent).map((c, jour) => ({
    jour: majuscule(nomDuJour(jour)),
    seance: c === null ? null : titreDeLaCase(c),
  }));
}

/**
 * §4 — une consigne qui nomme un JOUR (« en superset du lundi ») nomme la
 * SÉANCE dans une semaine à 5 séances, où les séances ont changé de jour :
 * « en superset de la séance Épaules ». Rien d'autre n'est réécrit.
 */
export function direLaSeance(texte: string): string {
  let out = texte;
  for (const a of ACCENTS_MASS4) {
    out = out.replaceAll(`du ${nomDuJour(a.jourSource)}`, `de la séance ${a.libelle}`);
  }
  return out;
}
