/**
 * La fin d'un cycle LADIES (`regles-fin-de-cycle.md` §8.3, lot 2 VALIDÉ le 19
 * décembre) : ses trois chiffres et « Ta progression », lus dans SES séances
 * (`femmesSeances`). Fonctions pures, lecture seule.
 *
 * Un tour validé = une série, comme dans son Progrès. Maison et salle restent
 * deux exercices ; gainage et cardio n'entrent ni dans les records, ni dans
 * le tonnage, ni dans la progression.
 */

import { PHASES } from '../../data/femmes/phases';
import type { ChiffresDuCycle } from '../finDeCycle';
import { tonnage } from '../progres';
import { tousLesRecords } from '../progresCommun';
import { progressionDuCycle, type ProgressionDuCycle } from '../progressionCycle';
import { avancement, type SeanceFaite } from './avancement';
import { seriesFemmes, type SeanceFemmesLue } from './progres';

/** Ce que la fin de cycle lit d'une séance LADIES enregistrée. */
export type SeanceFemmesDuCycle = SeanceFemmesLue & SeanceFaite;

/**
 * Les exercices du programme, dans son ordre (phase après phase, maison puis
 * salle), et ceux qui OUVRENT chacune de ses trois phases.
 */
export function ordreFemmes(): { ordre: string[]; ouvertures: string[] } {
  const ordre: string[] = [];
  const ouvertures: string[] = [];
  for (const phase of Object.values(PHASES)) {
    phase.circuit.forEach((ligne, i) => {
      for (const id of [ligne.maison, ligne.salle]) {
        if (!ordre.includes(id)) ordre.push(id);
        if (i === 0 && !ouvertures.includes(id)) ouvertures.push(id);
      }
    });
  }
  return { ordre, ouvertures };
}

/**
 * §8.3 — séances faites / 30, records du cycle (jugés sur TOUTES les séances
 * LADIES du téléphone), tonnage des exercices en répétitions.
 */
export function chiffresFemmes(
  duCycle: readonly SeanceFemmesDuCycle[],
  toutes: readonly SeanceFemmesLue[],
): ChiffresDuCycle {
  const av = avancement(duCycle);
  const miennes = new Set(duCycle.map((s) => s.id).filter((id) => id !== undefined));
  return {
    faites: av.faites,
    prevues: av.total,
    records: tousLesRecords(seriesFemmes(toutes)).filter((r) => miennes.has(r.serie.sessionId))
      .length,
    tonnageKg: tonnage(seriesFemmes(duCycle)),
  };
}

/** §8.1, §8.2 — « Ta progression » d'un cycle LADIES. */
export function progressionFemmes(duCycle: readonly SeanceFemmesLue[]): ProgressionDuCycle {
  return progressionDuCycle({ series: seriesFemmes(duCycle), ...ordreFemmes() });
}
