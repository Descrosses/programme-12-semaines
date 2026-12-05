/**
 * Accès à la base. Aucune logique de programme ici : seulement lire, écrire,
 * et transformer les lignes en structures que l'engine sait consommer.
 */

import { choixValides, estRemplacable, type AvisExercice } from '../engine/remplacementsPower';
import {
  estMesureDuCombine,
  meilleurResultat,
  phaseDuCombine,
  valeurDeSerie,
} from '../engine/combineSync';
import type { DayIndex, RPETarget } from '../data/types';
import type { HistoryIndex, Occurrence, ReadinessRecord, Settings } from '../engine/types';
import type { FoodOverride, FoodOverrides } from '../engine/nutrition';
import { normalizeNote } from '../engine/exerciseNotes';
import { maximaApresCombine } from '../engine/maxima';
import type { WeekIndex } from '../data/types';
import { dateFor } from '../engine/calendar';
import { lowerIsBetter } from '../engine/lastPerformance';
import { isUnitId, unitOf } from '../engine/measureUnit';
import {
  DEFAULT_SETTINGS_ROW,
  db,
  type CombinePhase,
  type CombineRow,
  type CycleRow,
  type CycleStatut,
  type ExerciseMediaRow,
  type CustomFoodRow,
  type DayKindRow,
  type MealLogRow,
  type ExerciseNoteRow,
  type ExerciseReferenceRow,
  type ExerciseVideoLogRow,
  type ExtraFoodRow,
  type NoteDraftRow,
  type NoteRow,
  type SessionExerciseRow,
  SESSION_NOTE_SLOT,
  type FoodOverrideRow,
  type MeasurementRow,
  type PainLogRow,
  type ProgressPhotoRow,
  type ReadinessRow,
  type SessionRow,
  type SetRow,
  type SettingsRow,
} from './db';
import { modulePourCycle } from '../programmes/registre';

// ----------------------------------------------------------------- cycles --

/*
 * Tout ce qui suit repose sur une idée simple : une ligne de séance, de série
 * ou de remarque appartient à UN cycle, et les fonctions de ce fichier
 * résolvent ce cycle toutes seules.
 *
 * Les écrans ne passent donc aucun identifiant de cycle, et n'ont pas changé
 * d'une ligne. C'est voulu : tant qu'il n'y a qu'un cycle, l'application se
 * comporte exactement comme avant, et les 1 081 tests existants le prouvent.
 * Le jour où l'écran « Mon parcours » permettra d'en ouvrir un autre, il
 * suffira de passer le cycle voulu en argument.
 */

/**
 * Le cycle courant — celui que l'application ouvre et sur lequel elle écrit.
 *
 * Il est DÉSIGNÉ par `settings.cycleActifId`, pas déduit. La déduction
 * marchait tant qu'il n'y avait qu'un cycle ; avec un POWER et un MASS qui
 * tournent en parallèle, deviner lequel l'utilisateur regarde serait une
 * source d'erreur qu'aucun message ne signalerait.
 *
 * Le repli existe quand même, pour une base qui porterait des cycles sans
 * pointeur : le plus récent des cycles en cours, sinon le dernier créé.
 */
export async function cycleActif(): Promise<CycleRow | null> {
  const reglages = await getSettingsRow();
  if (reglages.cycleActifId) {
    const designe = await db.cycles.get(reglages.cycleActifId);
    if (designe) return designe;
  }

  const enCours = await db.cycles.where('statut').equals('en-cours').toArray();
  if (enCours.length > 0) {
    return enCours.sort((a, b) => b.startDate.localeCompare(a.startDate))[0] ?? null;
  }
  const tous = await db.cycles.toArray();
  return tous.sort((a, b) => (b.id ?? 0) - (a.id ?? 0))[0] ?? null;
}

export async function tousLesCycles(): Promise<CycleRow[]> {
  const tous = await db.cycles.toArray();
  return tous.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/**
 * Le cycle dans lequel écrire, créé s'il n'existe pas encore.
 *
 * Séparé de `cycleActif` à dessein : LIRE une base vierge doit répondre
 * « rien », pas fabriquer un cycle. Seule une écriture réelle — une première
 * série saisie, une date de début posée — fait naître le premier cycle.
 */
export async function cyclePourEcriture(): Promise<CycleRow> {
  /*
   * DANS UNE TRANSACTION, et le test de course l'a prouvé tout de suite.
   *
   * La première version lisait, ne trouvait rien, puis créait. Trois appels
   * concurrents — l'écran qui recharge, React qui monte ses effets deux fois,
   * deux frappes rapprochées — voyaient tous les trois « aucun cycle » et en
   * créaient trois. Les séances partaient alors dans trois cycles différents,
   * et `writeRace.test.ts` comptait trois lignes là où il en attendait une.
   *
   * IndexedDB sérialise les transactions `readwrite` de portée commune : la
   * deuxième lit ce que la première a écrit, et trouve le cycle.
   *
   * La lecture des réglages reste dehors : `settings` n'est pas dans la
   * portée, et l'y ajouter élargirait le verrou pour rien.
   */
  const reglages = await getSettingsRow();
  const aujourdhui = new Date().toISOString().slice(0, 10);

  /*
   * `settings` est dans la portée en plus de `cycles` : la création pose le
   * pointeur `cycleActifId` dans la foulée, et `cycleActif` lit les deux. Les
   * enchaîner hors transaction ne marche pas — Dexie garde la zone de la
   * transaction sur toute la chaîne de promesses, et une écriture dans une
   * table non déclarée part en `NotFoundError`.
   */
  return db.transaction('rw', [db.cycles, db.settings], async () => {
    const existant = await cycleActif();
    if (existant?.id !== undefined) return existant;

    const nouveau: CycleRow = {
      programmeId: 'power12',
      programmeVersion: '1.2',
      startDate: reglages.startDate,
      statut: 'en-cours',
      endedAt: '',
      createdAt: aujourdhui,
      ...remplacementsAFiger(reglages),
    };
    const id = await db.cycles.add(nouveau);
    await db.settings.put({ ...reglages, cycleActifId: id });
    return { ...nouveau, id };
  });
}

/** Un cycle et ce qu'on peut en dire sans ouvrir ses séances une par une. */
export interface ResumeCycle {
  cycle: CycleRow;
  /** Séances marquées faites dans CE cycle. */
  faites: number;
  /**
   * Aucune trace dans les onze tables rattachées au cycle.
   *
   * C'est EXACTEMENT le prédicat que `supprimerCycleNonCommence` applique.
   * L'écran Parcours s'en sert pour n'afficher « Supprimer » que là où la
   * suppression aboutira : afficher le bouton sur « zéro séance faite »
   * menait dans une impasse, puisqu'une séance ouverte sans rien y saisir
   * laisse une ligne — donc une trace — et la suppression était refusée.
   */
  vierge: boolean;
}

/**
 * Tous les cycles, avec leur avancement — y compris ceux qu'on ne regarde pas.
 *
 * C'est la première lecture qui sort du cycle courant. Jusqu'ici, tout le
 * dépôt filtrait sur lui : c'était le bon réflexe tant qu'aucun écran ne
 * montrait les autres. « Mon parcours » montre justement les autres, et il
 * doit pouvoir les compter sans devenir le cycle courant au passage.
 */
export async function resumesDesCycles(): Promise<ResumeCycle[]> {
  const cycles = await tousLesCycles();
  return Promise.all(
    cycles.map(async (cycle) => ({
      cycle,
      // Les séances POWER/MASS faites, plus les séances FEMMES terminées :
      // un cycle n'a jamais que l'une ou l'autre, la somme ne double rien.
      faites:
        cycle.id === undefined
          ? 0
          : (await db.sessions
              .where('cycleId')
              .equals(cycle.id)
              .filter((s) => s.status === 'done')
              .count()) +
            (await db.femmesSeances
              .where('cycleId')
              .equals(cycle.id)
              .filter((s) => s.terminee)
              .count()),
      vierge: cycle.id === undefined ? false : await cycleEstVierge(cycle.id),
    })),
  );
}

/**
 * Les tables rattachées à un cycle : les onze de `TABLES_PAR_CYCLE`, plus les
 * séances FEMMES (v23).
 *
 * `femmesSeances` n'entre PAS dans `TABLES_PAR_CYCLE` : cette liste-là sert
 * aussi à la montée v17, qui tourne sur des bases où la table n'existe pas
 * encore. Mais elle DOIT être ici — sans elle, un cycle FEMMES avec des
 * séances faites passerait pour vierge, et pourrait être supprimé.
 */
const TABLES_DU_CYCLE = [
  db.sessions,
  db.sets,
  db.readiness,
  db.combines,
  db.progressPhotos,
  db.exerciseMedia,
  db.exerciseVideoLog,
  db.exerciseNotes,
  db.notes,
  db.noteDrafts,
  db.sessionExercises,
  db.femmesSeances,
];

/**
 * Le cycle ne porte AUCUNE ligne — pas une séance, pas une série, pas une
 * remarque. Une seule trace suffit à répondre non.
 *
 * Lu aussi hors transaction par `resumesDesCycles` : la réponse n'est alors
 * qu'un indice d'affichage. La décision, elle, se reprend dans la
 * transaction de `supprimerCycleNonCommence`, qui seule fait foi.
 */
async function cycleEstVierge(id: number): Promise<boolean> {
  for (const table of TABLES_DU_CYCLE) {
    if ((await table.where('cycleId').equals(id).count()) > 0) return false;
  }
  return true;
}

/**
 * Supprime un cycle prévu ou en cours uniquement s'il est totalement vierge.
 * La vérification et la suppression sont atomiques pour éviter une saisie
 * concurrente entre le contrôle et l'effacement.
 */
export async function supprimerCycleNonCommence(id: number): Promise<boolean> {
  return db.transaction(
    'rw',
    [
      db.cycles,
      db.settings,
      db.sessions,
      db.sets,
      db.readiness,
      db.combines,
      db.progressPhotos,
      db.exerciseMedia,
      db.exerciseVideoLog,
      db.exerciseNotes,
      db.notes,
      db.noteDrafts,
      db.sessionExercises,
      db.femmesSeances,
    ],
    async () => {
      const cycle = await db.cycles.get(id);
      if (!cycle || cycle.statut === 'termine') return false;
      const settings = await db.settings.get(1);

      if (!(await cycleEstVierge(id))) return false;
      if (settings?.cycleActifId === id) {
        const autres = await db.cycles.where('statut').equals('en-cours').toArray();
        const repli = autres.find((autre) => autre.id !== id);
        if (!repli?.id) return false;
        await db.settings.update(1, {
          cycleActifId: repli.id,
          startDate: repli.startDate,
        });
      }
      await db.cycles.delete(id);
      return true;
    },
  );
}

/** Ce que porte un cycle : ce que « Effacer ce début » emporterait. */
export interface BilanCycle {
  /** Séances faites (POWER, MASS, importés) et séances FEMMES terminées. */
  seances: number;
  /** Séries enregistrées. */
  series: number;
  /** Photos de suivi, photos et vidéos d'exercice. */
  medias: number;
}

export async function bilanDuCycle(id: number): Promise<BilanCycle> {
  const seances =
    (await db.sessions
      .where('cycleId')
      .equals(id)
      .filter((s) => s.status === 'done')
      .count()) +
    (await db.femmesSeances
      .where('cycleId')
      .equals(id)
      .filter((s) => s.terminee)
      .count());
  return {
    seances,
    series: await db.sets.where('cycleId').equals(id).count(),
    medias:
      (await db.progressPhotos.where('cycleId').equals(id).count()) +
      (await db.exerciseMedia.where('cycleId').equals(id).count()),
  };
}

/** Ce qu'on fait du début quand on recommence : le garder, ou l'effacer. */
export type FinDuDebut = 'garder' | 'effacer';

/**
 * « Recommencer à zéro » (Guillaume, 1er décembre, « go nouveau parcours »).
 *
 * Un cycle EN COURS laisse place à un cycle neuf du même programme, qui
 * devient le cycle actif, sans date (les Réglages la posent, comme au tout
 * premier départ). Le début :
 * - `garder` : passe en « arrêté », avec tout ce qu'il porte. Jamais en
 *   « terminé » — un cycle terminé OUVRE l'étape suivante du parcours, et
 *   deux séances ne doivent pas ouvrir POWER CYCLE 2 ;
 * - `effacer` : supprimé avec TOUTES ses lignes (les tables du cycle).
 *
 * UNE transaction : jamais un début effacé sans cycle neuf, ni deux cycles
 * en cours du même programme. Rien d'autre ne bouge : 1RM, références du
 * combiné MASS FORCE, nutrition, pesée et réglages restent.
 *
 * `null` : rien n'est fait (cycle introuvable ou pas en cours).
 */
export async function recommencerCycle(
  id: number,
  fin: FinDuDebut,
  programmeVersion?: string,
): Promise<CycleRow | null> {
  return db.transaction('rw', [db.cycles, db.settings, ...TABLES_DU_CYCLE], async () => {
    const cycle = await db.cycles.get(id);
    if (!cycle || cycle.statut !== 'en-cours') return null;
    const aujourdhui = new Date().toISOString().slice(0, 10);

    if (fin === 'garder') {
      await db.cycles.update(id, { statut: 'arrete', endedAt: aujourdhui });
    } else {
      for (const table of TABLES_DU_CYCLE) await table.where('cycleId').equals(id).delete();
      await db.cycles.delete(id);
    }

    const reglages = await getSettingsRow();
    const nouveau: CycleRow = {
      programmeId: cycle.programmeId,
      programmeVersion: programmeVersion ?? cycle.programmeVersion,
      startDate: '',
      statut: 'en-cours',
      endedAt: '',
      createdAt: aujourdhui,
      // Comme `demarrerCycle` : les remplacements de fin de cycle, figés.
      ...(cycle.programmeId === 'power12' ? remplacementsAFiger(reglages) : {}),
    };
    const nouveauId = await db.cycles.add(nouveau);
    await db.settings.put({ ...reglages, id: 1, cycleActifId: nouveauId, startDate: '' });
    return { ...nouveau, id: nouveauId };
  });
}

/** Les combinés d'UN cycle précis, courant ou non. */
export async function combinesDuCycle(cycleId: number): Promise<CombineRow[]> {
  return db.combines.where('cycleId').equals(cycleId).toArray();
}

/**
 * Démarre un nouveau cycle et le rend courant.
 *
 * Ne touche à AUCUN cycle existant : le précédent garde ses séances, ses
 * charges et son statut. C'est tout l'intérêt de l'étape — refaire POWER 12
 * n'efface pas le premier, il s'ajoute à côté.
 *
 * `settings.startDate` suit le cycle courant : c'est lui que le calendrier
 * lit, et les deux doivent dire la même chose. Le recalage des dates se
 * charge du reste.
 */
export async function demarrerCycle(input: {
  programmeId: string;
  programmeVersion: string;
  startDate: string;
  statut?: CycleStatut;
}): Promise<CycleRow> {
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const nouveau: CycleRow = {
    programmeId: input.programmeId,
    programmeVersion: input.programmeVersion,
    startDate: input.startDate,
    statut: input.statut ?? 'en-cours',
    endedAt: '',
    createdAt: aujourdhui,
    // Les remplacements de fin de cycle : figés sur le cycle POWER qui démarre.
    ...(input.programmeId === 'power12' ? remplacementsAFiger(await getSettingsRow()) : {}),
  };
  const id = await db.cycles.add(nouveau);
  const cycle = { ...nouveau, id };

  // Un cycle seulement PRÉVU ne devient pas courant : on le planifie sans
  // quitter celui qu'on est en train de faire.
  if (cycle.statut === 'en-cours') await activerCycle(id);
  return cycle;
}

/**
 * Clôt un cycle. Rien n'est effacé : il passe en « terminé » et garde tout.
 *
 * Le cycle courant ne change pas automatiquement. Terminer son programme un
 * dimanche soir ne doit pas téléporter l'application dans un autre cycle sans
 * que personne l'ait demandé.
 */
export async function terminerCycle(id: number, dateFin?: string): Promise<void> {
  await db.cycles.update(id, {
    statut: 'termine',
    endedAt: dateFin ?? new Date().toISOString().slice(0, 10),
  });
}

/**
 * Rend un cycle courant, et aligne le calendrier sur SA date de début.
 *
 * `settings.startDate` est la copie que lit le calendrier. La laisser sur
 * l'ancien cycle afficherait les séances du nouveau aux dates de l'ancien —
 * un décalage silencieux de plusieurs mois.
 */
export async function activerCycle(id: number): Promise<CycleRow | null> {
  const cycle = await db.cycles.get(id);
  if (!cycle) return null;

  const reglages = await getSettingsRow();
  await db.settings.put({ ...reglages, cycleActifId: id, startDate: cycle.startDate });
  return cycle;
}

/** L'identifiant du cycle à écrire. */
async function idEcriture(): Promise<number> {
  const c = await cyclePourEcriture();
  return c.id as number;
}

/**
 * L'identifiant du cycle à lire, ou `null`.
 *
 * `null` ne veut pas dire « toutes les lignes » mais « aucune » : une base
 * sans cycle n'a aucune ligne rattachée, et répondre « tout » rouvrirait
 * exactement la porte que la v17 vient de fermer.
 */
async function idLecture(): Promise<number | null> {
  const c = await cycleActif();
  return c?.id ?? null;
}

// --------------------------------------------------------------- réglages --

export async function getSettingsRow(): Promise<SettingsRow> {
  // Fusion avec les valeurs par défaut : une base créée par une version
  // antérieure ne connaît pas les champs ajoutés depuis (poids de corps…).
  return { ...DEFAULT_SETTINGS_ROW, ...(await db.settings.get(1)) };
}

export async function saveSettings(patch: Partial<SettingsRow>): Promise<SettingsRow> {
  const current = await getSettingsRow();
  const next = { ...current, ...patch, id: 1 as const };
  await db.settings.put(next);
  if (next.startDate !== current.startDate && next.startDate !== '') {
    /*
     * La date de début appartient au CYCLE, et `settings.startDate` n'en est
     * que la copie que lit le calendrier. Les laisser diverger ferait afficher
     * les séances d'un cycle aux dates d'un autre, sans message d'erreur.
     */
    if (next.cycleActifId) {
      await db.cycles.update(next.cycleActifId, { startDate: next.startDate });
    }
    await realignScheduleDates(next.startDate);
  }
  return next;
}

/**
 * Recale sur la nouvelle ancre les dates qui DÉCOULENT du calendrier.
 *
 * Décaler la date de début ne change aucune performance : une série est rangée
 * sous `[semaine, jour]`, jamais sous sa date. Mais les lignes déjà écrites
 * portent une copie de leur date, calculée avec l'ancienne ancre. Sans ce
 * passage, l'écran Semaine afficherait la bonne date (il la recalcule) pendant
 * que l'historique en garderait une périmée — deux vérités pour la même séance.
 *
 * Ce qui est recalé : les séances, leurs séries, et les tests de détente, parce
 * que leur date n'est qu'une conséquence de la case du calendrier.
 *
 * Ce qui ne l'est JAMAIS : les pesées, les photos, les vidéos notées et les
 * résultats du combine. Ces dates-là sont des faits — le jour où Guillaume
 * s'est pesé, le jour où il a pris la photo. Les décaler falsifierait
 * l'historique au lieu de le corriger.
 */
export async function realignScheduleDates(startDate: string): Promise<number> {
  let recalees = 0;

  const cycleId = await idLecture();
  if (cycleId === null) return 0;

  /*
   * Le recalage se fait AVEC le programme du cycle : l'origine du calendrier
   * est sa première semaine. Avec le calcul par défaut, recaler un cycle MASS
   * aurait déplacé toutes ses séances d'une semaine.
   */
  const cycle = await cycleActif();
  const programme = modulePourCycle(cycle?.programmeId ?? null);
  // Avec les pauses du cycle : sinon recaler effacerait une reprise posée.
  const pauses = cycle?.pauses;

  for (const row of await db.sessions.where('cycleId').equals(cycleId).toArray()) {
    const attendue = dateFor(startDate, row.week as WeekIndex, row.day, programme, pauses);
    if (row.date === attendue || row.id === undefined) continue;
    await db.sessions.update(row.id, { date: attendue });
    await db.sets.where('sessionId').equals(row.id).modify({ date: attendue });
    recalees += 1;
  }

  for (const row of await db.readiness.where('cycleId').equals(cycleId).toArray()) {
    const attendue = dateFor(startDate, row.week as WeekIndex, row.day, programme, pauses);
    if (row.date === attendue || row.id === undefined) continue;
    await db.readiness.update(row.id, { date: attendue });
    recalees += 1;
  }

  return recalees;
}

/**
 * Les réglages tels que le moteur les lit. `cycle` : celui dont on calcule
 * les séances — les remplacements de fin de cycle viennent de SA ligne,
 * jamais des réglages (voir `CycleRow.remplacementsPower`). Sans cycle, aucun
 * remplacement.
 */
export function toEngineSettings(row: SettingsRow, cycle?: CycleRow | null): Settings {
  return {
    startDate: row.startDate,
    broadJumpBaselineCm: row.broadJumpBaselineCm,
    oneRM: row.oneRM as Settings['oneRM'],
    tableauOrigine: row.tableauOrigine,
    repsAlignees: Object.fromEntries(
      Object.entries(row.alignementReps ?? {})
        .filter(([, d]) => d.accepte)
        .map(([id, d]) => [id, d.reps]),
    ),
    ...(cycle?.remplacementsPower === undefined
      ? {}
      : { remplacements: choixValides(cycle.remplacementsPower) }),
  };
}

/** Les remplacements des réglages, prêts à figer sur un cycle POWER (rien s'il n'y en a pas). */
function remplacementsAFiger(row: SettingsRow): Pick<CycleRow, 'remplacementsPower'> {
  const valides = choixValides(row.remplacementsPower ?? {});
  return Object.keys(valides).length === 0 ? {} : { remplacementsPower: { ...valides } };
}

/**
 * Recopie les choix sur le cycle actif s'il est POWER et VIERGE : un cycle
 * démarré mais pas commencé reprend ce qu'on vient de répondre. Un cycle
 * commencé n'est jamais touché (le choix vaut pour le suivant).
 */
async function propagerAuCycleNonCommence(row: SettingsRow): Promise<void> {
  const cycle = await cycleActif();
  if (cycle?.id === undefined || cycle.programmeId !== 'power12') return;
  if (!(await cycleEstVierge(cycle.id))) return;
  const figes = remplacementsAFiger(row).remplacementsPower;
  await db.cycles.update(cycle.id, { remplacementsPower: figes });
}

/**
 * La réponse du questionnaire de fin de cycle pour un exercice remplaçable.
 * « J'aime » et « Neutre » retirent le remplaçant éventuel : on garde
 * l'original. « Je n'aime pas » seul ne remplace rien tant qu'aucun
 * remplaçant n'est choisi (`choisirRemplacement`).
 */
export async function donnerAvis(exerciceId: string, avis: AvisExercice): Promise<void> {
  if (!estRemplacable(exerciceId)) throw new Error(`Exercice non remplaçable : ${exerciceId}`);
  const row = await getSettingsRow();
  const remplacements: Record<string, string> = { ...(row.remplacementsPower ?? {}) };
  if (avis !== 'naimepas') delete remplacements[exerciceId];
  const patch = {
    avisExercicesPower: { ...(row.avisExercicesPower ?? {}), [exerciceId]: avis },
    remplacementsPower: remplacements,
  };
  await saveSettings(patch);
  await propagerAuCycleNonCommence({ ...row, ...patch });
}

/**
 * Retient (ou retire, avec `null`) le remplaçant de fin de cycle d'un
 * exercice POWER. Un choix hors de la liste du .md est refusé.
 */
export async function choisirRemplacement(
  exerciceId: string,
  remplacantId: string | null,
): Promise<void> {
  const row = await getSettingsRow();
  const suivants: Record<string, string> = { ...(row.remplacementsPower ?? {}) };
  const avis = { ...(row.avisExercicesPower ?? {}) };
  if (remplacantId === null) delete suivants[exerciceId];
  else {
    if (Object.keys(choixValides({ [exerciceId]: remplacantId })).length === 0) {
      throw new Error(`Remplaçant inconnu pour ${exerciceId} : ${remplacantId}`);
    }
    suivants[exerciceId] = remplacantId;
    avis[exerciceId] = 'naimepas';
  }
  const patch = { remplacementsPower: suivants, avisExercicesPower: avis };
  await saveSettings(patch);
  await propagerAuCycleNonCommence({ ...row, ...patch });
}

/** Enregistre la réponse à une proposition d'alignement des reps. */
export async function deciderAlignement(
  exerciseId: string,
  decision: { reps: number; accepte: boolean },
): Promise<void> {
  const row = await getSettingsRow();
  await saveSettings({
    alignementReps: { ...(row.alignementReps ?? {}), [exerciseId]: decision },
  });
}

// ---------------------------------------------------------------- séances --

/**
 * Crée la ligne de séance si elle n'existe pas encore.
 *
 * `date` est toujours recalculée depuis l'ancre des Réglages. Si Guillaume
 * corrige sa date de début, les lignes déjà créées portaient l'ancienne date :
 * on les réaligne ici, sinon l'écran Semaine et l'historique resteraient sur un
 * calendrier périmé jusqu'à une remise à zéro.
 */
export async function ensureSession(
  week: number,
  day: DayIndex,
  date: string,
): Promise<SessionRow> {
  /*
   * DANS UNE TRANSACTION — et c'était un vrai défaut, vu dans le navigateur.
   *
   * `sessions` porte un index UNIQUE sur `[week+day]`. Deux appels concurrents
   * — et il y en a : l'écran recharge après chaque série validée, et React
   * monte ses effets deux fois en développement — voyaient tous les deux
   * « aucune séance », et inséraient tous les deux. Le second partait en
   * `ConstraintError`, donc SANS ligne de séance : l'écran n'avait plus de
   * `row`, et plus aucune série ne pouvait s'enregistrer.
   *
   * IndexedDB sérialise les transactions `readwrite` de portée commune : la
   * seconde lit ce que la première a écrit, et trouve la séance.
   */
  // Hors transaction : la portée ci-dessous ne contient pas `cycles`, et
  // Dexie refuse toute lecture d'une table non déclarée.
  const cycleId = await idEcriture();

  return db.transaction('rw', db.sessions, db.sets, async () => {
    const existing = await db.sessions
      .where('[cycleId+week+day]')
      .equals([cycleId, week, day])
      .first();
    if (existing) {
      const patch: Partial<SessionRow> = {};
      if (existing.date !== date) patch.date = date;
      /*
       * OUVRIR N'EST PAS COMMENCER.
       *
       * Le chrono partait ici, à la première ouverture de la séance. Ça
       * paraissait pratique et c'était faux : consulter le jeudi soir la
       * séance du vendredi lançait le chrono, et le lendemain l'écran
       * annonçait quatorze heures d'entraînement. Toutes les statistiques de
       * durée en sortaient fausses, sans que rien ne le signale.
       *
       * `startedAt` ne se pose plus que sur une action volontaire —
       * `startSession`, déclenché par le bouton « Démarrer la séance » ou par
       * la première série validée.
       */
      if (Object.keys(patch).length > 0 && existing.id !== undefined) {
        await db.sessions.update(existing.id, patch);
        if (patch.date !== undefined) {
          await db.sets.where('sessionId').equals(existing.id).modify({ date });
        }
        return { ...existing, ...patch };
      }
      return existing;
    }
    const row: SessionRow = {
      cycleId,
      week,
      day,
      date,
      status: 'planned',
      warmupChecked: [],
      notes: '',
      // Pas de `startedAt` : la séance est créée à l'ouverture, elle ne
      // commence qu'au bouton « Démarrer la séance ».
    };
    const id = await db.sessions.add(row);
    return { ...row, id };
  });
}

export async function getSession(week: number, day: DayIndex): Promise<SessionRow | undefined> {
  const cycleId = await idLecture();
  if (cycleId === null) return undefined;
  return db.sessions.where('[cycleId+week+day]').equals([cycleId, week, day]).first();
}

export async function allSessions(): Promise<SessionRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.sessions.where('cycleId').equals(cycleId).toArray();
}

/**
 * Une séance a-t-elle déjà été TERMINÉE sur ce téléphone, tous programmes et
 * tous cycles confondus (carte « Bien démarrer », `regles-premier-lancement.md`
 * §7) ? Les séances LADIES vivent dans leur propre table.
 */
export async function uneSeanceEstTerminee(): Promise<boolean> {
  if ((await db.sessions.filter((s) => s.status === 'done').count()) > 0) return true;
  return (await db.femmesSeances.filter((s) => s.terminee).count()) > 0;
}

export async function updateSession(id: number, patch: Partial<SessionRow>): Promise<void> {
  await db.sessions.update(id, patch);
}

/**
 * Démarre la séance — le seul endroit qui pose l'heure de début.
 *
 * Idempotent : une séance déjà commencée garde SON heure de début. Le bouton
 * peut être pressé deux fois, la première série peut arriver après le bouton,
 * rien ne redémarre le chrono. Le seul moyen de le réécrire reste la remise à
 * zéro, qui demande confirmation.
 */
export async function startSession(id: number): Promise<void> {
  const row = await db.sessions.get(id);
  if (row === undefined || row.startedAt !== undefined) return;
  await db.sessions.update(id, { startedAt: Date.now() });
}

/**
 * Remet le chrono à zéro : la séance recommence maintenant.
 *
 * Le seul moyen de réécrire `startedAt`, et il passe par une confirmation à
 * l'écran. Sans ce bouton, une séance ouverte la veille par curiosité affichait
 * « 14 h » le lendemain, et le chiffre était indéboulonnable.
 *
 * La fin repart elle aussi : une séance dont on relance le chrono n'est plus
 * terminée, sinon la durée affichée serait l'écart entre un début d'aujourd'hui
 * et une fin d'hier — négatif.
 */
export async function resetSessionClock(id: number): Promise<void> {
  await db.sessions.update(id, {
    startedAt: Date.now(),
    finishedAt: undefined,
  });
}

export async function toggleWarmupItem(sessionId: number, itemId: string): Promise<string[]> {
  const row = await db.sessions.get(sessionId);
  if (!row) return [];
  const checked = row.warmupChecked.includes(itemId)
    ? row.warmupChecked.filter((i) => i !== itemId)
    : [...row.warmupChecked, itemId];
  await db.sessions.update(sessionId, { warmupChecked: checked });
  return checked;
}

// ----------------------------------------------------------------- séries --

export interface SetInput {
  sessionId: number;
  exerciseId: string;
  week: number;
  day: DayIndex;
  date: string;
  setIndex: number;
  plannedKg: number | null;
  plannedReps: number | null;
  targetRPE: RPETarget | null;
  actualKg: number | null;
  actualReps: number | null;
  actualRpe: number | null;
  measureValue?: number | null;
  /** « m » ou « pas ». Voyage avec la série, jamais converti. */
  measureUnit?: string | null;
  failed: boolean;
  /** Deuxième partie de la série : reps, et charge allégée s'il y en a une. */
  secondReps?: number | null;
  secondKg?: number | null;
  /** MASS FORCE (lot 6) : voir `SetRow`. */
  pctPrescrit?: number | null;
  kgCible?: number | null;
  rirSaisi?: number | null;
  /** Contraste : voir `SetRow.explosifFait`. Absent = la ligne garde le sien. */
  explosifFait?: boolean;
}

/**
 * Écrit une série. Appelée au moment exact où Guillaume valide : rien n'est
 * gardé en mémoire en attendant la fin de la séance.
 */
export async function saveSet(input: SetInput): Promise<number> {
  const row: SetRow = {
    cycleId: await idEcriture(),
    sessionId: input.sessionId,
    exerciseId: input.exerciseId,
    week: input.week,
    day: input.day,
    date: input.date,
    setIndex: input.setIndex,
    plannedKg: input.plannedKg,
    plannedReps: input.plannedReps,
    targetRpeMin: input.targetRPE?.min ?? null,
    targetRpeMax: input.targetRPE?.max ?? null,
    targetRpeLabel: input.targetRPE?.label ?? null,
    actualKg: input.actualKg,
    actualReps: input.actualReps,
    actualRpe: input.actualRpe,
    measureValue: input.measureValue ?? null,
    measureUnit: input.measureUnit ?? null,
    failed: input.failed,
    secondReps: input.secondReps ?? null,
    secondKg: input.secondKg ?? null,
    ...(input.pctPrescrit == null ? {} : { pctPrescrit: input.pctPrescrit }),
    ...(input.kgCible == null ? {} : { kgCible: input.kgCible }),
    ...(input.rirSaisi == null ? {} : { rirSaisi: input.rirSaisi }),
    /* Absent : une correction de la série garde l'état du saut (`update` fusionne). */
    ...(input.explosifFait === undefined ? {} : { explosifFait: input.explosifFait }),
    doneAt: Date.now(),
  };

  /*
   * Lire puis écrire DANS UNE transaction sur `sets` (P1-A) : deux validations
   * simultanées de la même série sont mises en file, la seconde voit la
   * première et la met à jour au lieu d'insérer un doublon. Sans elle, la
   * protection ne tenait qu'au hasard de la transaction de `idEcriture`.
   */
  return db.transaction('rw', db.sets, async () => {
    const existing = await db.sets
      .where('[sessionId+exerciseId]')
      .equals([input.sessionId, input.exerciseId])
      .and((s) => s.setIndex === input.setIndex)
      .first();

    if (existing?.id !== undefined) {
      await db.sets.update(existing.id, row);
      return existing.id;
    }
    return db.sets.add(row);
  });
}

/**
 * Contraste : le mouvement explosif qui suit une série lourde est fait.
 *
 * Seule une ligne notée en attente (`explosifFait: false`) change : une série
 * d'avant ce champ, ou d'un exercice sans contraste, n'en reçoit pas.
 * Renvoie `true` si une ligne a changé.
 */
export async function marquerExplosifFait(
  sessionId: number,
  exerciseId: string,
  setIndex: number,
): Promise<boolean> {
  return db.transaction('rw', db.sets, async () => {
    const ligne = await db.sets
      .where('[sessionId+exerciseId]')
      .equals([sessionId, exerciseId])
      .and((s) => s.setIndex === setIndex)
      .first();
    if (ligne?.id === undefined || ligne.explosifFait !== false) return false;
    await db.sets.update(ligne.id, { explosifFait: true });
    return true;
  });
}

export async function deleteSet(id: number): Promise<void> {
  await db.sets.delete(id);
}

export async function setsForSession(sessionId: number): Promise<SetRow[]> {
  return db.sets.where('sessionId').equals(sessionId).sortBy('setIndex');
}

export async function allSets(): Promise<SetRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.sets.where('cycleId').equals(cycleId).toArray();
}

/**
 * TOUTES les séries du téléphone, cycles terminés et arrêtés compris : la
 * matière des records (`regles-progres.md` §1). Lecture seule.
 */
export async function toutesLesSeries(): Promise<SetRow[]> {
  return db.sets.toArray();
}

// -------------------------------------------------------------- readiness --

export async function saveReadiness(row: Omit<ReadinessRow, 'cycleId'>): Promise<void> {
  const cycleId = await idEcriture();
  const complete: ReadinessRow = { ...row, cycleId };
  const existing = await db.readiness
    .where('[cycleId+week+day]')
    .equals([cycleId, row.week, row.day])
    .first();
  // `put` plutôt que `update` : on remplace la ligne entière, y compris le
  // tableau des 3 essais.
  await db.readiness.put(existing?.id === undefined ? complete : { ...complete, id: existing.id });
}

export async function getReadiness(week: number, day: DayIndex): Promise<ReadinessRow | undefined> {
  const cycleId = await idLecture();
  if (cycleId === null) return undefined;
  return db.readiness.where('[cycleId+week+day]').equals([cycleId, week, day]).first();
}

export async function allReadiness(): Promise<ReadinessRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.readiness.where('cycleId').equals(cycleId).toArray();
  return lignes.sort((a, b) => a.date.localeCompare(b.date));
}

export function toReadinessRecords(rows: ReadinessRow[]): ReadinessRecord[] {
  return rows.map((r) => ({
    date: r.date,
    week: r.week,
    day: r.day,
    jumpCm: r.jumpCm,
  }));
}

// --------------------------------------------------------------- combines --

export async function saveCombine(
  phase: CombinePhase,
  patch: Partial<Omit<CombineRow, 'id' | 'phase'>>,
): Promise<CombineRow> {
  const cycleId = await idEcriture();
  const existing = await db.combines.where('[cycleId+phase]').equals([cycleId, phase]).first();
  const next: CombineRow = {
    cycleId,
    phase,
    date: patch.date ?? existing?.date ?? new Date().toISOString().slice(0, 10),
    metrics: { ...(existing?.metrics ?? {}), ...(patch.metrics ?? {}) },
    notes: patch.notes ?? existing?.notes ?? '',
  };
  if (existing?.id !== undefined) {
    await db.combines.put({ ...next, id: existing.id });
    return { ...next, id: existing.id };
  }
  const id = await db.combines.add(next);
  return { ...next, id };
}

/**
 * Reporte dans la fiche Combine le meilleur résultat d'un test validé en
 * séance. Sans effet hors des semaines de combine ou pour un exercice qui
 * n'a pas de case dans la fiche. Voir `engine/combineSync.ts`.
 */
export async function reporterAuCombine(
  sessionId: number,
  week: number,
  exerciseId: string,
): Promise<void> {
  const phase = phaseDuCombine(week);
  if (phase === null || !estMesureDuCombine(exerciseId)) return;
  const series = await db.sets
    .where('[sessionId+exerciseId]')
    .equals([sessionId, exerciseId])
    .toArray();
  const valeurs = series.map(valeurDeSerie).filter((v): v is number => v !== null);
  const meilleur = meilleurResultat(exerciseId, valeurs);
  if (meilleur === null) return;
  await saveCombine(phase, { metrics: { [exerciseId]: meilleur } });
}

/**
 * Fin du combine initial : ses 1RM mesurés deviennent les maxima des
 * réglages, ceux sur lesquels se calcule le tableau du §9. Rien s'il n'a
 * encore rien mesuré. Voir `maximaApresCombine`.
 */
export async function maximaDuCombineInitial(): Promise<void> {
  const cycleId = await idLecture();
  if (cycleId === null) return;
  const initial = await db.combines.where('[cycleId+phase]').equals([cycleId, 'initial']).first();
  if (initial === undefined) return;
  const row = await getSettingsRow();
  const suite = maximaApresCombine(row.oneRM, initial.metrics);
  if (JSON.stringify(suite) !== JSON.stringify(row.oneRM)) await saveSettings({ oneRM: suite });
}

export async function allCombines(): Promise<CombineRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.combines.where('cycleId').equals(cycleId).toArray();
}

// ----------------------------------------------------------- mesures corps --

/**
 * Écrit la pesée (et/ou le tour de taille) d'un jour.
 *
 * Une seule ligne par date : se repeser deux fois le même matin corrige la
 * valeur, ça n'ajoute pas un second point qui pèserait double dans la moyenne.
 * Les champs laissés à `undefined` ne sont pas écrasés — on peut saisir le
 * tour de taille sans retaper le poids.
 */
export async function saveMeasurement(
  date: string,
  patch: { weightKg?: number | null; waistCm?: number | null },
): Promise<MeasurementRow> {
  // Transaction pour la même raison qu'au-dessus : `&date` est unique, et
  // deux appuis rapprochés sur le stepper de poids se croiseraient.
  return db.transaction('rw', db.measurements, async () => {
    const existing = await db.measurements.where('date').equals(date).first();
    const next: MeasurementRow = {
      date,
      weightKg: patch.weightKg !== undefined ? patch.weightKg : (existing?.weightKg ?? null),
      waistCm: patch.waistCm !== undefined ? patch.waistCm : (existing?.waistCm ?? null),
    };

    // Une ligne entièrement vide n'a rien à faire en base : elle diluerait les
    // moyennes en se faisant passer pour un jour relevé.
    if (next.weightKg === null && next.waistCm === null) {
      if (existing?.id !== undefined) await db.measurements.delete(existing.id);
      return next;
    }

    if (existing?.id !== undefined) {
      await db.measurements.put({ ...next, id: existing.id });
      return { ...next, id: existing.id };
    }
    const id = await db.measurements.add(next);
    return { ...next, id };
  });
}

export async function getMeasurement(date: string): Promise<MeasurementRow | undefined> {
  return db.measurements.where('date').equals(date).first();
}

export async function allMeasurements(): Promise<MeasurementRow[]> {
  return db.measurements.orderBy('date').toArray();
}

// ----------------------------------------------------------- suivi visuel --

/** Enregistre la photo de la semaine. Une seule par semaine : la reprise remplace. */
export async function savePhoto(
  row: Omit<ProgressPhotoRow, 'id' | 'cycleId'>,
): Promise<ProgressPhotoRow> {
  const cycleId = await idEcriture();
  const complet: ProgressPhotoRow = { ...row, cycleId };
  const existing = await db.progressPhotos
    .where('[cycleId+week]')
    .equals([cycleId, row.week])
    .first();
  if (existing?.id !== undefined) {
    await db.progressPhotos.put({ ...complet, id: existing.id });
    return { ...complet, id: existing.id };
  }
  const id = await db.progressPhotos.add(complet);
  return { ...complet, id };
}

export async function allPhotos(): Promise<ProgressPhotoRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.progressPhotos.where('cycleId').equals(cycleId).toArray();
  return lignes.sort((a, b) => a.week - b.week);
}

export async function deletePhoto(id: number): Promise<void> {
  await db.progressPhotos.delete(id);
}

/**
 * Photo d'exécution d'un mouvement. Plusieurs dates par exercice — c'est le
 * but : comparer le squat de la semaine 1 à celui de la semaine 9.
 */
export async function saveExerciseMedia(
  row: Omit<ExerciseMediaRow, 'id' | 'cycleId'>,
): Promise<ExerciseMediaRow> {
  const cycleId = await idEcriture();
  const complet: ExerciseMediaRow = { ...row, cycleId };
  const existing = await db.exerciseMedia
    .where('[exerciseId+date]')
    .equals([row.exerciseId, row.date])
    .first();
  if (existing?.id !== undefined) {
    await db.exerciseMedia.put({ ...complet, id: existing.id });
    return { ...complet, id: existing.id };
  }
  const id = await db.exerciseMedia.add(complet);
  return { ...complet, id };
}

export async function mediaForExercise(exerciseId: string): Promise<ExerciseMediaRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.exerciseMedia
    .where('[cycleId+exerciseId]')
    .equals([cycleId, exerciseId])
    .toArray();
  return lignes.sort((a, b) => a.date.localeCompare(b.date));
}

export async function allExerciseMedia(): Promise<ExerciseMediaRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.exerciseMedia.where('cycleId').equals(cycleId).toArray();
  return lignes.sort((a, b) => a.date.localeCompare(b.date));
}

export async function deleteExerciseMedia(id: number): Promise<void> {
  await db.exerciseMedia.delete(id);
}

/**
 * Fiche technique d'un mouvement. Une seule par exercice : en poser une
 * nouvelle remplace l'ancienne, sans laisser de doublon en base.
 */
export async function saveExerciseReference(
  row: Omit<ExerciseReferenceRow, 'id'>,
): Promise<ExerciseReferenceRow> {
  const existing = await db.exerciseReference.where('exerciseId').equals(row.exerciseId).first();
  if (existing?.id !== undefined) {
    await db.exerciseReference.put({ ...row, id: existing.id });
    return { ...row, id: existing.id };
  }
  const id = await db.exerciseReference.add(row);
  return { ...row, id };
}

export async function referenceForExercise(
  exerciseId: string,
): Promise<ExerciseReferenceRow | undefined> {
  return db.exerciseReference.where('exerciseId').equals(exerciseId).first();
}

export async function allExerciseReferences(): Promise<ExerciseReferenceRow[]> {
  return db.exerciseReference.orderBy('exerciseId').toArray();
}

export async function deleteExerciseReference(id: number): Promise<void> {
  await db.exerciseReference.delete(id);
}

/** Trace de vidéo : la date, pas le fichier. */
export async function logVideo(row: Omit<ExerciseVideoLogRow, 'id' | 'cycleId'>): Promise<void> {
  const cycleId = await idEcriture();
  const complet: ExerciseVideoLogRow = { ...row, cycleId };
  const existing = await db.exerciseVideoLog
    .where('[exerciseId+date]')
    .equals([row.exerciseId, row.date])
    .first();
  if (existing?.id !== undefined) await db.exerciseVideoLog.put({ ...complet, id: existing.id });
  else await db.exerciseVideoLog.add(complet);
}

export async function videoLogForExercise(exerciseId: string): Promise<ExerciseVideoLogRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.exerciseVideoLog
    .where('[cycleId+exerciseId]')
    .equals([cycleId, exerciseId])
    .toArray();
  return lignes.sort((a, b) => a.date.localeCompare(b.date));
}

export async function allVideoLog(): Promise<ExerciseVideoLogRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.exerciseVideoLog.where('cycleId').equals(cycleId).toArray();
  return lignes.sort((a, b) => a.date.localeCompare(b.date));
}

export async function deleteVideoLog(id: number): Promise<void> {
  await db.exerciseVideoLog.delete(id);
}

// ---------------------------------------------------------------------------
// Remarques par exercice
// ---------------------------------------------------------------------------

/**
 * Écrit la remarque du jour sur un exercice, à chaque frappe.
 *
 * Pas de bouton « enregistrer » : c'est la règle de toute l'appli, une saisie
 * n'est jamais en attente. La clé unique `[exerciseId+week+day]` fait que la
 * ligne est corrigée, pas empilée.
 *
 * Un champ vidé SUPPRIME la ligne plutôt que d'écrire une chaîne vide, sans
 * quoi le badge de relecture s'allumerait sur des remarques sans contenu.
 */
export async function saveExerciseNote(input: {
  exerciseId: string;
  week: number;
  day: DayIndex;
  date: string;
  text: string;
}): Promise<void> {
  const existing = await db.exerciseNotes
    .where('[cycleId+exerciseId+week+day]')
    .equals([await idEcriture(), input.exerciseId, input.week, input.day])
    .first();

  const texte = normalizeNote(input.text);
  if (texte === null) {
    if (existing?.id !== undefined) await db.exerciseNotes.delete(existing.id);
    return;
  }

  const row: ExerciseNoteRow = {
    cycleId: await idEcriture(),
    exerciseId: input.exerciseId,
    week: input.week,
    day: input.day,
    date: input.date,
    text: texte,
    updatedAt: Date.now(),
    ...(existing?.id !== undefined ? { id: existing.id } : {}),
  };
  await db.exerciseNotes.put(row);
}

/** Toutes les remarques laissées sur un mouvement, sur les 12 semaines. */
export async function notesForExercise(exerciseId: string): Promise<ExerciseNoteRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.exerciseNotes.where('exerciseId').equals(exerciseId).toArray();
  return lignes.filter((n) => n.cycleId === cycleId);
}

export async function allExerciseNotes(): Promise<ExerciseNoteRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.exerciseNotes.where('cycleId').equals(cycleId).toArray();
}

// ------------------------------------------- remarques appendues (v15) --

/**
 * Ajoute une remarque. Rien n'est jamais corrigé, rien n'est jamais écrasé.
 *
 * C'est la différence de fond avec `saveExerciseNote`, qui existe encore
 * au-dessus mais que plus personne n'appelle : celle-ci ne cherche pas de
 * ligne existante, elle en crée une. Deux remarques sur le même mouvement la
 * même séance font donc deux lignes — et c'est exactement ce qu'on veut, parce
 * que « épaule gauche tire » puis « c'est passé en 3e série » ne disent pas la
 * même chose que la seconde seule.
 *
 * Une remarque vide n'est pas ajoutée : `null` rendu, rien écrit.
 */
export async function addNote(input: {
  exerciseId: string | null;
  week: number;
  day: DayIndex;
  date: string;
  text: string;
}): Promise<NoteRow | null> {
  const texte = normalizeNote(input.text);
  if (texte === null) return null;
  const row: NoteRow = {
    cycleId: await idEcriture(),
    exerciseId: input.exerciseId,
    week: input.week,
    day: input.day,
    date: input.date,
    text: texte,
    at: Date.now(),
  };
  const id = await db.notes.add(row);
  return { ...row, id };
}

/** Toutes les remarques laissées sur un mouvement, sur les 12 semaines. */
export async function notesFor(exerciseId: string): Promise<NoteRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const lignes = await db.notes.where('exerciseId').equals(exerciseId).toArray();
  return lignes.filter((n) => n.cycleId === cycleId);
}

/**
 * Les remarques de SÉANCE — celles dont `exerciseId` vaut `null`.
 *
 * Elles ne passent pas par l'index `exerciseId` : IndexedDB n'indexe pas
 * `null`, donc ces lignes en sont absentes. Un parcours complet, et c'est
 * sans conséquence — on parle de quelques dizaines de lignes sur douze
 * semaines.
 */
export async function sessionNotes(): Promise<NoteRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  const toutes = await db.notes.where('cycleId').equals(cycleId).toArray();
  return toutes.filter((n) => n.exerciseId === null);
}

export async function allNotes(): Promise<NoteRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.notes.where('cycleId').equals(cycleId).toArray();
}

/**
 * Retire UNE remarque, celle-là et pas une autre.
 *
 * Append-only ne veut pas dire indélébile : une remarque tapée sur le mauvais
 * exercice doit pouvoir partir. C'est la même règle que pour un aliment
 * ajouté — on retire la ligne et on la refait, deux appuis, et aucune
 * ambiguïté sur ce qui reste écrit. Ce qui est interdit, c'est qu'une
 * remarque disparaisse SANS qu'on l'ait demandé.
 */
export async function deleteNote(id: number): Promise<void> {
  await db.notes.delete(id);
}

// --------------------------------- exercices de séance (v15) --

/**
 * Enregistre un remplacement ou un ajout — tout de suite.
 *
 * Même règle que partout : une saisie n'attend pas. Guillaume valide le
 * panneau, la ligne est en base, et fermer l'appli ne perd rien.
 *
 * Rien n'est écrasé : remplacer deux fois le même créneau dans la même séance
 * laisse deux lignes, et c'est la plus récente qui s'affiche (voir
 * `applyCustom`). Garder la première permet de savoir ce qui a été essayé.
 */
export async function addSessionExercise(input: {
  sessionId: number;
  week: number;
  day: DayIndex;
  date: string;
  kind: 'replace' | 'add';
  originalExerciseId: string | null;
  exerciseId: string;
  name: string;
  sets: number;
  reps: number;
  kg: number | null;
  restSec: number;
}): Promise<SessionExerciseRow> {
  const row: SessionExerciseRow = { ...input, cycleId: await idEcriture(), at: Date.now() };
  const id = await db.sessionExercises.add(row);
  return { ...row, id };
}

/** Les lignes d'UNE séance. */
export async function sessionExercisesFor(sessionId: number): Promise<SessionExerciseRow[]> {
  return db.sessionExercises.where('sessionId').equals(sessionId).toArray();
}

/**
 * Toutes les lignes, sur les douze semaines.
 *
 * Lues en entier parce que les puces « remplacé par » et « ajouté la semaine
 * dernière » regardent les séances PASSÉES du même jour. On parle de quelques
 * dizaines de lignes : un index par jour n'achèterait rien.
 */
export async function allSessionExercises(): Promise<SessionExerciseRow[]> {
  const cycleId = await idLecture();
  if (cycleId === null) return [];
  return db.sessionExercises.where('cycleId').equals(cycleId).toArray();
}

/**
 * Annule un remplacement ou un ajout, et retire les séries qui s'y
 * rattachaient.
 *
 * Les deux ensemble, et c'est le point délicat. Retirer la ligne seule
 * laisserait en base des séries rattachées à un exercice qui n'est plus dans
 * la séance : invisibles à l'écran, mais bien présentes dans l'historique et
 * dans la progression du mouvement remplaçant. L'écran demande donc
 * confirmation en disant combien de séries partent.
 *
 * Rend le nombre de séries supprimées, pour que l'écran puisse le dire.
 */
export async function cancelSessionExercise(id: number): Promise<number> {
  const row = await db.sessionExercises.get(id);
  if (!row) return 0;
  const series = await db.sets
    .where('[sessionId+exerciseId]')
    .equals([row.sessionId, row.exerciseId])
    .toArray();
  for (const s of series) if (s.id !== undefined) await db.sets.delete(s.id);
  await db.sessionExercises.delete(id);
  return series.length;
}

/** Combien de séries sont déjà saisies sur cet exercice de séance. */
export async function setsOnSessionExercise(
  sessionId: number,
  exerciseId: string,
): Promise<number> {
  return db.sets.where('[sessionId+exerciseId]').equals([sessionId, exerciseId]).count();
}

// --------------------------------------------------- brouillons (v15) --

/**
 * Le brouillon en cours de frappe pour ce créneau, ou `undefined`.
 *
 * `slot` est l'id du mouvement, ou `SESSION_NOTE_SLOT` pour la remarque de
 * séance.
 */
export async function noteDraft(
  slot: string,
  week: number,
  day: DayIndex,
): Promise<NoteDraftRow | undefined> {
  const cycleId = await idLecture();
  if (cycleId === null) return undefined;
  return db.noteDrafts.where('[cycleId+slot+week+day]').equals([cycleId, slot, week, day]).first();
}

/**
 * Écrit le brouillon à chaque frappe — ou le supprime s'il ne reste rien.
 *
 * La règle de l'appli vaut toujours : une saisie n'attend jamais. Ce qui
 * attend, c'est seulement son passage dans l'historique, et c'est le bouton
 * « Ajouter » qui le déclenche. Un téléphone verrouillé au milieu d'une phrase
 * ne perd donc rien.
 */
export async function saveNoteDraft(input: {
  slot: string;
  week: number;
  day: DayIndex;
  date: string;
  text: string;
}): Promise<void> {
  /*
   * DANS UNE TRANSACTION, et ce n'est pas une précaution de style.
   *
   * Chaque frappe lance une écriture sans attendre la précédente — c'est le
   * comportement voulu, une saisie n'attend pas. Mais « lire la ligne puis
   * l'écrire » hors transaction laisse deux appels voir « rien en base » et
   * insérer tous les deux : l'index unique rejette le second avec une
   * `ConstraintError`, et la frappe est perdue. Reproduit en test, et vu dans
   * le navigateur avant d'être corrigé.
   *
   * IndexedDB sérialise les transactions `readwrite` dont la portée se
   * recoupe : la seconde ne démarre qu'une fois la première validée, donc la
   * lecture voit toujours ce que l'écriture précédente a posé.
   */
  // Hors transaction, pour la même raison que dans `ensureSession` : la
  // portée déclarée ne contient pas `cycles`.
  const cycleId = await idEcriture();

  await db.transaction('rw', db.noteDrafts, async () => {
    const existing = await db.noteDrafts
      .where('[cycleId+slot+week+day]')
      .equals([cycleId, input.slot, input.week, input.day])
      .first();
    if (input.text.trim() === '') {
      if (existing?.id !== undefined) await db.noteDrafts.delete(existing.id);
      return;
    }
    const row: NoteDraftRow = {
      cycleId,
      slot: input.slot,
      week: input.week,
      day: input.day,
      date: input.date,
      text: input.text,
      updatedAt: Date.now(),
      ...(existing?.id !== undefined ? { id: existing.id } : {}),
    };
    await db.noteDrafts.put(row);
  });
}

/**
 * Transforme le brouillon en remarque, et vide le champ.
 *
 * Rend la remarque créée, ou `null` si le brouillon était vide — ce qui
 * permet d'appeler cette fonction sans savoir s'il y avait quelque chose à
 * ajouter. C'est ce qui rend possible la reprise automatique à la fin de la
 * séance : on la demande pour chaque créneau, et seuls ceux qui portaient une
 * phrase produisent une ligne.
 */
export async function commitNoteDraft(
  slot: string,
  week: number,
  day: DayIndex,
  exerciseId: string | null,
): Promise<NoteRow | null> {
  const brouillon = await noteDraft(slot, week, day);
  if (!brouillon) return null;
  const ajoutee = await addNote({
    exerciseId,
    week,
    day,
    date: brouillon.date,
    text: brouillon.text,
  });
  if (brouillon.id !== undefined) await db.noteDrafts.delete(brouillon.id);
  return ajoutee;
}

/**
 * Ajoute tous les brouillons restants d'une séance.
 *
 * Appelée au moment où Guillaume marque la séance terminée. C'est le filet du
 * bouton « Ajouter » : une phrase oubliée dans un champ serait sinon la seule
 * chose que ce découpage brouillon / historique pourrait faire perdre.
 *
 * Rend le nombre de remarques ajoutées, pour que l'écran puisse le dire.
 */
export async function commitAllDrafts(week: number, day: DayIndex): Promise<number> {
  const cycleId = await idLecture();
  if (cycleId === null) return 0;
  const brouillons = await db.noteDrafts
    .where('[week+day]')
    .equals([week, day])
    .filter((d) => d.cycleId === cycleId)
    .toArray();
  let n = 0;
  for (const b of brouillons) {
    const exerciseId = b.slot === SESSION_NOTE_SLOT ? null : b.slot;
    const ajoutee = await commitNoteDraft(b.slot, week, day, exerciseId);
    if (ajoutee) n += 1;
  }
  return n;
}

export interface PhotoUsage {
  count: number;
  bytes: number;
  /** Place réellement disponible d'après le navigateur, si elle est connue. */
  quotaBytes: number | null;
  usedBytes: number | null;
}

/**
 * Encombrement des photos, pour le dire avant qu'il devienne un problème.
 *
 * On somme les tailles déjà mémorisées à l'écriture plutôt que de relire les
 * blobs : compter 200 photos ne doit pas coûter 50 Mo de lecture.
 */
export async function photoUsage(): Promise<PhotoUsage> {
  const [photos, media, references] = await Promise.all([
    allPhotos(),
    allExerciseMedia(),
    allExerciseReferences(),
  ]);
  const rows = [...photos, ...media, ...references];
  let quotaBytes: number | null = null;
  let usedBytes: number | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      quotaBytes = est.quota ?? null;
      usedBytes = est.usage ?? null;
    } catch {
      // Estimation indisponible : on affichera seulement notre propre total.
    }
  }
  return {
    count: rows.length,
    bytes: rows.reduce((n, r) => n + r.bytes, 0),
    quotaBytes,
    usedBytes,
  };
}

// -------------------------------------------------- historique pour l'engine --

/**
 * Transforme les séries enregistrées en index d'occurrences, la matière
 * première de `applyProgression`.
 *
 * Pour une semaine donnée : on retient la charge la plus lourde travaillée, le
 * RPE le plus élevé ressenti (la dernière série est la plus représentative de
 * la difficulté réelle) et le moindre échec.
 */
export function buildHistoryIndex(sets: SetRow[]): HistoryIndex {
  /*
   * Groupé par SÉANCE — semaine ET jour — et non par semaine seule.
   *
   * Un seul mouvement du programme revient deux fois dans la même semaine : le
   * Broad Jump, vendredi puis samedi. Groupées par semaine, ces deux séances
   * n'en faisaient qu'une, et le saut du vendredi devenait invisible depuis le
   * samedi. Pour les quarante autres exercices, qui n'apparaissent qu'un jour
   * par semaine, le regroupement est identique au précédent — un test le
   * vérifie plutôt que de le supposer.
   */
  const parSeance = new Map<string, Map<string, SetRow[]>>();

  for (const s of sets) {
    if (
      s.actualReps === null &&
      s.actualKg === null &&
      s.actualRpe === null &&
      s.measureValue == null
    )
      continue;
    let seances = parSeance.get(s.exerciseId);
    if (!seances) parSeance.set(s.exerciseId, (seances = new Map()));
    const cle = `${s.week}/${s.day}`;
    const list = seances.get(cle);
    if (list) list.push(s);
    else seances.set(cle, [s]);
  }

  const index: HistoryIndex = {};
  for (const [exerciseId, seances] of parSeance) {
    const occurrences: Occurrence[] = [];
    const triees = [...seances.values()].sort((a, b) =>
      a[0]!.week !== b[0]!.week ? a[0]!.week - b[0]!.week : a[0]!.day - b[0]!.day,
    );
    for (const rows of triees) {
      const week = rows[0]!.week;
      const kgs = rows.map((r) => r.actualKg).filter((k): k is number => k !== null);
      const rpes = rows.map((r) => r.actualRpe).filter((r): r is number => r !== null);
      /*
       * Les mesures viennent des MÊMES lignes que les kilos : un seul passage,
       * une seule source. Le meilleur essai de la semaine, comme pour la
       * charge — un saut se juge à sa meilleure distance, pas à sa moyenne.
       * Un sprint aussi se juge à son meilleur essai, donc au plus COURT : le
       * sens est décidé par `LOWER_IS_BETTER`, pas ici.
       */
      /*
       * L'unité de la séance : celle de la PREMIÈRE série mesurée, dans
       * l'ordre des séries.
       *
       * Il faut bien en choisir une, parce qu'un « meilleur essai » n'a pas de
       * sens si on mélange des mètres et des pas. La première est celle sur
       * laquelle Guillaume a ouvert la séance, donc celle qui décrit ce qu'il
       * a fait ; les séries d'une autre unité ne sont pas converties, elles
       * sortent simplement de l'agrégat — leur chiffre reste intact dans
       * `sets`, et le format de la séance les affiche telles quelles.
       */
      const ordonnees = [...rows].sort((a, b) => a.setIndex - b.setIndex);
      const premiereMesuree = ordonnees.find(
        (r) => r.measureValue !== null && r.measureValue !== undefined,
      );
      /*
       * L'unité n'est RETENUE que si la série en portait vraiment une. Sans
       * cette nuance, un Broad Jump — mesuré en centimètres, donc sans unité
       * m/pas — aurait reçu le repli « m » de `unitOf`, et la puce aurait
       * annoncé « 232 m » au lieu de « 232 cm ». Le repli sert à COMPARER, pas
       * à étiqueter.
       */
      const unite =
        premiereMesuree && isUnitId(premiereMesuree.measureUnit)
          ? premiereMesuree.measureUnit
          : null;
      const reference = premiereMesuree ? unitOf(premiereMesuree) : null;
      const mesures = ordonnees
        .filter((r) => reference === null || unitOf(r) === reference)
        .map((r) => r.measureValue)
        .filter((m): m is number => m !== null && m !== undefined);
      const first = rows[0]!;
      const target: RPETarget | null =
        first.targetRpeMin !== null && first.targetRpeMax !== null
          ? {
              min: first.targetRpeMin,
              max: first.targetRpeMax,
              label: first.targetRpeLabel ?? '',
            }
          : null;

      occurrences.push({
        exerciseId,
        week,
        day: first.day,
        kg: kgs.length ? Math.max(...kgs) : null,
        plannedKg: first.plannedKg,
        rpe: rpes.length ? Math.max(...rpes) : null,
        failed: rows.some((r) => r.failed),
        targetRPE: target,
        completed: rows.some((r) => r.actualReps !== null),
        measure: mesures.length
          ? lowerIsBetter(exerciseId)
            ? Math.min(...mesures)
            : Math.max(...mesures)
          : null,
        measureUnit: unite,
        /*
         * Le détail série par série, dans l'ordre où elles ont été faites.
         *
         * Trié sur `setIndex` et non sur l'ordre d'écriture : corriger la
         * deuxième série après avoir validé la quatrième réécrit la ligne, et
         * la relire dans l'ordre de la base donnerait « 2e, 3e, 4e, 2e ».
         */
        sets: ordonnees.map((r) => ({
          reps: r.actualReps,
          kg: r.actualKg,
          measure: r.measureValue,
          measureUnit: r.measureUnit ?? null,
        })),
      });
    }
    index[exerciseId] = occurrences;
  }

  return index;
}

export async function loadHistoryIndex(): Promise<HistoryIndex> {
  return buildHistoryIndex(await allSets());
}

// ------------------------------------------------- aliments personnalisés --

/**
 * Les valeurs d'aliment corrigées, prêtes pour l'engine.
 *
 * Une ligne absente n'est pas une valeur à zéro : c'est un aliment auquel
 * Guillaume n'a pas touché, donc celui du .md. `undefined` est donc conservé
 * champ par champ, jamais remplacé par 0.
 */
export async function allFoodOverrides(): Promise<FoodOverrides> {
  const out: FoodOverrides = {};
  for (const r of await db.foodOverrides.toArray()) {
    out[r.foodId] = {
      qty: r.qty,
      kcal: r.kcal,
      proteinG: r.proteinG,
      carbsG: r.carbsG,
      fatG: r.fatG,
      productId: r.productId,
    };
  }
  return out;
}

/** Écrit les valeurs corrigées d'un aliment, ou efface la ligne si elle redevient vide. */
export async function saveFoodOverride(foodId: string, patch: FoodOverride): Promise<void> {
  const vide = Object.values(patch).every((v) => v === undefined);
  const existing = await db.foodOverrides.where('foodId').equals(foodId).first();
  if (vide) {
    if (existing?.id !== undefined) await db.foodOverrides.delete(existing.id);
    return;
  }
  /*
   * On REMPLACE la ligne, champ par champ, en repartant de ce qui y était.
   *
   * Sans ça, enregistrer une quantité effacerait le remplacement enregistré
   * juste avant : les deux vivent sous la même clé de ligne, et l'écran ne les
   * saisit pas en même temps. Un champ absent du patch veut dire « n'y touche
   * pas », pas « efface-le ».
   */
  const row: FoodOverrideRow = { ...existing, foodId, ...sansIndefinis(patch) };
  if (existing?.id !== undefined) await db.foodOverrides.update(existing.id, row);
  else await db.foodOverrides.add(row);
}

/** Les seules clés réellement renseignées — `undefined` ne doit rien écraser. */
function sansIndefinis(patch: FoodOverride): Partial<FoodOverride> {
  return Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
}

// ------------------------------------------------- aliments personnalisés --

/**
 * Enregistre un aliment saisi par Guillaume, réutilisable ensuite partout.
 *
 * `foodId` est unique : ressaisir le même aliment corrige le premier au lieu
 * d'empiler des doublons dans la liste de choix.
 */
export async function saveCustomFood(row: Omit<CustomFoodRow, 'id'>): Promise<void> {
  const existing = await db.customFoods.where('foodId').equals(row.foodId).first();
  if (existing?.id !== undefined) await db.customFoods.update(existing.id, row);
  else await db.customFoods.add(row);
}

export async function allCustomFoods(): Promise<CustomFoodRow[]> {
  return db.customFoods.orderBy('addedAt').reverse().toArray();
}

export async function deleteCustomFood(foodId: string): Promise<void> {
  const existing = await db.customFoods.where('foodId').equals(foodId).first();
  if (existing?.id !== undefined) await db.customFoods.delete(existing.id);
}

/** Revient au .md pour un aliment, ou pour tous quand `foodId` est omis. */
export async function resetFoodOverrides(foodId?: string): Promise<void> {
  if (foodId === undefined) {
    await db.foodOverrides.clear();
    return;
  }
  const existing = await db.foodOverrides.where('foodId').equals(foodId).first();
  if (existing?.id !== undefined) await db.foodOverrides.delete(existing.id);
}

// ------------------------------------------------------- repas réellement pris --

/**
 * Les repas cochés ce jour-là, par identifiant.
 *
 * Un `Set` et non une liste : l'écran ne demande jamais « lesquels » mais
 * « celui-ci, l'ai-je pris ? », et c'est la seule question qu'il pose par repas.
 */
export async function mealsEatenOn(date: string): Promise<Set<string>> {
  const rows = await db.mealLog.where('date').equals(date).toArray();
  return new Set(rows.map((r) => r.mealId));
}

/**
 * Coche ou décoche un repas.
 *
 * Décocher SUPPRIME la ligne plutôt que d'y écrire un « false » : l'absence
 * veut déjà dire « pas pris », et deux façons d'exprimer la même chose finissent
 * toujours par se contredire.
 */
export async function setMealEaten(date: string, mealId: string, eaten: boolean): Promise<void> {
  const existing = await db.mealLog.where('[date+mealId]').equals([date, mealId]).first();
  if (!eaten) {
    if (existing?.id !== undefined) await db.mealLog.delete(existing.id);
    return;
  }
  if (existing) return;
  const row: Omit<MealLogRow, 'id'> = {
    date,
    mealId,
    at: new Date().toISOString(),
  };
  await db.mealLog.add(row as MealLogRow);
}

/** Efface les coches d'une journée — le bouton « j'ai mal coché, je recommence ». */
export async function clearMealsEatenOn(date: string): Promise<void> {
  const rows = await db.mealLog.where('date').equals(date).toArray();
  await db.mealLog.bulkDelete(rows.map((r) => r.id!).filter((id) => id !== undefined));
}

// ------------------------------------------- palier choisi pour une journée --

/**
 * Le palier retenu pour cette journée, ou `null` si le programme fait foi.
 *
 * `null` et non une valeur par défaut : l'appelant seul sait ce que le
 * programme prévoit ce jour-là, et lui rendre « rest » ici reviendrait à
 * décider à sa place.
 */
export async function dayKindOverride(date: string): Promise<DayKindRow['kind'] | null> {
  const row = await db.dayKind.where('date').equals(date).first();
  return row?.kind ?? null;
}

/**
 * Détourne une journée vers l'autre palier, ou la rend au programme.
 *
 * `null` SUPPRIME la ligne plutôt que d'y écrire le palier du programme : une
 * ligne qui dirait la même chose que le programme deviendrait fausse le jour où
 * le programme change, et on ne saurait plus si c'était un choix ou un reste.
 */
export async function setDayKindOverride(
  date: string,
  kind: DayKindRow['kind'] | null,
): Promise<void> {
  const existing = await db.dayKind.where('date').equals(date).first();
  if (kind === null) {
    if (existing?.id !== undefined) await db.dayKind.delete(existing.id);
    return;
  }
  if (existing?.id !== undefined) await db.dayKind.update(existing.id, { kind });
  else await db.dayKind.add({ date, kind } as DayKindRow);
}

// ---------------------------------------------------------- suivi de douleur --
/*
 * L'écran de suivi n'existe plus : il portait la blessure d'une seule
 * personne, et le programme s'adresse à tous. La table, elle, reste — on ne
 * supprime pas des données déjà saisies, et l'export les emporte toujours.
 */

/**
 * Les lignes de suivi d'une journée, par exercice.
 *
 * Une `Map` et non une liste : l'écran pose toujours la question exercice par
 * exercice — « celui-là, qu'est-ce que j'avais noté ? ».
 */
export async function painLogOn(date: string): Promise<Map<string, PainLogRow>> {
  const rows = await db.painLog.where('date').equals(date).toArray();
  return new Map(rows.map((r) => [r.exId, r]));
}

/** L'historique d'un exercice, de la note la plus ancienne à la plus récente. */
export async function painLogFor(exId: string): Promise<PainLogRow[]> {
  const rows = await db.painLog.where('exId').equals(exId).toArray();
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export async function allPainLogs(): Promise<PainLogRow[]> {
  return db.painLog.orderBy('date').toArray();
}

/**
 * Écrit ou corrige la note du jour pour un exercice.
 *
 * Une ligne entièrement vide est SUPPRIMÉE plutôt que gardée à zéro : « rien
 * noté » et « zéro douleur » ne disent pas la même chose, et laisser traîner
 * des lignes vides ferait mentir la courbe.
 */
export async function savePain(
  date: string,
  exId: string,
  patch: Partial<Omit<PainLogRow, 'id' | 'date' | 'exId'>>,
): Promise<PainLogRow | null> {
  /*
   * Même transaction, même raison que pour les brouillons de remarque : deux
   * appuis rapprochés sur un curseur lancent deux « lire puis écrire » qui se
   * croisent, voient tous les deux « rien en base », et insèrent tous les deux
   * — l'index unique rejette alors le second et l'appui est perdu.
   *
   * Le défaut était là avant les remarques appendues ; il s'est vu en les
   * testant, et il se corrige de la même façon.
   */
  return db.transaction('rw', db.painLog, async () => {
    const existing = await db.painLog.where('[date+exId]').equals([date, exId]).first();
    const next: PainLogRow = {
      date,
      exId,
      during: null,
      after: null,
      nextDay: null,
      toleratedKg: null,
      rom: null,
      ...existing,
      ...patch,
    };

    const vide =
      next.during === null &&
      next.after === null &&
      next.nextDay === null &&
      next.toleratedKg === null &&
      next.rom === null;

    if (vide) {
      if (existing?.id !== undefined) await db.painLog.delete(existing.id);
      return null;
    }
    if (existing?.id !== undefined) {
      await db.painLog.put({ ...next, id: existing.id });
      return { ...next, id: existing.id };
    }
    const id = await db.painLog.add(next);
    return { ...next, id };
  });
}

// ------------------------------------------- aliments mangés en plus du plan --

/** Les aliments ajoutés ce jour-là, dans l'ordre où ils ont été saisis. */
export async function extrasOn(date: string): Promise<ExtraFoodRow[]> {
  const rows = await db.extraFoods.where('date').equals(date).toArray();
  return rows.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
}

/**
 * Ajoute un aliment à un repas de la journée.
 *
 * La composition est RECOPIÉE dans la ligne, pas référencée : un ajout est un
 * fait daté, et changer de marque de skyr en novembre ne doit pas réécrire les
 * journées d'octobre. Voir `ExtraFoodRow`.
 *
 * Rien n'est fusionné non plus : deux ajouts du même aliment font deux lignes.
 * Les additionner d'office empêcherait d'en retirer une seule, et sur un écran
 * où tout se corrige, ne pas pouvoir défaire est pire que répéter.
 */
export async function addExtra(
  date: string,
  mealId: string,
  qty: number,
  food: {
    id: string;
    label: string;
    unit: ExtraFoodRow['unit'];
    per: number;
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  },
): Promise<void> {
  await db.extraFoods.add({
    date,
    mealId,
    qty,
    foodId: food.id,
    label: food.label,
    unit: food.unit,
    per: food.per,
    kcal: food.kcal,
    proteinG: food.proteinG,
    carbsG: food.carbsG,
    fatG: food.fatG,
  } as ExtraFoodRow);
}

export async function removeExtra(id: number): Promise<void> {
  await db.extraFoods.delete(id);
}

export async function allExtras(): Promise<ExtraFoodRow[]> {
  return db.extraFoods.orderBy('date').toArray();
}
