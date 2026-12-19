/**
 * « Ta progression » de l'écran « Cycle terminé » (`regles-fin-de-cycle.md`
 * §8.1 et §8.2, VALIDÉ le 19 décembre — lot 2).
 *
 * Fonctions pures, lecture seule, sur les séries du CYCLE. Aucune formule,
 * aucune note : deux séries réellement faites, posées côte à côte — la
 * meilleure de la PREMIÈRE séance d'un exercice contre la meilleure de sa
 * DERNIÈRE. Ni barre, ni classement (Guillaume, 19 décembre : « pas les
 * barres comme Power »).
 */

import { LIGNES_VISIBLES, TEXTES_PROGRESSION as T } from '../data/finDeCycle';
import { fr } from './format';
import {
  ecartEntre,
  meilleure,
  typeDeSerie,
  type Comparaison,
  type SerieProgres,
  type TypeProgres,
  type UniteParDefaut,
} from './progres';

/** Une série du cycle, avec la semaine du programme où elle a été faite. */
export type SerieDuCycle = SerieProgres & { week: number };

export interface LigneProgression {
  exerciseId: string;
  type: TypeProgres;
  /** La meilleure série de la première séance : « 80 kg × 8 », « 8 reps ». */
  premiere: string;
  /** La meilleure série de la dernière séance. */
  derniere: string;
  /** « sem. 1 → sem. 4 » ; une seule semaine quand c'est la même. */
  semaines: string;
  /** « +5 kg », « +2 reps », « = », « −2,5 kg » : l'écriture du bilan de séance. */
  ecart: string;
  sens: Comparaison['sens'];
}

export interface ProgressionDuCycle {
  /**
   * `rien` : aucun exercice fait dans deux séances ; `stable` : tout est
   * pareil, une phrase remplace la liste ; `liste` : les lignes.
   */
  cas: 'rien' | 'stable' | 'liste';
  compte: { compares: number; hausse: number; stables: number; baisse: number };
  /** Les lignes montrées d'office (six au plus). */
  visibles: LigneProgression[];
  /** Le reste, replié : ordre du programme, puis les exercices hors programme. */
  autres: LigneProgression[];
}

/** Une série telle qu'elle a été faite, sans rien en déduire. */
export function serieEcrite(s: SerieProgres, type: TypeProgres): string {
  if (type === 'saut') return `${fr(s.measureValue as number)} cm`;
  if (type === 'sprint') return `${fr(s.measureValue as number)} s`;
  const reps = s.actualReps ?? 0;
  const kg = s.actualKg ?? 0;
  return kg > 0 ? `${fr(kg)} kg × ${String(reps)}` : `${String(reps)} rep${reps > 1 ? 's' : ''}`;
}

/** Le type d'un exercice sur le cycle : celui de la majorité de ses séries valables. */
function typeDeLExercice(
  series: readonly SerieDuCycle[],
  uniteParDefaut?: UniteParDefaut,
): TypeProgres | null {
  const compte = new Map<TypeProgres, number>();
  for (const s of series) {
    const t = typeDeSerie(s, uniteParDefaut);
    if (t !== null) compte.set(t, (compte.get(t) ?? 0) + 1);
  }
  let retenu: TypeProgres | null = null;
  for (const [t, n] of compte) if (retenu === null || n > (compte.get(retenu) ?? 0)) retenu = t;
  return retenu;
}

/**
 * §8.1 — la ligne d'UN exercice, ou `null` s'il n'a pas de série comparable
 * dans au moins DEUX séances du cycle.
 */
export function ligneDeLExercice(
  exerciseId: string,
  series: readonly SerieDuCycle[],
  uniteParDefaut?: UniteParDefaut,
): LigneProgression | null {
  const miennes = series.filter((s) => s.exerciseId === exerciseId);
  const type = typeDeLExercice(miennes, uniteParDefaut);
  if (type === null) return null;
  const valables = miennes.filter((s) => typeDeSerie(s, uniteParDefaut) === type);
  // Une séance se range à l'heure de sa première série valable.
  const debut = new Map<number, number>();
  for (const s of valables) {
    debut.set(s.sessionId, Math.min(debut.get(s.sessionId) ?? Infinity, s.doneAt));
  }
  if (debut.size < 2) return null;
  const seances = [...debut.entries()].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const idPremiere = (seances[0] as [number, number])[0];
  const idDerniere = (seances[seances.length - 1] as [number, number])[0];
  const a = meilleure(
    valables.filter((s) => s.sessionId === idPremiere),
    type,
  ) as SerieDuCycle;
  const b = meilleure(
    valables.filter((s) => s.sessionId === idDerniere),
    type,
  ) as SerieDuCycle;
  return {
    exerciseId,
    type,
    premiere: serieEcrite(a, type),
    derniere: serieEcrite(b, type),
    semaines:
      a.week === b.week
        ? `${T.semaine} ${String(a.week)}`
        : `${T.semaine} ${String(a.week)} → ${T.semaine} ${String(b.week)}`,
    ...ecartEntre(b, a, type),
  };
}

/**
 * §8.2 — tout le bloc.
 *
 * @param ordre      les exercices du programme, dans son ordre (une fois chacun)
 * @param ouvertures l'exercice qui OUVRE chaque séance du programme
 */
export function progressionDuCycle(entree: {
  series: readonly SerieDuCycle[];
  ordre: readonly string[];
  ouvertures: readonly string[];
  uniteParDefaut?: UniteParDefaut;
}): ProgressionDuCycle {
  const { series, uniteParDefaut } = entree;
  const ordre = [...new Set(entree.ordre)];
  // Hors programme (remplacés ou ajoutés à la main) : en dernier, du plus
  // anciennement fait au plus récent.
  const premierPassage = new Map<string, number>();
  for (const s of series) {
    premierPassage.set(
      s.exerciseId,
      Math.min(premierPassage.get(s.exerciseId) ?? Infinity, s.doneAt),
    );
  }
  const horsProgramme = [...premierPassage.keys()]
    .filter((id) => !ordre.includes(id))
    .sort(
      (a, b) =>
        (premierPassage.get(a) as number) - (premierPassage.get(b) as number) || a.localeCompare(b),
    );

  const lignes: LigneProgression[] = [];
  for (const id of [...ordre, ...horsProgramme]) {
    const ligne = ligneDeLExercice(id, series, uniteParDefaut);
    if (ligne !== null) lignes.push(ligne);
  }

  const compte = {
    compares: lignes.length,
    hausse: lignes.filter((l) => l.sens === 'mieux').length,
    stables: lignes.filter((l) => l.sens === 'egal').length,
    baisse: lignes.filter((l) => l.sens === 'moins').length,
  };
  if (lignes.length === 0) return { cas: 'rien', compte, visibles: [], autres: [] };
  if (compte.stables === lignes.length) return { cas: 'stable', compte, visibles: [], autres: [] };

  const ouvertures = [...new Set(entree.ouvertures)];
  let visibles = ouvertures
    .map((id) => lignes.find((l) => l.exerciseId === id))
    .filter((l): l is LigneProgression => l !== undefined)
    .slice(0, LIGNES_VISIBLES);
  // Aucune ouverture comparée (une séance qui s'ouvre sur une tenue…) : les
  // premières lignes du programme tiennent leur place — jamais une liste
  // entièrement repliée.
  if (visibles.length === 0) visibles = lignes.slice(0, LIGNES_VISIBLES);
  const montrees = new Set(visibles.map((l) => l.exerciseId));
  return {
    cas: 'liste',
    compte,
    visibles,
    autres: lignes.filter((l) => !montrees.has(l.exerciseId)),
  };
}

/** « 29 exercices comparés : 19 en hausse, 8 stables, 2 en baisse. » — un groupe à zéro n'est pas écrit. */
export function phraseDuCompte(compte: ProgressionDuCycle['compte']): string {
  const groupes = [
    compte.hausse > 0 ? `${String(compte.hausse)} ${T.enHausse}` : null,
    compte.stables > 0
      ? `${String(compte.stables)} ${compte.stables > 1 ? T.stables : T.stable}`
      : null,
    compte.baisse > 0 ? `${String(compte.baisse)} ${T.enBaisse}` : null,
  ].filter((g): g is string => g !== null);
  const tete = `${String(compte.compares)} ${compte.compares > 1 ? T.exercicesCompares : T.exerciceCompare}`;
  return `${tete} ${groupes.join(', ')}.`;
}

/** « Voir les 25 autres exercices », « Voir l’autre exercice ». */
export function boutonDesAutres(n: number): string {
  return n > 1 ? T.voirLesAutres.replace('N', String(n)) : T.voirLAutre;
}
