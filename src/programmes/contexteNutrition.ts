/**
 * Ce que le programme EN COURS impose à la répartition de la cible
 * (`regles-cibles-nutrition.md` §5 : jour de repos, « Changer de
 * programme ») : le regard MASS, et les jours d'entraînement de sa semaine
 * type. Un seul endroit, lu par la fin du questionnaire ET par l'onglet
 * Nutrition — sinon les deux pourraient ne pas s'accorder.
 */
import type { FamilleId } from '../data/catalogue';
import { joursEntrainementTypes } from '../engine/cibleRepos';
import { regardDe } from '../engine/cibleProposee';
import type { ContexteProgramme } from '../engine/adaptationProgramme';
import { moduleDuCycle } from './registre';

/** Le cycle suivi, tel que `moduleDuCycle` le lit (programme et forme choisie). */
export type CycleSuivi = Parameters<typeof moduleDuCycle>[0];

/**
 * Les jours d'entraînement : ceux du programme suivi ; LADIES (pas de jours
 * fixes) ou aucun programme : le nombre de séances déclaré, en semaine type.
 *
 * MASS CONGESTION à 4 ou 5 séances (`regles-mass-cinq-seances.md` §4) : la
 * semaine type est celle du DERNIER choix — la dernière semaine du
 * programme la porte toujours, un choix valant « à partir de la semaine N ».
 */
export function joursDuProgramme(
  famille: FamilleId | null,
  cycle: CycleSuivi,
  seances: string,
): number[] {
  if (famille === 'femmes' || cycle == null) return joursEntrainementTypes(null, seances);
  const module = moduleDuCycle(cycle);
  const semaine =
    cycle.mass4 !== undefined ? (module.semaines[module.semaines.length - 1] ?? 1) : 1;
  return joursEntrainementTypes(module.joursDeLaSemaine(semaine), seances);
}

export function contexteDuProgramme(
  famille: FamilleId | null,
  cycle: CycleSuivi,
  seances: string,
): ContexteProgramme {
  return {
    regard: regardDe(famille),
    joursEntrainement: joursDuProgramme(famille, cycle, seances),
  };
}
