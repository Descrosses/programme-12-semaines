/**
 * LADIES : la ligne « Record » sous un tour validé et le bilan de fin de
 * séance (`regles-progres.md` §2 et §3, lot 1 étendu à LADIES).
 *
 * Ce que ces tests figent :
 * - les mêmes règles que POWER et MASS : jamais au premier passage, jamais
 *   pour un gainage, seul le meilleur tour de la séance par exercice ;
 * - le record est rattaché au BON tour (exercice + rang), pas à une heure ;
 * - maison et salle restent deux exercices ; les séances d'un autre cycle
 *   comptent (tout l'historique du téléphone) ;
 * - deux séances du même jour sont rangées par leur heure de début ;
 * - le bilan compte TOUS les tours validés (gainage compris), son tonnage
 *   et ses écarts ne portent que sur les exercices en répétitions ;
 * - l'écran branche les deux, en lecture seule.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  bilanSeanceFemmes,
  cleTour,
  recordsParTour,
  seriesFemmes,
  type SeanceFemmesLue,
} from './progres';
import type { ExerciseRecord } from './types';

const ex = (exerciseId: string, tours: ([number, number | null] | null)[]): ExerciseRecord => ({
  exerciseId,
  week: 1,
  day: 0,
  date: '2026-12-01',
  version: 'salle',
  planned: 12,
  actual: 12,
  kg: null,
  ressenti: null,
  remarque: null,
  tours: tours.map((t) => (t === null ? null : { reps: t[0], kg: t[1] })),
});
const seance = (
  id: number,
  date: string,
  exercices: ExerciseRecord[],
  debut?: number,
): SeanceFemmesLue => ({
  id,
  semaine: 1,
  date,
  exercices,
  ...(debut === undefined ? {} : { debut }),
});
const REPS = new Set(['squat', 'squat-salle', 'pompes']);
const lire = (seances: SeanceFemmesLue[]) => seriesFemmes(seances, REPS);

describe('LADIES — la ligne « Record » sous un tour', () => {
  it('jamais au premier passage', () => {
    const toutes = lire([
      seance(1, '2026-12-01', [
        ex('squat', [
          [12, 8],
          [12, 8],
          [12, 8],
        ]),
      ]),
    ]);
    expect(recordsParTour(toutes, 1).size).toBe(0);
  });

  it('plus lourd, ou plus de répétitions : le record est sur SON tour, un seul par exercice', () => {
    const toutes = lire([
      seance(1, '2026-12-01', [
        ex('squat', [
          [12, 8],
          [12, 8],
          [12, 8],
        ]),
        ex('pompes', [[8, null]]),
      ]),
      seance(2, '2026-12-03', [
        // Tours 1 et 2 battent l'ancien ; le tour 2 couvre le tour 1 : lui seul est annoncé.
        ex('squat', [
          [12, 10],
          [13, 10],
          [12, 10],
        ]),
        // Au poids du corps : plus de répétitions au 2e tour.
        ex('pompes', [
          [8, null],
          [10, null],
        ]),
      ]),
    ]);
    const records = recordsParTour(toutes, 2);
    expect([...records.keys()].sort()).toEqual([cleTour('pompes', 1), cleTour('squat', 1)]);
    expect(records.get(cleTour('squat', 1))).toMatch(/10 kg × 13/);
    expect(records.get(cleTour('pompes', 1))).toMatch(/10/);
    // La première séance, elle, n'en a toujours aucun.
    expect(recordsParTour(toutes, 1).size).toBe(0);
    expect(recordsParTour(toutes, undefined).size).toBe(0);
  });

  it('pareil qu’avant, ou moins bien : aucune ligne', () => {
    const toutes = lire([
      seance(1, '2026-12-01', [ex('squat', [[12, 8]])]),
      seance(2, '2026-12-03', [
        ex('squat', [
          [12, 8],
          [11, 8],
          [12, 6],
        ]),
      ]),
    ]);
    expect(recordsParTour(toutes, 2).size).toBe(0);
  });

  it('un gainage n’a jamais de record ; maison et salle sont deux exercices', () => {
    const toutes = lire([
      seance(1, '2026-12-01', [ex('planche', [[30, null]]), ex('squat', [[12, 8]])]),
      seance(2, '2026-12-03', [ex('planche', [[60, null]]), ex('squat-salle', [[12, 40]])]),
    ]);
    // 60 s de planche contre 30 : rien. Le squat en salle est un PREMIER passage.
    expect(recordsParTour(toutes, 2).size).toBe(0);
  });

  it('une séance d’un AUTRE cycle compte : c’est tout l’historique du téléphone', () => {
    const ancienCycle = seance(40, '2026-09-01', [ex('squat', [[12, 8]])]);
    const aujourdhui = seance(2, '2026-12-03', [ex('squat', [[12, 9]])]);
    expect(recordsParTour(lire([aujourdhui]), 2).size).toBe(0);
    expect(recordsParTour(lire([ancienCycle, aujourdhui]), 2).has(cleTour('squat', 0))).toBe(true);
  });

  it('deux séances du même jour : l’heure de début les range', () => {
    const matin = Date.parse('2026-12-03T08:00:00');
    const soir = Date.parse('2026-12-03T19:00:00');
    const sansHeure = lire([
      seance(1, '2026-12-03', [ex('squat', [[12, 8]])]),
      seance(2, '2026-12-03', [ex('squat', [[12, 9]])]),
    ]);
    // Sans heure, aucune n'est « avant » l'autre : pas de record (jamais un faux).
    expect(recordsParTour(sansHeure, 2).size).toBe(0);
    const avecHeure = lire([
      seance(1, '2026-12-03', [ex('squat', [[12, 8]])], matin),
      seance(2, '2026-12-03', [ex('squat', [[12, 9]])], soir),
    ]);
    expect(recordsParTour(avecHeure, 2).has(cleTour('squat', 0))).toBe(true);
    expect(recordsParTour(avecHeure, 1).size).toBe(0);
  });
});

describe('LADIES — le bilan de fin de séance', () => {
  const toutes = lire([
    seance(1, '2026-12-01', [
      ex('squat', [
        [12, 8],
        [12, 8],
      ]),
      ex('pompes', [[10, null]]),
    ]),
    seance(2, '2026-12-03', [
      ex('squat', [
        [12, 10],
        [12, 10],
      ]),
      ex('pompes', [
        [9, null],
        [9, null],
      ]),
      ex('planche', [
        [30, null],
        [30, null],
      ]),
    ]),
  ]);
  const debut = Date.parse('2026-12-03T18:00:00');
  const bilan = bilanSeanceFemmes(toutes, {
    id: 2,
    debut,
    fin: debut + 27 * 60_000,
    toursValides: 6,
    toursPrevus: 9,
  });

  it('durée, tours validés (gainage compris) sur tours prévus', () => {
    expect(bilan.dureeMin).toBe(27);
    expect([bilan.seriesValidees, bilan.seriesPrevues]).toEqual([6, 9]);
  });

  it('tonnage des tours chargés seulement ; le poids du corps n’y entre pas', () => {
    expect(bilan.tonnageKg).toBe(2 * 12 * 10);
  });

  it('un record, et l’écart avec la séance précédente — le recul est dit, sans jugement', () => {
    expect(bilan.records.map((r) => r.exerciseId)).toEqual(['squat']);
    expect(bilan.comparaisons).toEqual([
      { exerciseId: 'squat', type: 'charge', ecart: '+2 kg', sens: 'mieux', autreCycle: false },
      { exerciseId: 'pompes', type: 'charge', ecart: '−1 rep', sens: 'moins', autreCycle: false },
    ]);
  });

  it('sans heure de début : pas de durée inventée', () => {
    const b = bilanSeanceFemmes(toutes, { id: 2, fin: debut, toursValides: 6, toursPrevus: 9 });
    expect(b.dureeMin).toBeNull();
  });
});

describe('LADIES — le branchement à l’écran', () => {
  const lireSrc = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const seanceSrc = lireSrc('../../screens/femmes/SeanceFemmes.tsx');
  const ecrans = lireSrc('../../screens/femmes/EcransFemmes.tsx');

  it('la ligne « Record » est sous le tour VALIDÉ, avec les séances des autres cycles', () => {
    expect(seanceSrc).toContain('record={records.get(cleTour(sl.exercise.id, i))}');
    expect(seanceSrc).toMatch(
      /seriesFemmes\(\[\.\.\.\(donnees\.anciennes \?\? \[\]\), \.\.\.donnees\.seances\]\)/,
    );
    const valide = seanceSrc.slice(
      seanceSrc.indexOf('if (fait !== null && !edition) {'),
      seanceSrc.indexOf('async function valider() {\n    if (envoi) return;'),
    );
    expect(valide).toContain('<p className={styles.recordSerie} data-record>');
    expect(seanceSrc.match(/data-record/g)).toHaveLength(1);
  });

  it('le bilan s’affiche entre « Séance terminée » et Aujourd’hui ; raté, on y va comme avant', () => {
    expect(ecrans).toContain('<BilanDeSeance');
    expect(ecrans).toContain('onContinuer={bilan.suite}');
    const terminer = ecrans.slice(
      ecrans.indexOf('async function terminer('),
      ecrans.indexOf('async function nonFaite('),
    );
    expect(terminer).toMatch(/catch \{\s*suite\(\);/);
    // La navigation n'a lieu QUE dans `suite` : le bilan ne s'efface pas tout seul.
    expect(terminer.match(/onNaviguer\('aujourdhui'\)/g)).toHaveLength(1);
    expect(terminer.indexOf("onNaviguer('aujourdhui')")).toBeLessThan(terminer.indexOf('try {'));
    // Le compteur de l'écran, pas un autre chiffre.
    expect(seanceSrc).toContain('toursValides: seriesFaites');
    expect(seanceSrc).toContain('toursPrevus: tours * seance.slots.length');
  });

  it('lecture seule : ni le moteur ni la lecture des autres cycles n’écrivent', () => {
    const moteur = lireSrc('./progres.ts');
    expect(moteur).not.toMatch(/\bdb\b|from '\.\.\/\.\.\/db\/(?!db')/);
    const repo = lireSrc('../../db/femmesRepo.ts');
    const autres = repo.slice(
      repo.indexOf('export async function seancesFemmesDesAutresCycles'),
      repo.indexOf('export async function seancesFemmes('),
    );
    expect(autres).not.toMatch(/\.(add|put|update|delete|modify|clear)\(/);
  });
});
