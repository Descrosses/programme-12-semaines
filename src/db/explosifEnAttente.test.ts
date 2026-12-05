/**
 * Contraste S9-11 : le saut qui suit une série lourde est ÉCRIT sur la série
 * (`SetRow.explosifFait`). Quitter la séance entre la série lourde et le saut
 * retrouvait un écran sans le bouton du saut : l'attente ne vivait que dans
 * l'écran.
 *
 * Ce que la base doit garantir :
 * - une série lourde nouvelle part avec `explosifFait: false` ;
 * - « Box Jump × 2 fait » la passe à `true`, et seulement elle ;
 * - corriger la série (même rang, sans le champ) garde l'état du saut ;
 * - une série d'avant ce champ n'attend rien et n'est jamais touchée ;
 * - le champ part dans l'export et revient à la restauration.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { moduleParId } from '../programmes/registre';
import { explosifsEnAttente } from '../engine/seanceAllegee';
import { EMPTY_CONTEXT } from '../engine/types';
import { db, TABLES_PAR_CYCLE, type SetRow } from './db';
import { exportAll, importAll } from './export';
import { marquerExplosifFait, saveSet, saveSettings, type SetInput } from './repo';

const lundiS9 = moduleParId('power12')!.getSession(9, 0, EMPTY_CONTEXT)!.exercises;
const squat = lundiS9.find((e) => e.contrast !== undefined)!;

let seanceId = 0;
async function preparer() {
  const cycleId = await db.cycles.add({
    programmeId: 'power12',
    programmeVersion: '1',
    startDate: '2026-11-02',
    statut: 'en-cours',
    endedAt: '',
    createdAt: '2026-11-01',
  } as never);
  await saveSettings({ cycleActifId: cycleId, startDate: '2026-11-02' } as never);
  seanceId = (await db.sessions.add({
    cycleId,
    week: 9,
    day: 0,
    date: '2027-01-04',
    status: 'planned',
    warmupChecked: [],
    notes: '',
  } as never)) as number;
}

const lourde = (setIndex: number, extra: Partial<SetInput> = {}): SetInput => ({
  sessionId: seanceId,
  exerciseId: squat.id,
  week: 9,
  day: 0,
  date: '2027-01-04',
  setIndex,
  plannedKg: 117.5,
  plannedReps: 2,
  targetRPE: null,
  actualKg: 117.5,
  actualReps: 2,
  actualRpe: null,
  failed: false,
  ...extra,
});

const lignes = async () =>
  (await db.sets.where('sessionId').equals(seanceId).sortBy('setIndex')) as SetRow[];
const attente = async () =>
  explosifsEnAttente(lundiS9, { [squat.id]: await lignes() }).has(squat.id);

describe('le saut du contraste, écrit sur la série lourde', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
    await preparer();
  });
  afterAll(() => db.close());

  it('le lundi S9 a bien un lourd en contraste', () => {
    expect(squat.contrast?.explosive).toBeDefined();
  });

  it('série lourde notée : le saut attend, et l’attente se RELIT dans la base', async () => {
    await saveSet(lourde(0, { explosifFait: false }));
    expect((await lignes())[0]!.explosifFait).toBe(false);
    // Ce que l'écran relit en revenant sur la séance : rien d'autre.
    expect(await attente()).toBe(true);
  });

  it('« saut fait » : la série passe à true, l’attente tombe', async () => {
    await saveSet(lourde(0, { explosifFait: false }));
    expect(await marquerExplosifFait(seanceId, squat.id, 0)).toBe(true);
    expect((await lignes())[0]!.explosifFait).toBe(true);
    expect(await attente()).toBe(false);
  });

  it('seule la DERNIÈRE série lourde fait attendre la carte', async () => {
    await saveSet(lourde(0, { explosifFait: false })); // saut oublié
    await saveSet(lourde(1, { explosifFait: false }));
    await marquerExplosifFait(seanceId, squat.id, 1);
    expect(await attente()).toBe(false);
    // Le saut oublié reste noté en attente sur SA série : rien n'est inventé.
    expect((await lignes()).map((l) => l.explosifFait)).toEqual([false, true]);
  });

  it('corriger une série (même rang, sans le champ) garde l’état du saut', async () => {
    await saveSet(lourde(0, { explosifFait: false }));
    await marquerExplosifFait(seanceId, squat.id, 0);
    await saveSet(lourde(0, { actualKg: 115 }));
    const [l] = await lignes();
    expect(l!.actualKg).toBe(115);
    expect(l!.explosifFait).toBe(true);
    expect(await lignes()).toHaveLength(1);
  });

  it('une série d’avant ce champ n’attend rien, et n’est jamais touchée', async () => {
    await saveSet(lourde(0));
    expect((await lignes())[0]!.explosifFait).toBeUndefined();
    expect(await attente()).toBe(false);
    expect(await marquerExplosifFait(seanceId, squat.id, 0)).toBe(false);
    expect((await lignes())[0]!.explosifFait).toBeUndefined();
    // Une série qui n'existe pas : rien.
    expect(await marquerExplosifFait(seanceId, squat.id, 3)).toBe(false);
  });

  it('le champ part dans l’export et revient à la restauration', async () => {
    await saveSet(lourde(0, { explosifFait: false }));
    const fichier = JSON.parse(JSON.stringify(await exportAll()));
    expect(fichier.sets[0].explosifFait).toBe(false);
    await db.sets.clear();
    await importAll(fichier);
    expect(await attente()).toBe(true);
  });
});
