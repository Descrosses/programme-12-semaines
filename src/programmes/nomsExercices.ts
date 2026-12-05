/**
 * Le nom affiché d'un exercice, quel que soit le programme qui l'a prescrit
 * (écran Progrès commun, `regles-progres.md` §4).
 *
 * Les records et l'historique couvrent TOUT ce que le téléphone a enregistré :
 * des séries de POWER, de MASS, d'un programme importé, d'un exercice tapé à
 * la main. Chaque identifiant garde son nom d'origine ; rien n'est fusionné,
 * et un identifiant qu'aucune source ne connaît s'affiche tel quel plutôt que
 * sous un nom deviné.
 */

import { EXERCISES } from '../data/exercises';
import { EXERCISES as EXERCICES_FEMMES } from '../data/femmes/exercises';
import { REMPLACEMENTS_POWER } from '../data/remplacementsPower';
import { freeId } from '../engine/customExercise';
import { EMPTY_CONTEXT } from '../engine/types';
import { EXERCICES_MASS4 } from './mass4/exercices';
import { SEANCES_FORCE } from './massforce/seances';
import type { ModuleProgramme } from './types';

/** Les noms écrits dans le code : POWER, ses remplaçants, MASS, LADIES. */
function nomsLivres(): Map<string, string> {
  const noms = new Map<string, string>();
  for (const [id, def] of Object.entries(EXERCICES_FEMMES)) noms.set(id, def.name);
  for (const [id, def] of Object.entries(EXERCICES_MASS4)) noms.set(id, def.nom);
  for (const seance of SEANCES_FORCE) {
    for (const ligne of seance.lignes) for (const o of ligne.options) noms.set(o.id, o.nom);
  }
  // Un remplaçant de fin de cycle s'enregistre sous l'identifiant de son nom.
  for (const ligne of REMPLACEMENTS_POWER) {
    for (const r of ligne.remplacants) noms.set(freeId(r.exercice), r.exercice);
  }
  // POWER en dernier : ses identifiants sont les plus anciens de la base.
  for (const [id, def] of Object.entries(EXERCISES)) noms.set(id, def.name);
  return noms;
}

/** Les noms que portent les séances d'un module (programme importé surtout). */
function nomsDuModule(module: ModuleProgramme): Map<string, string> {
  const noms = new Map<string, string>();
  for (const week of module.semaines) {
    for (const day of module.joursDeLaSemaine(week)) {
      const seance = module.getSession(week, day, EMPTY_CONTEXT);
      for (const ex of seance?.exercises ?? []) noms.set(ex.id, ex.name);
    }
  }
  return noms;
}

/**
 * Le dictionnaire des noms. Priorité : le nom FIGÉ au moment où l'exercice a
 * été ajouté ou remplacé à la main, puis les séances des programmes suivis,
 * puis les noms livrés.
 */
export function nomsDesExercices(
  modules: readonly ModuleProgramme[],
  ajoutes: readonly { exerciseId: string; name: string }[],
): (exerciseId: string) => string {
  const noms = nomsLivres();
  for (const m of modules) for (const [id, nom] of nomsDuModule(m)) noms.set(id, nom);
  for (const a of ajoutes) noms.set(a.exerciseId, a.name);
  return (exerciseId) => noms.get(exerciseId) ?? exerciseId;
}
