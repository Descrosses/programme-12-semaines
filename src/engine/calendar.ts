/**
 * Calendrier du programme.
 *
 * ANCRE : le LUNDI du combine initial (`settings.startDate`), saisi une fois en
 * Réglages. Une séance ne se date JAMAIS à partir de la date du jour où on
 * consulte l'écran : `dateFor()` ne lit pas l'horloge, et deux ouvertures de
 * l'appli à deux dates différentes donnent exactement le même calendrier.
 *
 *   S0  lundi    = J+0   sauts, sprints, squat 1RM
 *   S0  mardi    = J+1   tractions lestées 1RM
 *   S0  jeudi    = J+3   deadlift 1RM
 *   S0  vendredi = J+4   bench 1RM, ab wheel
 *   S0  samedi   = J+5   tractions strictes max, leg raise, farmer
 *   S0  dimanche = J+6   repos complet
 *   S1  lundi    = J+7   ← début réel du programme, semaine pleine
 *   S2  lundi    = J+14  … puis rythme hebdomadaire régulier
 *
 * Le mercredi et le dimanche de la semaine 0 sont vides : ce sont les repos qui
 * séparent les efforts de tirage (§ restructuration du combine). Ils ne sont
 * pas dans `WEEK_DAYS[0]`, donc aucune séance ne s'y crée.
 *
 * Une seule formule couvre tout, semaine 0 comprise :
 *   J + semaine × 7 + décalage du jour.
 * La semaine 0 occupe la première semaine calendaire, la semaine 1 la suivante.
 * Plus aucun cas particulier, contrairement à la version à 3 jours.
 */

import { SEMAINES, joursDeLaSemaine } from '../data/program';
import type { StructureProgramme } from '../programmes/types';

/**
 * La structure par défaut : celle de POWER 12.
 *
 * Elle existe parce que le calendrier est appelé depuis une vingtaine
 * d'endroits, dont beaucoup de tests écrits avant qu'un second programme soit
 * envisageable. La rendre obligatoire n'aurait rien prouvé de plus et aurait
 * noyé le vrai changement sous des mises à jour mécaniques.
 *
 * Elle disparaîtra le jour où un second programme sera jouable : à ce
 * moment-là, laisser un défaut deviendrait une source d'erreur silencieuse.
 */
const STRUCTURE_PAR_DEFAUT: StructureProgramme = { semaines: SEMAINES, joursDeLaSemaine };
import { DAY_LABELS, type DayIndex, type WeekIndex } from '../data/types';

/**
 * Décalage en jours depuis le lundi de la semaine de programme.
 *
 * Depuis que `DayIndex` couvre les sept jours réels, c'est l'identité — mais on
 * garde la fonction nommée plutôt que d'écrire `day` partout : le jour du
 * programme et le décalage calendaire sont deux idées distinctes, et les
 * confondre est exactement ce qui a produit le bug de rangement du combine.
 */
const dayOffset = (day: DayIndex): number => day;

const MS_PER_DAY = 86_400_000;

/** `YYYY-MM-DD` → Date à midi UTC (immunise contre les fuseaux et l'heure d'été). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y!, (m ?? 1) - 1, d ?? 1, 12, 0, 0));
}

export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return formatDate(new Date(parseDate(iso).getTime() + days * MS_PER_DAY));
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseDate(toIso).getTime() - parseDate(fromIso).getTime()) / MS_PER_DAY);
}

/**
 * Décalage, en jours depuis `startDate`, d'une case du calendrier.
 *
 * ── Pourquoi `premiereSemaine` existe ─────────────────────────────────────
 *
 * Ce calcul valait `week * 7 + jour`, ce qui pose implicitement que la date de
 * début est le lundi de la SEMAINE 0. C'est vrai pour POWER 12, qui commence
 * par un combine initial en semaine 0.
 *
 * Ce ne l'est pas pour un programme qui démarre en semaine 1. MASS 4 est dans
 * ce cas : sa date de début est le lundi de sa première séance, et l'ancien
 * calcul plaçait cette première séance SEPT JOURS plus tard. L'écran des
 * réglages l'avouait sans le savoir — « lundi de la semaine 1 : 12 octobre »
 * juste au-dessus de « Semaine 1 le lundi 19 octobre ».
 *
 * La première semaine du programme est donc l'origine, quelle que soit sa
 * valeur. Pour POWER 12 elle vaut 0 et rien ne change — c'est la valeur par
 * défaut, et l'empreinte du programme le vérifie.
 */
export function offsetFor(week: WeekIndex, day: DayIndex, premiereSemaine = 0): number {
  return (week - premiereSemaine) * 7 + dayOffset(day);
}

/** La première semaine d'un programme, qui sert d'origine au calendrier. */
function premiereSemaineDe(prog: StructureProgramme): number {
  return prog.semaines[0] ?? 0;
}

/**
 * Une PAUSE du calendrier (`regles-calendrier-souple.md`, §3) : N semaines
 * entières insérées juste AVANT une séance.
 *
 * La séance désignée et toutes celles qui la suivent glissent de N semaines ;
 * celles d'avant gardent leur date. Par semaines entières : un lundi reste un
 * lundi, l'ordre et l'écart entre les séances, écrits par le programme, sont
 * gardés.
 */
export interface PauseCalendrier {
  /** La case de la séance de reprise. */
  semaine: number;
  jour: DayIndex;
  /** Nombre de semaines insérées, au moins 1. */
  semaines: number;
  /** `YYYY-MM-DD` — le jour où la pause a été posée. */
  poseLe: string;
}

/** Aucune pause : le calendrier d'avant, au jour près. */
export const SANS_PAUSE: readonly PauseCalendrier[] = [];

/** Jours de glissement d'une case : 7 × les semaines des pauses qui la précèdent. */
export function glissement(
  week: number,
  day: DayIndex,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): number {
  let semaines = 0;
  for (const p of pauses) {
    const apres = week > p.semaine || (week === p.semaine && day >= p.jour);
    if (apres && p.semaines > 0) semaines += Math.floor(p.semaines);
  }
  return semaines * 7;
}

/** Date d'une séance. */
export function dateFor(
  startDate: string,
  week: WeekIndex,
  day: DayIndex,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): string {
  return addDays(
    startDate,
    offsetFor(week, day, premiereSemaineDe(prog)) + glissement(week, day, pauses),
  );
}

export interface ScheduledSession {
  week: WeekIndex;
  day: DayIndex;
  date: string;
  label: string;
}

/** Toutes les séances du programme, dans l'ordre chronologique. */
export function schedule(
  startDate: string,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): ScheduledSession[] {
  const out: ScheduledSession[] = [];
  for (const week of prog.semaines) {
    for (const day of prog.joursDeLaSemaine(week)) {
      out.push({
        week,
        day,
        date: dateFor(startDate, week, day, prog, pauses),
        label: DAY_LABELS[day],
      });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export type TodayState =
  /** Une séance est prévue aujourd'hui. */
  | { kind: 'session'; session: ScheduledSession }
  /** Jour de repos : on annonce la prochaine séance. */
  | { kind: 'rest'; next: ScheduledSession; daysUntil: number }
  /** Le programme n'a pas encore commencé. */
  | { kind: 'before'; first: ScheduledSession; daysUntil: number }
  /** Les 12 semaines sont derrière. */
  | { kind: 'finished'; last: ScheduledSession };

/**
 * Écran « Aujourd'hui » : que fait-on maintenant ?
 * @param todayIso date du jour, `YYYY-MM-DD`
 */
export function locateToday(
  startDate: string,
  todayIso: string,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): TodayState | null {
  if (!startDate) return null;
  const all = schedule(startDate, prog, pauses);
  if (all.length === 0) return null;
  const first = all[0]!;
  const last = all[all.length - 1]!;

  const exact = all.find((s) => s.date === todayIso);
  if (exact) return { kind: 'session', session: exact };

  if (todayIso < first.date) {
    return { kind: 'before', first, daysUntil: daysBetween(todayIso, first.date) };
  }
  const next = all.find((s) => s.date > todayIso);
  if (!next) return { kind: 'finished', last };
  return { kind: 'rest', next, daysUntil: daysBetween(todayIso, next.date) };
}

/**
 * La prochaine séance À FAIRE — pas simplement la prochaine au calendrier.
 *
 * Le défaut corrigé : l'accueil annonçait « prochaine séance » en pointant
 * la case du jour, sans jamais regarder si elle était déjà terminée. Qui
 * finit sa séance du vendredi le jeudi soir se voyait proposer, le vendredi,
 * d'ouvrir celle qu'il venait de faire — et le bouton ne basculait jamais
 * sur la suivante.
 *
 * La règle tient en une phrase : la première séance datée d'aujourd'hui ou
 * plus tard qui n'est pas terminée. Une séance commencée mais pas finie en
 * fait partie, et c'est voulu — c'est précisément celle qu'on veut rouvrir.
 *
 * Les séances MANQUÉES, elles, restent en arrière : une case non faite d'il y
 * a trois semaines ne doit pas devenir « la prochaine », sinon le bouton
 * resterait bloqué sur un passé qu'on a décidé de laisser derrière.
 *
 * `planifiees` est attendu dans l'ordre des dates — c'est ce que rend
 * `schedule`.
 */
export function prochaineSeance(
  planifiees: readonly ScheduledSession[],
  todayIso: string,
  estFaite: (s: ScheduledSession) => boolean,
): ScheduledSession | null {
  return planifiees.find((s) => s.date >= todayIso && !estFaite(s)) ?? null;
}

/** Séance précédant immédiatement une case donnée, pour la navigation manuelle. */
export function previousSession(
  startDate: string,
  week: WeekIndex,
  day: DayIndex,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): ScheduledSession | null {
  const all = schedule(startDate, prog, pauses);
  const i = all.findIndex((s) => s.week === week && s.day === day);
  return i > 0 ? all[i - 1]! : null;
}

export function nextSession(
  startDate: string,
  week: WeekIndex,
  day: DayIndex,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): ScheduledSession | null {
  const all = schedule(startDate, prog, pauses);
  const i = all.findIndex((s) => s.week === week && s.day === day);
  return i >= 0 && i < all.length - 1 ? all[i + 1]! : null;
}

/**
 * Semaine de programme en cours, pour dater une photo ou un relevé.
 *
 * On prend la semaine de la dernière séance déjà passée : entre le dimanche de
 * la semaine 3 et le lundi de la semaine 4, on est encore « en semaine 3 », ce
 * qui est la lecture naturelle quand on se photographie le lundi matin.
 * `null` tant que le calendrier n'a pas d'ancre.
 */
export function currentWeek(
  startDate: string,
  todayIso: string,
  prog: StructureProgramme = STRUCTURE_PAR_DEFAUT,
  pauses: readonly PauseCalendrier[] = SANS_PAUSE,
): WeekIndex | null {
  if (!startDate) return null;
  const all = schedule(startDate, prog, pauses);
  /*
   * Un programme sans aucune séance — le module « indisponible » d'un cycle
   * dont le programme est inconnu — n'a pas de semaine en cours. Lire
   * `all[0]` sans garde faisait planter l'App au démarrage de ce cycle.
   */
  const first = all[0];
  if (first === undefined) return null;
  if (todayIso < first.date) return first.week;
  let week = first.week;
  for (const s of all) {
    if (s.date > todayIso) break;
    week = s.week;
  }
  return week;
}

/** Numéro de jour ISO d'une date `YYYY-MM-DD` (0 = dimanche … 6 = samedi). */
export function weekdayOf(iso: string): number {
  return parseDate(iso).getUTCDay();
}

/** L'ancre du calendrier doit être un lundi : tout le reste en découle. */
export function isMonday(iso: string): boolean {
  return weekdayOf(iso) === 1;
}

/** Lundi le plus proche d'une date, pour proposer une correction d'ancre. */
export function nearestMonday(iso: string): string {
  const delta = 1 - weekdayOf(iso); // -5 … +1 ; 0 si déjà lundi
  return addDays(iso, delta < -3 ? delta + 7 : delta);
}

/** « samedi 8 mars », pour l'en-tête de l'écran Aujourd'hui. */
export function humanDate(iso: string): string {
  const d = parseDate(iso);
  const jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const mois = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ];
  return `${jours[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')} ${mois[d.getUTCMonth()]}`;
}

/**
 * « 19 octobre » — la date SANS son jour de la semaine.
 *
 * Pour les endroits où le jour est déjà écrit à côté. Sur l'écran Semaine,
 * chaque ligne porte déjà « LUN » dans sa colonne de gauche : répéter « lundi »
 * trois centimètres plus loin poussait la date sur une seconde ligne, et la
 * seconde ligne ne contenait que le mois.
 */
export function humanDateShort(iso: string): string {
  const d = parseDate(iso);
  const mois = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ];
  return `${String(d.getUTCDate()).padStart(2, '0')} ${mois[d.getUTCMonth()]}`;
}
