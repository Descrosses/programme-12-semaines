/**
 * La séance allégée (`regles-seance-allegee.md`, VALIDÉ le 5 décembre,
 * variante B « une carte ouverte »). Pur : aucun React, aucune base.
 *
 * Une seule idée : la séance est une liste de BLOCS (un exercice seul, ou un
 * superset qui compte pour un), et un seul est ouvert — le premier où il
 * reste une série à valider. Les autres tiennent sur une ligne, qui se
 * rouvre au toucher. Rien n'est verrouillé, rien n'est effacé : replier,
 * c'est ranger l'affichage.
 */

import { loadLine } from './format';
import type { ResolvedExercise } from './getSession';
import { titreRythme, type Bloc } from './superset';

/**
 * - `fait` : toutes les séries prescrites sont validées ;
 * - `en-cours` : au moins une série validée, il en reste ;
 * - `a-venir` : rien de validé ;
 * - `a-lire` : aucune série à valider (une consigne « à lire, hors suivi »
 *   d'un programme importé) — jamais « fait », jamais « en cours ».
 */
export type EtatBloc = 'fait' | 'en-cours' | 'a-venir' | 'a-lire';

export interface AvancementBloc {
  /** L'identifiant du bloc : celui de l'exercice, ou « circuit:… ». */
  id: string;
  etat: EtatBloc;
  /** Séries validées, bornées aux séries prescrites. */
  faites: number;
  /** Séries prescrites. */
  total: number;
}

type Series = Readonly<Record<string, readonly { setIndex: number }[]>>;

/** Aucun mouvement explosif en attente : le cas ordinaire. */
export const SANS_ATTENTE: ReadonlySet<string> = new Set();

/**
 * Contraste (POWER S9-11) : les exercices dont le mouvement explosif reste à
 * faire après la DERNIÈRE série lourde notée.
 *
 * Lu dans les séries enregistrées (`explosifFait: false`), jamais dans un
 * état d'écran : quitter la séance entre la série lourde et le saut, puis y
 * revenir, retrouve l'attente — et le bouton du saut. Une série d'avant ce
 * champ (absent) n'attend rien.
 */
export function explosifsEnAttente(
  exercises: readonly ResolvedExercise[],
  series: Readonly<Record<string, readonly { setIndex: number; explosifFait?: boolean }[]>>,
): ReadonlySet<string> {
  const attente = new Set<string>();
  for (const ex of exercises) {
    if (ex.contrast === undefined) continue;
    const derniere = derniereSerie(series[ex.id] ?? []);
    if (derniere?.explosifFait === false) attente.add(ex.id);
  }
  return attente;
}

/** La série lourde de rang le plus haut : c'est elle que le saut suit. */
export function derniereSerie<T extends { setIndex: number }>(series: readonly T[]): T | undefined {
  let d: T | undefined;
  for (const s of series) if (d === undefined || s.setIndex > d.setIndex) d = s;
  return d;
}

export function idDuBloc(bloc: Bloc): string {
  return bloc.kind === 'circuit' ? `circuit:${bloc.id}` : bloc.ex.id;
}

export function exercicesDuBloc(bloc: Bloc): readonly ResolvedExercise[] {
  return bloc.kind === 'circuit' ? bloc.exs : [bloc.ex];
}

/**
 * Les séries validées d'un exercice, comptées une fois par rang et bornées à
 * la prescription : une série rangée hors du nombre prévu (un deload qui a
 * raccourci l'exercice après coup) ne fait pas passer l'exercice pour fini.
 */
function seriesFaites(ex: ResolvedExercise, series: Series): number {
  const rangs = new Set<number>();
  for (const s of series[ex.id] ?? []) if (s.setIndex < ex.sets) rangs.add(s.setIndex);
  return rangs.size;
}

/**
 * Où en est un bloc.
 *
 * `enAttente` : les exercices en CONTRASTE dont la série lourde est notée
 * mais dont le mouvement explosif reste à faire. Le bloc n'est pas fini tant
 * que le saut ne l'est pas — sinon la carte se replierait en emportant le
 * bouton du saut (S9-11).
 */
export function avancementDuBloc(
  bloc: Bloc,
  series: Series,
  enAttente: ReadonlySet<string> = SANS_ATTENTE,
): AvancementBloc {
  const exs = exercicesDuBloc(bloc);
  const total = exs.reduce((n, ex) => n + ex.sets, 0);
  const faites = exs.reduce((n, ex) => n + seriesFaites(ex, series), 0);
  const attend = exs.some((ex) => enAttente.has(ex.id));
  const etat: EtatBloc =
    total === 0
      ? 'a-lire'
      : faites >= total && !attend
        ? 'fait'
        : faites > 0
          ? 'en-cours'
          : 'a-venir';
  return { id: idDuBloc(bloc), etat, faites, total };
}

/**
 * §2 — Le bloc en cours : le premier, dans l'ordre de la séance, où il reste
 * une série à valider. `null` quand il n'en reste nulle part.
 *
 * Faire un exercice dans le désordre ne déplace pas le bloc en cours : c'est
 * toujours le premier qui n'est pas fini.
 */
export function blocEnCours(
  blocs: readonly Bloc[],
  series: Series,
  enAttente: ReadonlySet<string> = SANS_ATTENTE,
): string | null {
  for (const bloc of blocs) {
    const a = avancementDuBloc(bloc, series, enAttente);
    if (a.etat === 'en-cours' || a.etat === 'a-venir') return a.id;
  }
  return null;
}

/**
 * Un bloc est-il ouvert ? Celui en cours toujours ; les autres seulement
 * quand la personne les a ouverts elle-même.
 */
export function blocOuvert(
  id: string,
  enCours: string | null,
  ouvertsALaMain: ReadonlySet<string>,
): boolean {
  return id === enCours || ouvertsALaMain.has(id);
}

export interface LigneRepliee {
  /** « Pogo Jumps », ou « Superset · Curl barre + Curl haltères ». */
  titre: string;
  /** La prescription : « 3 × 10 », « 5 × 5 × 97,5 kg », « 3 tours ». */
  prescription: string;
  /** « fait », « 1 / 3 séries », « à venir », « à lire ». */
  etat: string;
}

/**
 * §2 — La ligne d'un bloc replié : son nom, sa prescription, où il en est.
 *
 * La prescription est celle de la carte : la charge ajustée à la main
 * (`chargesAjustees`) s'y lit comme sur la carte ouverte, jamais une autre.
 */
export function ligneRepliee(
  bloc: Bloc,
  avancement: AvancementBloc,
  chargesAjustees: Readonly<Record<string, number>> = {},
): LigneRepliee {
  const etat =
    avancement.etat === 'fait'
      ? 'fait'
      : avancement.etat === 'a-lire'
        ? 'à lire'
        : avancement.etat === 'a-venir'
          ? 'à venir'
          : `${String(avancement.faites)} / ${String(avancement.total)} séries`;
  if (bloc.kind === 'circuit') {
    return {
      titre: `${titreRythme(bloc.rythme, bloc.exs.length)} · ${bloc.exs.map((e) => e.name).join(' + ')}`,
      prescription: `${String(bloc.tours)} tour${bloc.tours > 1 ? 's' : ''}`,
      etat,
    };
  }
  const { ex } = bloc;
  const kg = chargesAjustees[ex.id];
  return {
    titre: ex.name,
    prescription:
      kg === undefined || kg === ex.load.kg
        ? ex.loadLine
        : loadLine(ex.sets, ex.work, { ...ex.load, kg }),
    etat,
  };
}

/**
 * §4 — L'échauffement est-il replié ?
 *
 * Replié dès que le travail a commencé (une série validée), que tout est
 * coché, ou que la séance est terminée. PAS au seul appui sur « Démarrer » :
 * c'est à ce moment-là qu'on lit la liste pour s'échauffer. Le choix fait à
 * la main (`choix`) l'emporte toujours.
 */
export function echauffementReplie(e: {
  coches: number;
  total: number;
  seriesValidees: number;
  terminee: boolean;
  /** `true` = ouvert à la main, `false` = replié à la main, `null` = pas touché. */
  choix: boolean | null;
}): boolean {
  if (e.choix !== null) return !e.choix;
  return e.terminee || e.seriesValidees > 0 || (e.total > 0 && e.coches >= e.total);
}
