/**
 * Remplacements de fin de cycle, lot 2 : le choix se range dans les réglages
 * (`remplacementsPower`, non indexé, sans migration) et arrive au moteur.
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

describe('le choix de remplaçant en base', () => {
  beforeEach(async () => {
    await deleteDB(NOM);
  });

  it('retenu, relu par le moteur, puis retiré', async () => {
    await monterBaseJetable();
    const { choisirRemplacement, getSettingsRow, toEngineSettings } = await import('./repo');

    expect(toEngineSettings(await getSettingsRow()).remplacements).toBeUndefined();

    await choisirRemplacement('nordic-curl', LEG_CURL);
    expect((await getSettingsRow()).remplacementsPower).toEqual({ 'nordic-curl': LEG_CURL });
    expect(toEngineSettings(await getSettingsRow()).remplacements).toEqual({
      'nordic-curl': LEG_CURL,
    });

    await choisirRemplacement('nordic-curl', null);
    expect(toEngineSettings(await getSettingsRow()).remplacements).toEqual({});
  });

  it('un remplaçant hors liste est refusé, rien n’est écrit', async () => {
    await monterBaseJetable();
    const { choisirRemplacement, getSettingsRow } = await import('./repo');
    await expect(choisirRemplacement('back-squat', LEG_CURL)).rejects.toThrow();
    await expect(choisirRemplacement('nordic-curl', 'libre:hack-squat')).rejects.toThrow();
    expect((await getSettingsRow()).remplacementsPower).toBeUndefined();
  });

  it('un choix devenu invalide en base n’arrive jamais au moteur', async () => {
    await monterBaseJetable();
    const { saveSettings, getSettingsRow, toEngineSettings } = await import('./repo');
    await saveSettings({
      remplacementsPower: { 'nordic-curl': LEG_CURL, 'face-pull': 'libre:retire-du-md' },
    });
    expect(toEngineSettings(await getSettingsRow()).remplacements).toEqual({
      'nordic-curl': LEG_CURL,
    });
  });
});
