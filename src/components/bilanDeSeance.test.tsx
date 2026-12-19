/**
 * Progrès, lot 1 — le branchement à l'écran (`regles-progres.md` §2.2 et §3) :
 * la ligne « Record » sous la série, et le bilan après « Séance terminée ».
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SetRow } from '../db/db';
import { estTest1RM, recordsParSerie, uniteParDefaut } from '../state/recordsSeance';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

let horloge = 0;
function serie(id: number, sessionId: number, exerciseId: string, kg: number, reps: number) {
  return {
    id,
    cycleId: 1,
    sessionId,
    exerciseId,
    week: 1,
    day: 0,
    date: '2026-12-07',
    setIndex: 0,
    plannedKg: null,
    plannedReps: null,
    targetRpeMin: null,
    targetRpeMax: null,
    targetRpeLabel: null,
    actualKg: kg,
    actualReps: reps,
    actualRpe: null,
    measureValue: null,
    failed: false,
    doneAt: ++horloge,
  } as SetRow;
}

describe('la ligne « Record » sous la série', () => {
  it('une phrase par série record, rangée par identifiant de série', () => {
    const toutes = [
      serie(1, 10, 'back-squat', 80, 5),
      serie(2, 11, 'back-squat', 90, 5),
      serie(3, 11, 'back-squat', 90, 5),
    ];
    const r = recordsParSerie(toutes, 11);
    expect([...r.keys()]).toEqual([2]); // la 3e n'égale que la 2e
    expect(r.get(2)).toBe('90 kg × 5 — jamais fait autant à 5 reps');
  });

  it('sans séance ouverte : aucune ligne', () => {
    expect(recordsParSerie([serie(1, 10, 'back-squat', 80, 5)], undefined).size).toBe(0);
  });

  it('un essai de 1RM du combine dit « 1RM »', () => {
    expect(estTest1RM('test-squat-1rm')).toBe(true);
    expect(estTest1RM('back-squat')).toBe(false);
    const r = recordsParSerie(
      [serie(1, 10, 'test-squat-1rm', 130, 1), serie(2, 11, 'test-squat-1rm', 140, 1)],
      11,
    );
    expect(r.get(2)).toBe('1RM 140 kg — +10 kg');
  });

  it('l’unité par défaut vient du mouvement (lignes anciennes)', () => {
    expect(uniteParDefaut('broad-jump')).toBe('cm');
    expect(uniteParDefaut('exercice-inconnu')).toBeNull();
  });

  it('la série validée lit le contexte, et la ligne prend toute la largeur', () => {
    const carte = lire('./ExerciseCard.tsx');
    expect(carte).toContain('useContext(RecordsSeanceContext)');
    expect(carte).toContain('data-record');
    expect(lire('../screens/Session.module.css')).toMatch(
      /\.recordSerie \{[^}]*grid-column: 1 \/ -1/,
    );
  });
});

describe('le bilan après « Séance terminée »', () => {
  const ecran = lire('../screens/SessionScreen.tsx');
  const bilan = lire('./BilanDeSeance.tsx');

  it('les records se jugent sur TOUT l’historique, pas sur le cycle', () => {
    expect(ecran).toContain('toutesLesSeries()');
    expect(lire('../db/repo.ts')).toMatch(
      /export async function toutesLesSeries\(\)[^}]*db\.sets\.toArray\(\)/,
    );
  });

  it('« dernière fois » : le même programme seulement, un autre cycle est dit', () => {
    // Guillaume, 16 décembre : le Roman side bench de MASS CONGESTION se
    // comparait à celui de POWER.
    expect(ecran).toContain('tousLesCycles()');
    expect(ecran).toMatch(/programmeDe\.get\(s\.cycleId\) === programmeIci/);
    expect(bilan).toMatch(
      /c\.autreCycle && <small data-autre-cycle> · au cycle précédent<\/small>/,
    );
  });

  it('« Continuer » mène à la Semaine ; un bilan raté ne retient personne', () => {
    // Sauf quand la séance vient de clore son cycle (`regles-fin-de-cycle.md`
    // §1) : « Continuer » ouvre alors l'écran « Cycle terminé ».
    expect(ecran).toContain(
      'cycleClos !== null && onCycleTermine ? () => onCycleTermine(cycleClos) : onBack',
    );
    expect(ecran).toContain(
      'const sortir = () => (clos !== null && onCycleTermine ? onCycleTermine(clos) : onBack());',
    );
    expect(ecran).toMatch(/catch \{\s*sortir\(\);/);
  });

  it('une ligne sans donnée ne s’affiche pas', () => {
    expect(bilan).toContain('bilan.dureeMin !== null');
    expect(bilan).toContain('bilan.tonnageKg > 0');
    expect(bilan).toContain('bilan.records.length > 0');
    expect(bilan).toContain('bilan.comparaisons.length > 0');
  });

  it('le recul est dit sans jugement : jamais en rouge', () => {
    const css = lire('./BilanDeSeance.module.css');
    expect(css).not.toMatch(/--rouge|--orange/);
    expect(css).toMatch(/data-sens='moins'\] \{\s*color: var\(--ink-2\)/);
  });

  it('pas de note, d’étoile ni de confettis', () => {
    const sansCommentaires = bilan.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sansCommentaires).not.toMatch(/★|⭐|🎉|confetti|animation/i);
    expect(lire('./BilanDeSeance.module.css')).not.toMatch(/animation|@keyframes/);
  });
});
