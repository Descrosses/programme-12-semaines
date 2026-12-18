/**
 * MASS CONGESTION à 4 ou 5 séances, côté base (`regles-mass-cinq-seances.md`
 * §3).
 *
 * Le choix vit sur la ligne du cycle (`CycleRow.mass4`, non indexé, sans
 * migration, dans l'export) : une liste de formules « à partir de la semaine
 * N ». Le geste relit TOUJOURS la base avant d'écrire, et c'est LUI qui
 * calcule la semaine d'effet : l'écran ne la choisit jamais.
 */
import { currentWeek, SANS_PAUSE } from '../engine/calendar';
import { etatDesSeances } from '../engine/calendrierSouple';
import {
  estAccent,
  formuleEnVigueur,
  formulesValides,
  poserFormule,
  semaineDEffet,
  type AccentMass4,
  type FormuleMass4,
  type PlacesMass4,
} from '../programmes/mass4/cinqSeances';
import { SEMAINES_MASS4 } from '../programmes/mass4/types';
import { moduleDuCycle } from '../programmes/registre';
import { db } from './db';
import { allSessions, allSets, cycleActif } from './repo';

export const MASS4_PROGRAMME_ID = 'mass4';

export interface EtatFormuleMass4 {
  cycleId: number;
  formules: FormuleMass4[];
  /** La semaine à partir de laquelle un changement vaudrait ; `null` : plus aucune. */
  semaineDEffet: number | null;
  /** L'accent qui vaut (ou vaudra) à partir de cette semaine ; sans elle, celui de la dernière semaine. */
  accent: AccentMass4 | null;
  /** Les jours placés par la personne pour cette même semaine (§7) ; absent = la semaine proposée. */
  places: PlacesMass4 | undefined;
  /** L'accent de la semaine du calendrier (la 1re avant le début, ou sans date). */
  accentEnCours: AccentMass4 | null;
  /** Ses jours placés, s'il y en a. */
  placesEnCours: PlacesMass4 | undefined;
  /** Rien n'est commencé : le choix vaut pour tout le cycle. */
  vierge: boolean;
}

/** L'état du choix pour le cycle actif ; `null` hors d'un cycle MASS CONGESTION en cours. */
export async function etatFormuleMass4(todayIso: string): Promise<EtatFormuleMass4 | null> {
  const cycle = await cycleActif();
  if (!cycle || cycle.id === undefined) return null;
  if (cycle.programmeId !== MASS4_PROGRAMME_ID || cycle.statut !== 'en-cours') return null;
  const formules = formulesValides(cycle.mass4?.formules);
  const [seances, series] = await Promise.all([allSessions(), allSets()]);
  const etat = etatDesSeances(seances, series);
  /* Une semaine est entamée dès qu'une de ses séances est commencée OU
     marquée « non faite » : dans les deux cas la personne y est passée. */
  let derniere: number | null = null;
  const touchees = [
    ...series.map((s) => ({ week: s.week, day: s.day })),
    ...seances.map((s) => ({ week: s.week, day: s.day })),
  ];
  for (const s of touchees) {
    if (etat(s) === 'vierge') continue;
    if (derniere === null || s.week > derniere) derniere = s.week;
  }
  const vierge = derniere === null;
  const semaineCalendaire = currentWeek(
    cycle.startDate,
    todayIso,
    moduleDuCycle(cycle),
    cycle.pauses ?? SANS_PAUSE,
  );
  const effet = semaineDEffet({
    vierge,
    semaineCalendaire,
    derniereSemaineCommencee: derniere,
  });
  const semaineLue = effet ?? SEMAINES_MASS4[SEMAINES_MASS4.length - 1]!;
  const prevue = formuleEnVigueur(formules, semaineLue);
  const enCours = formuleEnVigueur(formules, semaineCalendaire ?? SEMAINES_MASS4[0]!);
  return {
    cycleId: cycle.id,
    formules,
    semaineDEffet: effet,
    accent: prevue?.accent ?? null,
    places: prevue?.places,
    accentEnCours: enCours?.accent ?? null,
    placesEnCours: enCours?.places,
    vierge,
  };
}

/**
 * Pose le choix : `null` = 4 séances, un accent = 5 séances ; `places` = les
 * jours que la personne a placés (§7), absent = la semaine proposée. Des
 * places qui ne respectent pas les règles sont ignorées (`poserFormule`).
 * Rend la semaine d'effet, ou `null` si rien n'a été écrit (pas de cycle MASS
 * CONGESTION en cours, accent inconnu, plus de semaine suivante).
 */
export async function choisirFormuleMass4(
  accent: AccentMass4 | null,
  todayIso: string,
  places?: PlacesMass4,
): Promise<number | null> {
  if (accent !== null && !estAccent(accent)) return null;
  const etat = await etatFormuleMass4(todayIso);
  if (etat === null || etat.semaineDEffet === null) return null;
  const formules = poserFormule(etat.formules, etat.semaineDEffet, accent, places);
  await db.cycles.update(etat.cycleId, { mass4: { formules } });
  return etat.semaineDEffet;
}
