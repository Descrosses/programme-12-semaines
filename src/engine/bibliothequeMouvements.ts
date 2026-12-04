/**
 * La bibliothèque des mouvements : une fiche par planche de MAJK, rangée par
 * groupe musculaire (`regles-bibliotheque-mouvements.md`, VALIDÉ le 4
 * décembre).
 *
 * Fonctions pures, lecture seule : rien n'est écrit en base, aucune séance
 * ne change.
 *
 * - Une fiche = une PLANCHE (un fichier). Deux exercices qui partagent une
 *   planche n'ont qu'une carte (le Speed Squat montre le Back Squat).
 * - Un groupe est PRINCIPAL si un muscle principal y mène, SECONDAIRE sinon
 *   (si un muscle secondaire y mène). Un muscle que la correspondance ne
 *   connaît pas ne mène à rien : on ne devine jamais un groupe.
 * - N'y entrent pas : LADIES (aucune planche), les illustrations importées
 *   (contenus de tiers), les fiches déposées à la main.
 */

import {
  CORRESPONDANCE_GROUPES,
  GROUPES_MUSCULAIRES,
  MUSCLES_REMPLACANTS_POWER,
  NOMS_A_PLUSIEURS_GROUPES,
  PLANCHES_MASS,
  type GroupeMusculaire,
} from '../data/bibliothequeMouvements';
import { BASE_SESSIONS } from '../data/baseSessions';
import { EXERCISES } from '../data/exercises';
import {
  BIBLIOTHEQUE_LIBRE_POWER,
  FICHES_POWER12,
  MEME_GESTE,
  MOUVEMENT_DU_TEST,
} from '../data/fichesPower12';
import { MUSCLES_ERREURS_POWER12 } from '../data/musclesErreursPower12';
import { blocDeLaSemaine, joursDeLaSemaine } from '../data/program';
import { REMPLACEMENTS_POWER } from '../data/remplacementsPower';
import { specialSession } from '../data/testSessions';
import type { DayIndex } from '../data/types';
import { FICHES_MASS4 } from '../programmes/mass4/fiches';
import { SEANCES_MASS4 } from '../programmes/mass4/seances';
import { FICHES_FORCE } from '../programmes/massforce/fiches';
import { SEANCES_FORCE } from '../programmes/massforce/seances';
import { applyBlockRules } from './getSession';

export type FamilleBibliotheque = 'power' | 'mass';

/** D'où vient la planche (et donc ses muscles), §1 du .md. */
export type OrigineFiche = 'programme-power' | 'remplacant-power' | 'mass';

export interface FicheBibliotheque {
  /** Le fichier de la planche : identifiant de la fiche. */
  fichier: string;
  /** Chemin servi (`fiches/…`), relatif à la base de l'appli. */
  src: string;
  nom: string;
  famille: FamilleBibliotheque;
  origine: OrigineFiche;
  principaux: readonly string[];
  secondaires: readonly string[];
  /** Erreurs à éviter : seulement les 40 planches du programme POWER. */
  erreurs: readonly string[];
  groupesPrincipaux: readonly GroupeMusculaire[];
  groupesSecondaires: readonly GroupeMusculaire[];
  /** Noms de recherche en plus du nom (alias de la bibliothèque POWER). */
  alias: readonly string[];
  /** « POWER CYCLE 1 — le lundi », « Remplaçant possible du Hip Thrust »… */
  auProgramme: readonly string[];
}

// ---------------------------------------------------------------- groupes ---

/** Les groupes d'un nom de muscle écrit, ou `[]` s'il n'est pas dans la table. */
export function groupesDuMuscle(muscle: string): readonly GroupeMusculaire[] {
  const entier = NOMS_A_PLUSIEURS_GROUPES[muscle];
  if (entier !== undefined) return entier;
  for (const [debut, groupes] of CORRESPONDANCE_GROUPES) {
    if (muscle.startsWith(debut)) return groupes;
  }
  return [];
}

export function groupesDe(
  principaux: readonly string[],
  secondaires: readonly string[],
): { principaux: GroupeMusculaire[]; secondaires: GroupeMusculaire[] } {
  const p: GroupeMusculaire[] = [];
  const s: GroupeMusculaire[] = [];
  for (const m of principaux) for (const g of groupesDuMuscle(m)) if (!p.includes(g)) p.push(g);
  for (const m of secondaires)
    for (const g of groupesDuMuscle(m)) if (!p.includes(g) && !s.includes(g)) s.push(g);
  const ordre = (a: GroupeMusculaire, b: GroupeMusculaire) =>
    GROUPES_MUSCULAIRES.indexOf(a) - GROUPES_MUSCULAIRES.indexOf(b);
  return { principaux: p.sort(ordre), secondaires: s.sort(ordre) };
}

// ------------------------------------------------------- au programme de ---

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

function phraseJours(jours: Iterable<DayIndex>): string {
  const noms = [...new Set(jours)].sort((a, b) => a - b).map((j) => `le ${JOURS[j]}`);
  if (noms.length <= 1) return noms.join('');
  return `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
}

/** Fichier → jours où la planche sert dans les semaines 1 à 11 de POWER. */
function joursPower(): Map<string, Set<DayIndex>> {
  const out = new Map<string, Set<DayIndex>>();
  for (let week = 1; week <= 11; week++) {
    const bloc = blocDeLaSemaine(week);
    if (bloc === null) continue;
    for (const day of joursDeLaSemaine(week)) {
      if (specialSession(week, day) !== null) continue;
      const trame = BASE_SESSIONS[day];
      if (!trame) continue;
      for (const slot of applyBlockRules(
        trame.slots.map((s) => ({ ...s })),
        bloc,
        day,
        week,
      )) {
        const fichier = FICHES_POWER12[MEME_GESTE[slot.exId] ?? slot.exId];
        if (fichier === undefined) continue;
        const jours = out.get(fichier) ?? new Set<DayIndex>();
        jours.add(day);
        out.set(fichier, jours);
      }
    }
  }
  return out;
}

function joursDe(
  seances: readonly { jour: DayIndex; ids: readonly string[] }[],
  fiches: Readonly<Record<string, string>>,
): Map<string, Set<DayIndex>> {
  const out = new Map<string, Set<DayIndex>>();
  for (const s of seances)
    for (const id of s.ids) {
      const fichier = fiches[id];
      if (fichier === undefined) continue;
      const jours = out.get(fichier) ?? new Set<DayIndex>();
      jours.add(s.jour);
      out.set(fichier, jours);
    }
  return out;
}

const sansAccents = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .trim();

/** Les exercices du programme POWER qu'une entrée de la bibliothèque peut remplacer. */
function remplacesPar(nom: string, alias: readonly string[]): string[] {
  const noms = new Set([nom, ...alias].map(sansAccents));
  return REMPLACEMENTS_POWER.filter((l) =>
    l.remplacants.some((r) => noms.has(sansAccents(r.exercice))),
  ).map((l) => l.nom);
}

// ----------------------------------------------------------------- fiches ---

function construire(): FicheBibliotheque[] {
  const fiches: FicheBibliotheque[] = [];
  const ajouter = (
    f: Omit<FicheBibliotheque, 'src' | 'groupesPrincipaux' | 'groupesSecondaires'>,
  ) => {
    const g = groupesDe(f.principaux, f.secondaires);
    fiches.push({
      ...f,
      src: `fiches/${f.fichier}`,
      groupesPrincipaux: g.principaux,
      groupesSecondaires: g.secondaires,
    });
  };

  // §3 — POWER, programme : une fiche par planche de FICHES_POWER12.
  const jp = joursPower();
  const tests = new Set(Object.values(MOUVEMENT_DU_TEST));
  for (const [id, fichier] of Object.entries(FICHES_POWER12)) {
    const infos = MUSCLES_ERREURS_POWER12[id];
    if (infos === undefined) continue;
    const jours = jp.get(fichier);
    const auProgramme: string[] = [];
    if (jours !== undefined) auProgramme.push(`POWER CYCLE 1 — ${phraseJours(jours)}`);
    if (id.startsWith('test-') || tests.has(id)) auProgramme.push('POWER CYCLE 1 — au combiné');
    ajouter({
      fichier,
      nom: EXERCISES[id]?.name ?? id,
      famille: 'power',
      origine: 'programme-power',
      principaux: infos.principaux,
      secondaires: infos.secondaires,
      erreurs: infos.erreurs,
      alias: [],
      auProgramme,
    });
  }

  // §5 — POWER, bibliothèque des remplaçants.
  for (const e of BIBLIOTHEQUE_LIBRE_POWER) {
    const m = MUSCLES_REMPLACANTS_POWER[e.nom];
    if (m === undefined) continue;
    const remplace = remplacesPar(e.nom, e.alias ?? []);
    ajouter({
      fichier: e.fichier,
      nom: e.nom,
      famille: 'power',
      origine: 'remplacant-power',
      principaux: m.principaux,
      secondaires: m.secondaires,
      erreurs: [],
      alias: e.alias ?? [],
      auProgramme: remplace.map((n) => `Remplaçant possible : ${n} (POWER, fin de cycle)`),
    });
  }

  // §4 — MASS.
  const jf = joursDe(
    SEANCES_FORCE.map((s) => ({
      jour: s.jour,
      ids: s.lignes.flatMap((l) => l.options.map((o) => o.id)),
    })),
    FICHES_FORCE,
  );
  const jm = joursDe(
    SEANCES_MASS4.map((s) => ({ jour: s.jour, ids: s.lignes.map((l) => l.exerciceId) })),
    FICHES_MASS4,
  );
  for (const p of PLANCHES_MASS) {
    const auProgramme: string[] = [];
    const f = jf.get(p.fichier);
    if (f !== undefined) auProgramme.push(`MASS FORCE — ${phraseJours(f)}`);
    const c = jm.get(p.fichier);
    if (c !== undefined) auProgramme.push(`MASS CONGESTION — ${phraseJours(c)}`);
    ajouter({
      fichier: p.fichier,
      nom: p.nom,
      famille: 'mass',
      origine: 'mass',
      principaux: p.principaux,
      secondaires: p.secondaires,
      erreurs: [],
      alias: [],
      auProgramme,
    });
  }
  return fiches;
}

let cache: readonly FicheBibliotheque[] | null = null;

/** Les 132 fiches, construites une fois. */
export function fichesBibliotheque(): readonly FicheBibliotheque[] {
  cache ??= construire();
  return cache;
}

// ---------------------------------------------------------------- filtres ---

export interface FiltreBibliotheque {
  groupe: GroupeMusculaire | null;
  famille: FamilleBibliotheque | null;
  recherche: string;
}

export interface FicheFiltree {
  fiche: FicheBibliotheque;
  /** Le rôle du groupe filtré dans cette fiche (absent sans filtre de groupe). */
  role?: 'principal' | 'secondaire';
}

const collator = new Intl.Collator('fr', { sensitivity: 'base' });

/**
 * Les fiches qui répondent au filtre. Avec un groupe : celles où il est
 * principal d'abord, puis celles où il est secondaire ; sinon par nom.
 * La recherche lit le nom et les alias, casse et accents ignorés.
 */
export function filtrerBibliotheque(
  fiches: readonly FicheBibliotheque[],
  filtre: FiltreBibliotheque,
): FicheFiltree[] {
  const mots = sansAccents(filtre.recherche).split(/\s+/).filter(Boolean);
  const out: FicheFiltree[] = [];
  for (const fiche of fiches) {
    if (filtre.famille !== null && fiche.famille !== filtre.famille) continue;
    if (mots.length > 0) {
      const textes = [fiche.nom, ...fiche.alias].map(sansAccents);
      if (!textes.some((t) => mots.every((m) => t.includes(m)))) continue;
    }
    if (filtre.groupe === null) {
      out.push({ fiche });
      continue;
    }
    if (fiche.groupesPrincipaux.includes(filtre.groupe)) out.push({ fiche, role: 'principal' });
    else if (fiche.groupesSecondaires.includes(filtre.groupe))
      out.push({ fiche, role: 'secondaire' });
  }
  return out.sort(
    (a, b) =>
      (a.role === 'secondaire' ? 1 : 0) - (b.role === 'secondaire' ? 1 : 0) ||
      collator.compare(a.fiche.nom, b.fiche.nom),
  );
}

/** Combien de fiches par groupe (principal + secondaire), pour les pastilles. */
export function compteParGroupe(
  fiches: readonly FicheBibliotheque[],
): Record<GroupeMusculaire, { principal: number; secondaire: number }> {
  const out = Object.fromEntries(
    GROUPES_MUSCULAIRES.map((g) => [g, { principal: 0, secondaire: 0 }]),
  ) as Record<GroupeMusculaire, { principal: number; secondaire: number }>;
  for (const f of fiches) {
    for (const g of f.groupesPrincipaux) out[g].principal++;
    for (const g of f.groupesSecondaires) out[g].secondaire++;
  }
  return out;
}
