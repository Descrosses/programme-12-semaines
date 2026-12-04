/**
 * Le premier lancement : des sept réponses courtes à UN programme recommandé
 * (`regles-premier-lancement.md`, VALIDÉ le 4 décembre).
 *
 * Les règles sont celles de `regles-orientation-programmes.md`, inchangées :
 * les réponses courtes sont TRADUITES dans le format du bilan, puis jugées
 * par `raisonsDe` — une seule vérité, pas une seconde table de conditions.
 *
 * Fonctions pures. Les réponses de sécurité ne sont jamais enregistrées :
 * elles ne font que passer ici.
 */

import { FAMILLES, programmeParId } from '../data/catalogue';
import {
  MASS_POINT_DE_DEPART,
  MAX_SUGGESTIONS,
  REGLES_ORIENTATION,
  type RegleOrientation,
} from '../data/orientationProgrammes';
import { SECURITE } from '../data/premierLancement';
import { WEEK_DAYS } from '../data/femmes/programme';
import { moduleParId } from '../programmes/registre';
import { raisonsDe, type Reponses } from './orientation';

/** L'indice de la réponse choisie à chaque question (`QUESTIONS`). */
export interface ReponsesCourtes {
  objectif: number;
  sexe: number;
  niveau: number;
  seances: number;
  duree: number;
  lieu: number;
  /** La question en plus de POWER ; absente tant qu'elle n'est pas posée. */
  barres?: boolean;
  /** Les situations cochées (indices de `SECURITE.situations`). */
  securite: readonly number[];
}

/** Indices de la question 1. */
export const OBJECTIF = { force: 0, muscle: 1, renfort: 2, poids: 3, programme: 4 } as const;

// Les libellés du bilan (ceux que lisent les règles d'orientation).
const Q3 = [
  'Devenir plus fort',
  'Prendre du muscle',
  'Reprendre le sport',
  'Perdre du poids / de la masse grasse',
  '',
];
const SEXE = ['Femme', 'Homme', ''];
const Q9 = [
  'Jamais pratiqué',
  "Débutant (moins d'1 an)",
  'Intermédiaire (1 à 3 ans)',
  'Confirmé (3 à 5 ans)',
];
const SEANCES = [2, 3, 4, 5];
const MINUTES = [20, 45, 60];
const Q14 = ['Salle', 'Domicile', 'Plusieurs lieux'];
const BARRES = ['Squat avec barre', 'Développé couché', 'Soulevé de terre'];

/** Les réponses courtes, dans le format que lisent les règles d'orientation. */
export function versReponses(r: ReponsesCourtes): Reponses {
  const seances = SEANCES[r.seances] ?? 0;
  const minutes = MINUTES[r.duree] ?? 0;
  // « N séances de M minutes » = N jours disponibles à M minutes.
  const q13 = Object.fromEntries(
    Array.from({ length: seances }, (_, i) => [`jour${i}`, String(minutes)]),
  );
  return {
    q2: { sexe: SEXE[r.sexe] ?? '' },
    q3: Q3[r.objectif] ?? '',
    q9: Q9[r.niveau] ?? '',
    q11: r.barres === true ? BARRES : [],
    q12: String(seances),
    q13,
    q14: Q14[r.lieu] ?? '',
  };
}

const regleDe = (programme: string) =>
  REGLES_ORIENTATION.find((x) => x.programme === programme) as RegleOrientation;

/** §3 — faut-il poser la question des trois barres ? (POWER peut correspondre.) */
export function demandeLesBarres(r: Omit<ReponsesCourtes, 'barres'>): boolean {
  return raisonsDe(regleDe('power12'), versReponses({ ...r, barres: true })) !== null;
}

export interface ProgrammeRecommande {
  programme: string;
  nom: string;
  sousTitre: string;
  /** « 12 semaines », « 5 séances par semaine »… lus dans la règle et le catalogue. */
  faits: string[];
  raisons: string[];
}

export type Recommandation =
  /** §4 — une situation cochée : aucune recommandation. */
  | { type: 'securite' }
  /** « J'ai déjà mon programme » → ME, MYSELF & I. */
  | { type: 'programme' }
  /** « Perdre du poids » : aucun programme, aucune promesse. */
  | { type: 'poids' }
  | { type: 'aucun' }
  | {
      type: 'recommande';
      principal: ProgrammeRecommande;
      autre: ProgrammeRecommande | null;
      /** MASS FORCE recommandé en attendant HYPERTROPHIE. */
      massBientot: boolean;
    };

function raisonsLisibles(regle: RegleOrientation, r: ReponsesCourtes): string[] {
  const out: string[] = [];
  if (r.objectif === OBJECTIF.force) out.push('Tu veux gagner en force et en explosivité');
  else if (r.objectif === OBJECTIF.muscle) out.push('Tu veux prendre du muscle');
  else out.push('Tu veux te renforcer ou reprendre le sport');
  if (regle.exercices.length > 0)
    out.push('Tu maîtrises squat, développé couché et soulevé de terre');
  const n = SEANCES[r.seances] ?? 0;
  out.push(
    regle.minutes >= 60
      ? `Tu as ${n} jours d’au moins ${regle.minutes} minutes`
      : `Tu as ${n} séances possibles par semaine`,
  );
  return out;
}

/**
 * Les séances par semaine du PROGRAMME, lues dans ses séances — pas le
 * minimum qu'exige la règle d'orientation (LADIES demande 3 séances possibles
 * et en programme 3 puis 4). `null` si rien ne permet de le dire.
 */
export function seancesParSemaine(programmeId: string): string | null {
  const nombres =
    programmeId === 'femmes8'
      ? Object.values(WEEK_DAYS).map((jours) => jours.length)
      : // La semaine type, comme pour la nutrition (`joursDeLaSemaine(1)`).
        [moduleParId(programmeId)?.joursDeLaSemaine(1).length ?? 0];
  const min = Math.min(...nombres);
  const max = Math.max(...nombres);
  if (!(min > 0)) return null;
  return min === max ? `${min} séances par semaine` : `${min} à ${max} séances par semaine`;
}

function decrire(regle: RegleOrientation, r: ReponsesCourtes): ProgrammeRecommande | null {
  const p = programmeParId(regle.programme);
  if (p === null || p.statut !== 'disponible') return null;
  return {
    programme: regle.programme,
    nom: p.nom,
    sousTitre: FAMILLES.find((f) => f.id === regle.famille)?.sousTitre ?? '',
    faits: [
      `${p.dureeSemaines} semaines`,
      seancesParSemaine(regle.programme),
      regle.lieux === null ? 'Maison ou salle' : 'En salle',
    ].filter((f): f is string => f !== null),
    raisons: raisonsLisibles(regle, r),
  };
}

/** §4 et §5 — ce que l'écran « Ton programme » doit montrer. */
export function recommander(r: ReponsesCourtes): Recommandation {
  if (r.securite.some((i) => i >= 0 && i < SECURITE.situations.length)) {
    return { type: 'securite' };
  }
  if (r.objectif === OBJECTIF.programme) return { type: 'programme' };
  if (r.objectif === OBJECTIF.poids) return { type: 'poids' };

  const A = versReponses(r);
  const trouves: ProgrammeRecommande[] = [];
  let massBientot = false;
  // L'ordre de REGLES_ORIENTATION est celui du §5 : POWER, MASS, LADIES.
  for (const regle of REGLES_ORIENTATION) {
    if (raisonsDe(regle, A) === null) continue;
    const d = decrire(regle, r);
    if (d === null) continue;
    if (regle.famille === MASS_POINT_DE_DEPART.famille) {
      const depart = programmeParId(MASS_POINT_DE_DEPART.programme);
      massBientot = depart !== null && depart.statut !== 'disponible';
    }
    trouves.push(d);
  }
  const principal = trouves[0];
  if (principal === undefined) return { type: 'aucun' };
  return {
    type: 'recommande',
    principal,
    // Au plus deux programmes (réponse G des règles d'orientation).
    autre: (MAX_SUGGESTIONS > 1 ? trouves[1] : undefined) ?? null,
    massBientot: massBientot && principal.programme === 'mass-force',
  };
}

/** §6 — le prochain lundi (aujourd'hui si on est lundi), en `AAAA-MM-JJ`. */
export function prochainLundi(aujourdhuiIso: string): string {
  const d = new Date(`${aujourdhuiIso}T12:00:00`);
  const jour = d.getDay(); // 0 = dimanche, 1 = lundi
  d.setDate(d.getDate() + ((8 - jour) % 7));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
