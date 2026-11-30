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
import { modulePourCycle } from './registre';

/**
 * Les jours d'entraînement : ceux du programme suivi ; LADIES (pas de jours
 * fixes) ou aucun programme : le nombre de séances déclaré, en semaine type.
 */
export function joursDuProgramme(
  famille: FamilleId | null,
  programmeId: string | null,
  seances: string,
): number[] {
  const module = famille === 'femmes' ? null : modulePourCycle(programmeId);
  return joursEntrainementTypes(module?.joursDeLaSemaine(1) ?? null, seances);
}

export function contexteDuProgramme(
  famille: FamilleId | null,
  programmeId: string | null,
  seances: string,
): ContexteProgramme {
  return {
    regard: regardDe(famille),
    joursEntrainement: joursDuProgramme(famille, programmeId, seances),
  };
}
