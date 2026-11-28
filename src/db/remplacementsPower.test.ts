/**
 * Remplacements de fin de cycle, lots 2 et 3 : le choix se range dans les
 * réglages (`remplacementsPower`, non indexé, sans migration) — c'est le choix
 * POUR LE PROCHAIN CYCLE. Le moteur ne le lit que sur la ligne du cycle, qui
 * le copie à son démarrage (et tant qu'il n'a aucune trace). Un cycle commencé
 * n'est jamais touché : sinon ses séances déjà faites s'afficheraient avec le
 * remplaçant.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import 'fake-indexeddb/auto';
import { deleteDB } from './testSchemas';
import { ProgrammeDB } from './db';
import { idRemplacant, remplacantsDe } from '../engine/remplacementsPower';

const NOM = 'remplacements-power-test';

async function monterBaseJetable(): Promise<ProgrammeDB> {
  await deleteDB(NOM);
  const jetable = new ProgrammeDB(NOM);
  await jetable.open();
  const mod = await import('./db');
  Object.defineProperty(mod, 'db', { value: jetable, configurable: true, writable: true });
  return jetable;
}

const LEG_CURL = idRemplacant(remplacantsDe('nordic-curl')[0]!);
const GOOD_MORNING = idRemplacant(remplacantsDe('rdl')[1]!);

const demarrer = async (programmeId = 'power12') => {
  const { demarrerCycle } = await import('./repo');
  return demarrerCycle({ programmeId, programmeVersion: '1', startDate: '2026-11-30' });
};

describe('le choix de remplaçant en base', () => {
  beforeEach(async () => {
    await deleteDB(NOM);
  });

  it('retenu dans les réglages, figé sur le cycle POWER qui démarre, lu par le moteur', async () => {
    await monterBaseJetable();
    const { choisirRemplacement, cycleActif, getSettingsRow, toEngineSettings } =
      await import('./repo');

    await choisirRemplacement('nordic-curl', LEG_CURL);
    expect((await getSettingsRow()).remplacementsPower).toEqual({ 'nordic-curl': LEG_CURL });
    // Sans cycle, le moteur ne remplace rien.
    expect(toEngineSettings(await getSettingsRow()).remplacements).toBeUndefined();

    const cycle = await demarrer();
    expect(cycle.remplacementsPower).toEqual({ 'nordic-curl': LEG_CURL });
    expect(toEngineSettings(await getSettingsRow(), await cycleActif()).remplacements).toEqual({
      'nordic-curl': LEG_CURL,
    });
  });

  it('un cycle COMMENCÉ ne change plus : le choix vaut pour le suivant', async () => {
    const base = await monterBaseJetable();
    const { choisirRemplacement, ensureSession, cycleActif } = await import('./repo');
    const premier = await demarrer();
    await ensureSession(1, 0, '2026-11-30');

    await choisirRemplacement('nordic-curl', LEG_CURL);
    expect((await base.cycles.get(premier.id!))?.remplacementsPower).toBeUndefined();

    const second = await demarrer();
    expect((await cycleActif())?.id).toBe(second.id);
    expect(second.remplacementsPower).toEqual({ 'nordic-curl': LEG_CURL });
  });

  it('un cycle POWER démarré mais VIERGE reprend la réponse aussitôt, retrait compris', async () => {
    const base = await monterBaseJetable();
    const { choisirRemplacement, donnerAvis } = await import('./repo');
    const cycle = await demarrer();

    await choisirRemplacement('rdl', GOOD_MORNING);
    expect((await base.cycles.get(cycle.id!))?.remplacementsPower).toEqual({ rdl: GOOD_MORNING });
    await donnerAvis('rdl', 'neutre');
    expect((await base.cycles.get(cycle.id!))?.remplacementsPower).toBeUndefined();
  });

  it('jamais sur un cycle d’un autre programme', async () => {
    const base = await monterBaseJetable();
    const { choisirRemplacement } = await import('./repo');
    await choisirRemplacement('nordic-curl', LEG_CURL);
    const mass = await demarrer('mass4');
    expect(mass.remplacementsPower).toBeUndefined();
    await choisirRemplacement('rdl', GOOD_MORNING);
    expect((await base.cycles.get(mass.id!))?.remplacementsPower).toBeUndefined();
  });

  it('les trois réponses : « j’aime » et « neutre » retirent le remplaçant', async () => {
    await monterBaseJetable();
    const { choisirRemplacement, donnerAvis, getSettingsRow } = await import('./repo');

    await donnerAvis('nordic-curl', 'naimepas');
    expect((await getSettingsRow()).avisExercicesPower).toEqual({ 'nordic-curl': 'naimepas' });
    expect((await getSettingsRow()).remplacementsPower).toEqual({});

    await choisirRemplacement('nordic-curl', LEG_CURL);
    await donnerAvis('nordic-curl', 'aime');
    const row = await getSettingsRow();
    expect(row.avisExercicesPower).toEqual({ 'nordic-curl': 'aime' });
    expect(row.remplacementsPower).toEqual({});

    // Choisir un remplaçant vaut « je n'aime pas ».
    await choisirRemplacement('rdl', GOOD_MORNING);
    expect((await getSettingsRow()).avisExercicesPower?.['rdl']).toBe('naimepas');
  });

  it('un remplaçant hors liste, ou un exercice non remplaçable, est refusé', async () => {
    await monterBaseJetable();
    const { choisirRemplacement, donnerAvis, getSettingsRow } = await import('./repo');
    await expect(choisirRemplacement('back-squat', LEG_CURL)).rejects.toThrow();
    await expect(choisirRemplacement('nordic-curl', 'libre:hack-squat')).rejects.toThrow();
    await expect(donnerAvis('back-squat', 'naimepas')).rejects.toThrow();
    const row = await getSettingsRow();
    expect(row.remplacementsPower).toBeUndefined();
    expect(row.avisExercicesPower).toBeUndefined();
  });

  it('un choix devenu invalide sur le cycle n’arrive jamais au moteur', async () => {
    const base = await monterBaseJetable();
    const { cycleActif, getSettingsRow, toEngineSettings } = await import('./repo');
    const cycle = await demarrer();
    await base.cycles.update(cycle.id!, {
      remplacementsPower: { 'nordic-curl': LEG_CURL, 'face-pull': 'libre:retire-du-md' },
    });
    expect(toEngineSettings(await getSettingsRow(), await cycleActif()).remplacements).toEqual({
      'nordic-curl': LEG_CURL,
    });
  });
});
