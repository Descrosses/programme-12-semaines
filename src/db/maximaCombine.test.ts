/**
 * Paliers des tests 1RM en % (§12) et maxima du combine initial.
 *
 * Au combine initial, les paliers se calculent sur le maximum ESTIMÉ ; à la
 * fin du combine, les 1RM mesurés remplacent l'estimation dans les réglages
 * (le §9 se calcule sur le mesuré). Le combine final ne touche jamais aux
 * maxima : c'est une mesure de fin de cycle, pas une base de calcul.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import 'fake-indexeddb/auto';
import { deleteDB } from './testSchemas';
import { ProgrammeDB } from './db';
import { getSession } from '../engine/getSession';
import { maximaApresCombine } from '../engine/maxima';
import { EMPTY_CONTEXT } from '../engine/types';

const NOM = 'maxima-combine-test';

async function monterBaseJetable(): Promise<ProgrammeDB> {
  await deleteDB(NOM);
  const jetable = new ProgrammeDB(NOM);
  await jetable.open();
  const mod = await import('./db');
  Object.defineProperty(mod, 'db', { value: jetable, configurable: true, writable: true });
  return jetable;
}

const squatS0 = (oneRM: Record<string, number>) =>
  getSession(0, 0, {
    ...EMPTY_CONTEXT,
    settings: { ...EMPTY_CONTEXT.settings, oneRM },
  })!.exercises.find((e) => e.id === 'test-squat-1rm')!;

describe('combine initial : paliers sur le max ESTIMÉ', () => {
  it('avec une estimation, des kilos ; sans, des % et la phrase de l’estimation', () => {
    expect(squatS0({ 'back-squat': 100 }).ramp?.map((r) => r.kg)).toEqual([
      42.5, 57.5, 70, 82.5, 92.5, 102.5, 107.5, 110,
    ]);
    const sans = squatS0({});
    expect(sans.ramp).toBeUndefined();
    expect(sans.paliersSansMax?.[0]).toEqual({ pct: 43, reps: 5 });
    expect(sans.basePaliers).toBe('estime');
  });

  it('pour un débutant à 40 kg : rien sous la barre, rien au-dessus du max à l’échauffement', () => {
    const r = squatS0({ 'back-squat': 40 }).ramp!;
    for (const x of r) expect(x.kg).toBeGreaterThanOrEqual(20);
    for (const x of r.filter((y) => !y.attempt)) expect(x.kg).toBeLessThan(40);
    expect(r.filter((x) => x.attempt)[0]!.kg).toBe(42.5);
  });
});

describe('maximaApresCombine', () => {
  it('le mesuré remplace l’estimation ; un test non fait laisse la valeur en place', () => {
    expect(
      maximaApresCombine(
        { 'back-squat': 140, deadlift: 130, 'bench-press': 90 },
        { 'test-squat-1rm': 110, 'test-deadlift-1rm': 140, 'test-bench-1rm': null },
      ),
    ).toEqual({ 'back-squat': 110, deadlift: 140, 'bench-press': 90 });
  });

  it('jamais de zéro, jamais une mesure qui n’est pas un 1RM', () => {
    expect(
      maximaApresCombine(
        {},
        { 'test-squat-1rm': 0, 'test-broad-jump': 250, 'test-push-press-1rm': 60 },
      ),
    ).toEqual({ 'push-press': 60 });
  });
});

describe('en base', () => {
  beforeEach(async () => {
    await deleteDB(NOM);
  });

  it('fin du combine initial : ses 1RM deviennent les maxima ; le final n’y touche pas', async () => {
    await monterBaseJetable();
    const repo = await import('./repo');
    await repo.demarrerCycle({
      programmeId: 'power12',
      programmeVersion: '1',
      startDate: '2026-11-30',
    });
    await repo.saveSettings({ oneRM: { 'back-squat': 140, 'bench-press': 90 } });

    await repo.saveCombine('initial', { metrics: { 'test-squat-1rm': 110 } });
    await repo.maximaDuCombineInitial();
    expect((await repo.getSettingsRow()).oneRM).toEqual({ 'back-squat': 110, 'bench-press': 90 });

    await repo.saveCombine('final', { metrics: { 'test-squat-1rm': 120 } });
    await repo.maximaDuCombineInitial();
    expect((await repo.getSettingsRow()).oneRM['back-squat']).toBe(110);
  });

  it('sans combine initial saisi, rien ne bouge', async () => {
    await monterBaseJetable();
    const repo = await import('./repo');
    await repo.demarrerCycle({
      programmeId: 'power12',
      programmeVersion: '1',
      startDate: '2026-11-30',
    });
    await repo.saveSettings({ oneRM: { 'back-squat': 140 } });
    await repo.maximaDuCombineInitial();
    expect((await repo.getSettingsRow()).oneRM).toEqual({ 'back-squat': 140 });
  });
});
