/**
 * Les textes du calendrier souple (`regles-calendrier-souple.md`, §2 à §4).
 * Aucune logique : des phrases, composées avec ce que le moteur a calculé.
 * Le test rejoue l'exemple du .md et compare mot pour mot.
 */
import { DAY_LABELS, type DayIndex } from './types';

/** « semaine 5 » ; la semaine 0 de POWER est sa semaine de test. */
export const nomSemaine = (week: number) => (week === 0 ? 'semaine de test' : `semaine ${week}`);

/** « Vendredi, semaine 5 ». */
export const nomSeance = (s: { week: number; day: DayIndex }) =>
  `${DAY_LABELS[s.day]}, ${nomSemaine(s.week)}`;

const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

export const TEXTES_CALENDRIER = {
  retardTitre: 'En retard cette semaine',
  retardOuvrir: 'Ouvrir',
  retardNonFaite: 'Non faite',

  repriseTitre: 'Tu reprends ?',
  derniere: (nom: string) => `Ta dernière séance : ${nom}.`,
  aucuneCommencee: 'Tu n’as pas encore commencé de séance.',
  passees: (n: number) =>
    `Depuis, ${n} ${pluriel(n, 'séance est passée', 'séances sont passées')} au calendrier.`,

  reprendre: 'Reprendre où j’en étais',
  reprendreDetail: (nom: string, date: string, finAvant: string, finApres: string) =>
    `${nom}, le ${date}. La fin du programme passe du ${finAvant} au ${finApres}.`,

  continuer: 'Continuer au calendrier',
  continuerAujourdhui: (week: number) => `${nomSemaine(week).replace(/^s/, 'S')} dès aujourd’hui.`,
  continuerPlusTard: (week: number, date: string) =>
    `${nomSemaine(week).replace(/^s/, 'S')}, à partir du ${date}.`,
  continuerFini: 'Le calendrier du programme est terminé.',
  marquees: (n: number) =>
    n === 0
      ? ''
      : `${pluriel(n, 'La séance passée est marquée', `Les ${n} séances passées sont marquées`)} « non ${pluriel(n, 'faite', 'faites')} ».`,

  /**
   * §3 « Après une longue pause » : dès 3 semaines de pause, jamais de charge
   * baissée seule. Une pause de N semaines entières = un retard de plus de
   * N − 1 semaines : la phrase dit ce qui est vrai, pas l'arrondi.
   */
  prudence: (semaines: number) =>
    `Après plus de ${semaines - 1} semaines sans séance, tes charges d’avant peuvent être trop lourdes. Baisse-les si besoin : la suite repart de ce que tu fais réellement.`,
  recommencer: 'Tu peux aussi recommencer le programme.',

  pauseEnCours: (date: string) => `Reprise ${date}`,
  pauseEnCoursDetail: 'Ta pause se retire dans Réglages tant que tu n’as pas repris.',

  /** Écran Semaine et Réglages. */
  pause: (semaines: number) => `Pause de ${semaines} ${pluriel(semaines, 'semaine', 'semaines')}`,
  pauseAvant: (semaines: number, nom: string) =>
    `Pause de ${semaines} ${pluriel(semaines, 'semaine', 'semaines')} avant ${nom}`,
  retirer: 'Retirer',
  pauseFigee: 'La reprise est commencée : cette pause ne se retire plus.',
} as const;
