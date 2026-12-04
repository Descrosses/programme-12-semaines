/**
 * Les conditions d'un programme, jugées sur des réponses
 * (`regles-orientation-programmes.md`). Pur : aucun React, aucune base.
 *
 * Un programme ne correspond que si TOUTES ses conditions passent. Les
 * réponses viennent des sept questions du premier lancement
 * (`engine/premierLancement.ts`, qui les traduit dans ce vocabulaire) : le
 * bilan sportif long, qui les fournissait avant, est retiré de l'appli
 * (Guillaume, 4 décembre).
 */

import type { RegleOrientation } from '../data/orientationProgrammes';

/**
 * Les réponses que lisent les règles. Les noms (`q3`, `q9`…) sont ceux des
 * questions de l'ancien bilan, gardés parce que le .md des règles les cite.
 */
export interface Reponses {
  /** Sexe : LADIES seulement (§5). */
  q2?: { sexe?: string };
  /** Objectif principal. */
  q3?: string;
  /** Niveau. */
  q9?: string;
  /** Exercices maîtrisés. */
  q11?: readonly string[];
  /** Séances par semaine. */
  q12?: string;
  /** Disponibilités : minutes possibles, jour par jour. */
  q13?: Readonly<Record<string, string>>;
  /** Lieu. */
  q14?: string;
}

const nombre = (v: unknown) => parseFloat(String(v ?? '').replace(',', '.'));
const fr = (n: number) => String(n).replace('.', ',');

/** Les raisons d'une règle, ou `null` si une seule condition manque. */
export function raisonsDe(r: RegleOrientation, A: Reponses): string[] | null {
  const q3 = A.q3 ?? '';
  const q9 = A.q9 ?? '';
  const q11 = A.q11 ?? [];
  const q14 = A.q14 ?? '';
  const sexe = A.q2?.sexe ?? '';
  const seances = nombre(A.q12);
  const jours = Object.values(A.q13 ?? {}).filter((m) => nombre(m) >= r.minutes).length;

  if (!r.objectifs.includes(q3)) return null;
  if (r.niveaux !== null && !r.niveaux.includes(q9)) return null;
  if (!r.exercices.every((e) => q11.includes(e))) return null;
  if (!(seances >= r.seancesMin)) return null;
  if (jours < r.jours) return null;
  if (r.lieux !== null && !r.lieux.includes(q14)) return null;
  if (r.sexe !== null && sexe !== r.sexe) return null;

  const raisons = [`objectif : ${q3.charAt(0).toLowerCase()}${q3.slice(1)}`];
  if (r.niveaux !== null) raisons.push(`niveau : ${q9.charAt(0).toLowerCase()}${q9.slice(1)}`);
  if (r.exercices.length) raisons.push('squat, développé couché et soulevé de terre maîtrisés');
  raisons.push(`${fr(seances)} séances par semaine`);
  raisons.push(`${jours} jours à ${r.minutes} min ou plus`);
  if (r.lieux !== null) raisons.push(`lieu : ${q14.toLowerCase()}`);
  return raisons;
}
