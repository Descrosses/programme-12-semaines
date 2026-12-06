/**
 * Lecture des mesures d'usage dans la vraie base (`regles-mesures-usage.md`) :
 * tout le téléphone compte, la famille du cycle actif est dite, JAMAIS le nom
 * d'un programme importé, et rien n'est écrit.
 */
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { texteMesures } from '../engine/mesuresUsage';
import { db, TABLES_PAR_CYCLE } from './db';
import { lireMesuresUsage } from './mesuresUsage';
import { importerProgramme } from './programmesImportes';
import { demarrerCycle, saveSettings } from './repo';

const MAINTENANT = new Date(2026, 11, 10, 18, 0).getTime();

describe('les mesures lues en base', () => {
  beforeEach(async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances', 'programmesImportes']) {
      await db.table(t).clear();
    }
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('sans cycle : aucune famille, tout « pas encore de donnée »', async () => {
    const m = await lireMesuresUsage(MAINTENANT);
    expect(m.famille).toBeNull();
    expect(m.programmes.demarres).toBe(0);
  });

  it('POWER : la famille, les séances de TOUS les cycles', async () => {
    const c = await demarrerCycle({
      programmeId: 'power12',
      programmeVersion: '1',
      startDate: '2026-11-02',
    });
    await saveSettings({ startDate: '2026-11-02' });
    await db.sessions.add({
      cycleId: c.id!,
      week: 1,
      day: 0,
      date: '2026-12-07',
      status: 'done',
      warmupChecked: [],
      notes: '',
    } as never);
    await db.sessions.add({
      cycleId: 999,
      week: 1,
      day: 2,
      date: '2026-12-09',
      status: 'done',
      warmupChecked: [],
      notes: '',
    } as never);
    const m = await lireMesuresUsage(MAINTENANT);
    expect(m.famille).toBe('POWER');
    expect(m.seances.terminees).toBe(2);
  });

  it('programme importé : « ME, MYSELF & I », jamais son nom', async () => {
    const contenu = readFileSync('src/engine/perso/__fixtures__/training1.json', 'utf8');
    const r = (await importerProgramme(contenu, { dureeSemaines: 8 })) as {
      cle?: string;
      row?: { cle: string; nom: string };
    };
    const cle = r.cle ?? r.row!.cle;
    await demarrerCycle({ programmeId: cle, programmeVersion: '1', startDate: '2026-11-02' });
    const m = await lireMesuresUsage(MAINTENANT);
    expect(m.famille).toBe('ME, MYSELF & I');
    const nom = (await db.programmesImportes.toArray())[0]!.nom;
    expect(texteMesures(m)).not.toContain(nom);
  });

  it('lecture seule : la base est identique avant et après', async () => {
    await demarrerCycle({ programmeId: 'femmes8', programmeVersion: '1', startDate: '' });
    const avant = JSON.stringify(
      await Promise.all([db.cycles.toArray(), db.sessions.toArray(), db.settings.toArray()]),
    );
    await lireMesuresUsage(MAINTENANT);
    const apres = JSON.stringify(
      await Promise.all([db.cycles.toArray(), db.sessions.toArray(), db.settings.toArray()]),
    );
    expect(apres).toBe(avant);
  });
});
