/**
 * Le calendrier souple (`regles-calendrier-souple.md`, VALIDÉ le 5 décembre).
 * Pur : aucun React, aucune base, aucune horloge.
 *
 * Trois idées, et rien d'autre :
 * - les séances EN RETARD de la semaine en cours (§2) ;
 * - la séance DE REPRISE et la carte « Tu reprends ? » (§3) ;
 * - la PAUSE : des semaines entières insérées avant la séance de reprise.
 *
 * Le programme ne change pas : une séance reste rangée sous sa case
 * (semaine, jour). Seule sa date glisse, et jamais seule.
 */

import type { DayIndex } from '../data/types';
import { addDays, daysBetween, type PauseCalendrier, type ScheduledSession } from './calendar';

/** Les seuils du .md (§3, §9 points 1 et 3), relus par le test. */
export const CALENDRIER_SOUPLE = {
  /** Retard de la séance de reprise, en jours, qui affiche la carte. */
  retardCarteJours: 7,
  /** Semaines de pause à partir desquelles la phrase de prudence s'ajoute. */
  semainesPrudence: 3,
} as const;

/**
 * L'état d'une case, tel que le téléphone le sait.
 * - `commencee` : au moins une série validée, ou séance terminée ;
 * - `non-faite` : marquée « non faite » par la personne ;
 * - `vierge` : rien.
 */
export type EtatSeance = 'commencee' | 'non-faite' | 'vierge';

export type EtatDe = (s: { week: number; day: DayIndex }) => EtatSeance;

/** L'état de chaque case, à partir des lignes de la base. */
export function etatDesSeances(
  seances: readonly { week: number; day: number; status: string }[],
  series: readonly { week: number; day: number }[],
): EtatDe {
  const cle = (w: number, d: number) => `${String(w)}-${String(d)}`;
  const commencees = new Set<string>();
  const nonFaites = new Set<string>();
  for (const s of series) commencees.add(cle(s.week, s.day));
  for (const s of seances) {
    if (s.status === 'done') commencees.add(cle(s.week, s.day));
    else if (s.status === 'skipped') nonFaites.add(cle(s.week, s.day));
  }
  return (s) => {
    const k = cle(s.week, s.day);
    /* Une séance commencée puis marquée « non faite » reste passée (geste existant). */
    if (nonFaites.has(k)) return 'non-faite';
    return commencees.has(k) ? 'commencee' : 'vierge';
  };
}

/**
 * §2 — Les séances en retard de la semaine en cours : datées d'avant
 * aujourd'hui, ni commencées ni marquées « non faites ».
 *
 * « De la semaine en cours » se lit deux fois : la semaine du PROGRAMME où
 * l'on est (`semaineEnCours`), et les six jours du calendrier qui précèdent.
 * Sans cette seconde borne, après une reprise, une séance sautée trois
 * semaines plus tôt reviendrait « en retard cette semaine ».
 */
export function seancesEnRetard(
  planifiees: readonly ScheduledSession[],
  todayIso: string,
  semaineEnCours: number | null,
  etat: EtatDe,
): ScheduledSession[] {
  if (semaineEnCours === null) return [];
  return planifiees.filter(
    (s) =>
      s.week === semaineEnCours &&
      s.date < todayIso &&
      daysBetween(s.date, todayIso) <= 6 &&
      etat(s) === 'vierge',
  );
}

/**
 * §3 — La séance de reprise : celle qui suit, dans l'ordre du programme, la
 * dernière séance commencée. Les séances marquées « non faites » sont
 * passées. Sans aucune séance commencée : la première du programme.
 *
 * `null` quand il ne reste rien après la dernière séance commencée.
 */
export function seanceDeReprise(
  planifiees: readonly ScheduledSession[],
  etat: EtatDe,
): ScheduledSession | null {
  let derniere = -1;
  planifiees.forEach((s, i) => {
    if (etat(s) === 'commencee') derniere = i;
  });
  for (let i = derniere + 1; i < planifiees.length; i += 1) {
    if (etat(planifiees[i]!) !== 'non-faite') return planifiees[i]!;
  }
  return null;
}

export interface Reprise {
  /** La dernière séance commencée ; `null` si aucune ne l'a été. */
  derniere: ScheduledSession | null;
  /** La séance de reprise, à sa date ACTUELLE (en retard). */
  seance: ScheduledSession;
  /** Les séances passées au calendrier depuis, séance de reprise comprise. */
  passees: ScheduledSession[];
  /** Nombre de semaines entières à insérer. */
  semaines: number;
  /** La date de la séance de reprise une fois la pause posée. */
  nouvelleDate: string;
  /** La fin du programme, avant et après. */
  finAvant: string;
  finApres: string;
  /** Ce que « Continuer au calendrier » ouvre : la première séance d'aujourd'hui ou après. */
  auCalendrier: ScheduledSession | null;
  /** §3 « Après une longue pause » : phrase et lien dès 3 semaines. */
  prudence: boolean;
}

/**
 * §3 — Faut-il afficher « Tu reprends ? » ?
 *
 * Oui quand la séance de reprise est datée d'au moins 7 jours avant
 * aujourd'hui. Qui saute une séance de temps en temps et continue ne la voit
 * jamais : sa séance de reprise avance avec lui.
 */
export function repriseProposee(
  planifiees: readonly ScheduledSession[],
  todayIso: string,
  etat: EtatDe,
): Reprise | null {
  const seance = seanceDeReprise(planifiees, etat);
  if (seance === null) return null;
  const retard = daysBetween(seance.date, todayIso);
  if (retard < CALENDRIER_SOUPLE.retardCarteJours) return null;

  const debut = planifiees.indexOf(seance);
  const suite = planifiees.slice(debut);
  /* Le plus petit nombre de semaines qui amène la reprise à aujourd'hui ou plus tard. */
  const semaines = Math.ceil(retard / 7);
  const fin = planifiees[planifiees.length - 1]!;
  let derniere: ScheduledSession | null = null;
  for (const s of planifiees.slice(0, debut)) if (etat(s) === 'commencee') derniere = s;

  return {
    derniere,
    seance,
    passees: suite.filter((s) => s.date < todayIso && etat(s) === 'vierge'),
    semaines,
    nouvelleDate: addDays(seance.date, semaines * 7),
    finAvant: fin.date,
    finApres: addDays(fin.date, semaines * 7),
    auCalendrier: suite.find((s) => s.date >= todayIso) ?? null,
    prudence: semaines >= CALENDRIER_SOUPLE.semainesPrudence,
  };
}

/** La pause que pose « Reprendre où j'en étais ». */
export function pauseDeReprise(r: Reprise, todayIso: string): PauseCalendrier {
  return {
    semaine: r.seance.week,
    jour: r.seance.day,
    semaines: r.semaines,
    poseLe: todayIso,
  };
}

/**
 * §4 — La pause qu'on peut retirer : la DERNIÈRE posée, et seulement tant
 * que sa séance de reprise n'est pas commencée. Après, la retirer changerait
 * la date de séances faites.
 */
export function pauseRetirable(
  pauses: readonly PauseCalendrier[],
  etat: EtatDe,
): PauseCalendrier | null {
  const p = pauses[pauses.length - 1];
  if (p === undefined) return null;
  return etat({ week: p.semaine, day: p.jour }) === 'commencee' ? null : p;
}

/**
 * La pause où l'on se trouve aujourd'hui : posée, et sa séance de reprise
 * n'est pas encore arrivée. Aujourd'hui l'annonce (« Reprise vendredi… »).
 */
export function pauseEnCours(
  planifiees: readonly ScheduledSession[],
  pauses: readonly PauseCalendrier[],
  todayIso: string,
): { pause: PauseCalendrier; reprise: ScheduledSession } | null {
  for (const pause of pauses) {
    const reprise = planifiees.find((s) => s.week === pause.semaine && s.day === pause.jour);
    if (reprise === undefined) continue;
    const debut = addDays(reprise.date, -pause.semaines * 7);
    if (todayIso >= debut && todayIso < reprise.date) return { pause, reprise };
  }
  return null;
}
