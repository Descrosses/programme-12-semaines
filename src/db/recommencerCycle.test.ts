/**
 * « Recommencer à zéro » (Guillaume, 1er décembre, maquettes validées, « go
 * nouveau parcours »). Ce que la base doit garantir :
 * - GARDER : le début passe en « arrêté » avec TOUT ce qu'il porte, et
 *   n'ouvre AUCUNE étape suivante (un cycle « terminé » le ferait) ;
 * - EFFACER : le début disparaît avec toutes ses lignes, et rien d'un autre
 *   cycle n'est touché ;
 * - dans les deux cas, un cycle neuf du même programme devient le cycle
 *   actif, sans date ; 1RM et réglages ne bougent pas ;
 * - un cycle qui n'est pas EN COURS est refusé, sans rien changer.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { programmeParId } from '../data/catalogue';
import { accesProgramme } from '../engine/acces';
import { idRemplacant, remplacantsDe } from '../engine/remplacementsPower';
import { actionPour } from '../screens/CatalogueScreen';
import { db, TABLES_PAR_CYCLE, type CycleRow } from './db';
import { bilanDuCycle, getSettingsRow, recommencerCycle, saveSettings } from './repo';

const AUJ = new Date().toISOString().slice(0, 10);

async function cycle(programmeId = 'power12', statut: CycleRow['statut'] = 'en-cours') {
  return db.cycles.add({
    programmeId,
    programmeVersion: '1',
    startDate: '2026-11-23',
    statut,
    endedAt: '',
    createdAt: '2026-11-20',
  });
}

/** Deux séances faites, trois séries, une photo de suivi. */
async function remplir(cycleId: number) {
  for (const day of [0, 2] as const)
    await db.sessions.add({
      cycleId,
      week: 1,
      day,
      date: '2026-11-23',
      status: 'done',
      warmupChecked: [],
      notes: '',
    } as never);
  for (let i = 0; i < 3; i++)
    await db.sets.add({
      cycleId,
      sessionId: 1,
      exerciseId: 'back-squat',
      week: 1,
      day: 0,
      date: '2026-11-23',
      setIndex: i,
      actualKg: 80,
      actualReps: 5,
      failed: false,
      doneAt: Date.now(),
    } as never);
  await db.progressPhotos.add({ cycleId, week: 1, date: '2026-11-23' } as never);
}

const lignes = async (cycleId: number) => {
  let n = 0;
  for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances'])
    n += await db.table(t).where('cycleId').equals(cycleId).count();
  return n;
};

describe('recommencer un cycle à zéro', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('le bilan compte ce que « Effacer » emporterait', async () => {
    const id = await cycle();
    await remplir(id);
    expect(await bilanDuCycle(id)).toEqual({ seances: 2, series: 3, medias: 1 });
  });

  it('GARDER : le début passe en « arrêté » avec tout ce qu’il porte, un cycle neuf devient actif', async () => {
    const id = await cycle();
    await remplir(id);
    await saveSettings({
      cycleActifId: id,
      startDate: '2026-11-23',
      oneRM: { 'back-squat': 140 },
    } as never);
    const neuf = await recommencerCycle(id, 'garder', '1');

    const ancien = await db.cycles.get(id);
    expect(ancien).toMatchObject({ statut: 'arrete', endedAt: AUJ });
    expect(await lignes(id)).toBe(6); // 2 séances + 3 séries + 1 photo : rien n'est perdu
    expect(neuf).toMatchObject({ programmeId: 'power12', statut: 'en-cours', startDate: '' });
    const reglages = await getSettingsRow();
    expect(reglages.cycleActifId).toBe(neuf!.id);
    expect(reglages.startDate).toBe('');
    expect((reglages as unknown as { oneRM: unknown }).oneRM).toEqual({ 'back-squat': 140 });
    expect(await lignes(neuf!.id!)).toBe(0);
  });

  it('un début ARRÊTÉ n’ouvre aucune étape suivante ; un cycle TERMINÉ, si', async () => {
    const transition = programmeParId('power-transition1')!;
    const id = await cycle();
    await remplir(id);
    await recommencerCycle(id, 'garder');
    expect(accesProgramme(transition, await db.cycles.toArray()).ouvert).toBe(false);
    // Contre-épreuve : la même ligne en « terminé » ouvrirait la transition.
    await db.cycles.update(id, { statut: 'termine' });
    expect(accesProgramme(transition, await db.cycles.toArray()).ouvert).toBe(true);
  });

  it('EFFACER : le début disparaît avec toutes ses lignes, un autre cycle n’est pas touché', async () => {
    const autre = await cycle('mass4', 'termine');
    await remplir(autre);
    const id = await cycle();
    await remplir(id);
    const neuf = await recommencerCycle(id, 'effacer');

    expect(await db.cycles.get(id)).toBeUndefined();
    expect(await lignes(id)).toBe(0);
    expect(await lignes(autre)).toBe(6);
    expect(await db.cycles.get(autre)).toMatchObject({ statut: 'termine' });
    expect((await getSettingsRow()).cycleActifId).toBe(neuf!.id);
    expect(await db.cycles.where('programmeId').equals('power12').count()).toBe(1);
  });

  it('POWER : les remplacements de fin de cycle suivent le cycle neuf', async () => {
    const original = 'incline-db-press';
    const remplacant = idRemplacant(remplacantsDe(original)[0]!);
    await saveSettings({ remplacementsPower: { [original]: remplacant } } as never);
    const id = await cycle();
    await remplir(id);
    const neuf = await recommencerCycle(id, 'garder');
    expect(neuf!.remplacementsPower).toEqual({ [original]: remplacant });
    expect((await db.cycles.get(neuf!.id!))!.remplacementsPower).toEqual({
      [original]: remplacant,
    });
  });

  it('refusé hors d’un cycle EN COURS : rien ne bouge', async () => {
    for (const statut of ['termine', 'arrete', 'prevu'] as const) {
      const id = await cycle('power12', statut);
      await remplir(id);
      const avant = await db.cycles.count();
      expect(await recommencerCycle(id, 'effacer')).toBeNull();
      expect(await db.cycles.count()).toBe(avant);
      expect(await lignes(id)).toBe(6);
    }
    expect(await recommencerCycle(9999, 'garder')).toBeNull();
  });

  it('Catalogue : un programme dont le seul cycle est arrêté se RECOMMENCE, il ne se « reprend » pas', () => {
    const power = programmeParId('power12')!;
    const c = (statut: CycleRow['statut']) =>
      ({ programmeId: 'power12', statut }) as unknown as CycleRow;
    expect(actionPour(power, [c('arrete')])).toBe('recommencer');
    expect(actionPour(power, [c('arrete'), c('en-cours')])).toBe('reprendre');
    expect(actionPour(power, [c('termine')])).toBe('recommencer');
    expect(actionPour(power, [])).toBe('commencer');
  });
});
