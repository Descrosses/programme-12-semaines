/**
 * Ce que FEMMES écrit en base — et ce qu'il ne doit jamais perdre.
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import 'fake-indexeddb/auto';
import { db } from './db';
import {
  enregistrerExerciceFemmes,
  enregistrerProfilFemmes,
  majSeanceFemmes,
  marquerSeanceFemmesNonFaite,
  modifierExerciceFemmes,
  rouvrirSeanceFemmes,
  seancesFemmes,
  terminerSeanceFemmes,
} from './femmesRepo';
import { demarrerCycle, supprimerCycleNonCommence } from './repo';
import { exportAll, importAll, parseExport } from './export';
import { ORDRE } from '../engine/femmes/avancement';
import { appliquerTour } from '../engine/femmes/tours';
import type { ExerciseRecord } from '../engine/femmes/types';

const record = (exerciseId: string, actual: number): ExerciseRecord => ({
  exerciseId,
  week: 1,
  day: 0,
  date: '2026-11-13',
  version: 'maison',
  planned: 10,
  actual,
  kg: null,
  ressenti: 'ok',
  remarque: null,
});

async function cycleFemmes(): Promise<number> {
  const c = await demarrerCycle({ programmeId: 'femmes8', programmeVersion: '0.1', startDate: '' });
  return c.id!;
}

describe('séances FEMMES en base', () => {
  beforeEach(async () => {
    await db.open();
    await Promise.all([db.femmesSeances.clear(), db.cycles.clear(), db.settings.clear()]);
  });
  afterAll(() => db.close());

  it('le profil de départ se pose sur la ligne du cycle', async () => {
    const id = await cycleFemmes();
    await enregistrerProfilFemmes(id, {
      niveau: 'debutante',
      safety: { plancherPelvienOk: false, sansDouleurLimitante: true },
    });
    expect((await db.cycles.get(id))?.femmes).toEqual({
      niveau: 'debutante',
      safety: { plancherPelvienOk: false, sansDouleurLimitante: true },
    });
  });

  it('revalider un exercice le remplace, sans doublon', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await enregistrerExerciceFemmes({ ...base, record: record('a', 8) });
    await enregistrerExerciceFemmes({ ...base, record: record('b', 10) });
    await enregistrerExerciceFemmes({ ...base, record: record('a', 12) });
    const [ligne] = await seancesFemmes(id);
    expect(await db.femmesSeances.count()).toBe(1);
    expect(ligne!.exercices.map((r) => [r.exerciseId, r.actual])).toEqual([
      ['b', 10],
      ['a', 12],
    ]);
    expect(ligne!.terminee).toBe(false);
  });

  it('deux validations simultanées ne font qu’une séance', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await Promise.all([
      enregistrerExerciceFemmes({ ...base, record: record('a', 8) }),
      enregistrerExerciceFemmes({ ...base, record: record('b', 9) }),
      enregistrerExerciceFemmes({ ...base, record: record('c', 7) }),
    ]);
    const lignes = await seancesFemmes(id);
    expect(lignes).toHaveLength(1);
    expect(lignes[0]!.exercices).toHaveLength(3);
  });

  it('terminer une séance garde ses exercices', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'salle' as const };
    await enregistrerExerciceFemmes({ ...base, record: record('a', 8) });
    expect(await terminerSeanceFemmes(base)).toBe(false);
    const [ligne] = await seancesFemmes(id);
    expect(ligne!.terminee).toBe(true);
    expect(ligne!.exercices).toHaveLength(1);
  });

  it('la dernière des trente séances clôt le cycle — une seule fois', async () => {
    const id = await cycleFemmes();
    let fins = 0;
    for (const c of ORDRE) {
      if (
        await terminerSeanceFemmes({
          cycleId: id,
          semaine: c.semaine,
          jour: c.jour,
          version: 'maison',
        })
      ) {
        fins++;
      }
    }
    expect(fins).toBe(1);
    expect((await db.cycles.get(id))?.statut).toBe('termine');
    // Refaire la dernière ne la « reclôt » pas.
    const der = ORDRE[ORDRE.length - 1]!;
    expect(
      await terminerSeanceFemmes({
        cycleId: id,
        semaine: der.semaine,
        jour: der.jour,
        version: 'maison',
      }),
    ).toBe(false);
  });

  it('« non faite » se pose, garde la saisie, et se défait', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await enregistrerExerciceFemmes({ ...base, record: record('a', 5) });
    await marquerSeanceFemmesNonFaite({ ...base, nonFaite: true });
    let [ligne] = await seancesFemmes(id);
    expect(ligne!.sautee).toBe(true);
    expect(ligne!.exercices).toHaveLength(1);
    await marquerSeanceFemmesNonFaite({ ...base, nonFaite: false });
    [ligne] = await seancesFemmes(id);
    expect(ligne!.sautee).toBe(false);
  });

  it('faire une séance marquée « non faite » efface la marque', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await marquerSeanceFemmesNonFaite({ ...base, nonFaite: true });
    await terminerSeanceFemmes(base);
    const [ligne] = await seancesFemmes(id);
    expect(ligne).toMatchObject({ terminee: true, sautee: false });
  });

  it('passer la dernière séance restante clôt aussi le cycle', async () => {
    const id = await cycleFemmes();
    for (const c of ORDRE.slice(0, -1)) {
      await terminerSeanceFemmes({
        cycleId: id,
        semaine: c.semaine,
        jour: c.jour,
        version: 'maison',
      });
    }
    const der = ORDRE[ORDRE.length - 1]!;
    expect(
      await marquerSeanceFemmesNonFaite({
        cycleId: id,
        semaine: der.semaine,
        jour: der.jour,
        version: 'maison',
        nonFaite: true,
      }),
    ).toBe(true);
    expect((await db.cycles.get(id))?.statut).toBe('termine');
  });

  /* ── §8.4 de `regles-fin-de-cycle.md` : 24 séances « faites » sur 30 ── */

  /** Les `faites` premières séances terminées, toutes les autres « non faites ». */
  async function parcourir(id: number, faites: number): Promise<boolean[]> {
    const fins: boolean[] = [];
    for (const [i, c] of ORDRE.entries()) {
      const base = { cycleId: id, semaine: c.semaine, jour: c.jour, version: 'maison' as const };
      fins.push(
        i < faites
          ? await terminerSeanceFemmes(base)
          : await marquerSeanceFemmesNonFaite({ ...base, nonFaite: true }),
      );
    }
    return fins;
  }

  it('trente séances « non faites » ne terminent plus le cycle', async () => {
    const id = await cycleFemmes();
    expect((await parcourir(id, 0)).some(Boolean)).toBe(false);
    expect((await db.cycles.get(id))?.statut).toBe('en-cours');
  });

  it('23 faites, 7 « non faites » : le cycle reste en cours', async () => {
    const id = await cycleFemmes();
    expect((await parcourir(id, 23)).some(Boolean)).toBe(false);
    expect((await db.cycles.get(id))?.statut).toBe('en-cours');
    expect((await db.cycles.get(id))?.endedAt).toBe('');
  });

  it('24 faites, 6 « non faites » : il se clôt à la dernière séance passée, une seule fois', async () => {
    const id = await cycleFemmes();
    const fins = await parcourir(id, 24);
    expect(fins.filter(Boolean)).toHaveLength(1);
    expect(fins[fins.length - 1]).toBe(true);
    expect((await db.cycles.get(id))?.statut).toBe('termine');
  });

  it('à 23 séances, rouvrir une « non faite » et la faire clôt le cycle', async () => {
    const id = await cycleFemmes();
    await parcourir(id, 23);
    const c = ORDRE[25]!;
    const base = { cycleId: id, semaine: c.semaine, jour: c.jour, version: 'maison' as const };
    // « Marquée non faite — annuler » : elle attend de nouveau, rien ne se clôt.
    expect(await marquerSeanceFemmesNonFaite({ ...base, nonFaite: false })).toBe(false);
    expect(await terminerSeanceFemmes(base)).toBe(true);
    expect((await db.cycles.get(id))?.statut).toBe('termine');
  });

  it('un cycle ARRÊTÉ ne redevient jamais « terminé » en finissant ses séances', async () => {
    const id = await cycleFemmes();
    await parcourir(id, 23);
    await db.cycles.update(id, { statut: 'arrete', endedAt: '2026-12-01' });
    const c = ORDRE[25]!;
    expect(
      await terminerSeanceFemmes({
        cycleId: id,
        semaine: c.semaine,
        jour: c.jour,
        version: 'maison',
      }),
    ).toBe(false);
    expect(await db.cycles.get(id)).toMatchObject({ statut: 'arrete', endedAt: '2026-12-01' });
  });

  it('deux tours validés coup sur coup : aucun n’efface l’autre', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    const ctx = {
      exerciseId: 'a',
      week: 1,
      day: 0 as const,
      date: '2026-11-14',
      version: 'maison' as const,
      planned: 12,
    };
    await Promise.all([
      modifierExerciceFemmes({
        ...base,
        exerciseId: 'a',
        modifier: (anc) => appliquerTour(anc, ctx, 0, { reps: 12, kg: null }),
      }),
      modifierExerciceFemmes({
        ...base,
        exerciseId: 'a',
        modifier: (anc) => appliquerTour(anc, ctx, 1, { reps: 11, kg: null }),
      }),
    ]);
    const [ligne] = await seancesFemmes(id);
    expect(ligne!.exercices).toHaveLength(1);
    expect(ligne!.exercices[0]!.tours).toEqual([
      { reps: 12, kg: null },
      { reps: 11, kg: null },
    ]);
  });

  it('l’échauffement coché et le démarrage s’enregistrent sur la séance', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await majSeanceFemmes({ ...base, patch: { echauffement: ['e1', 'e2'] } });
    await majSeanceFemmes({ ...base, patch: { debut: 123 } });
    const [ligne] = await seancesFemmes(id);
    expect(ligne).toMatchObject({ echauffement: ['e1', 'e2'], debut: 123, terminee: false });
  });

  it('« Séance terminée — annuler » la rouvre et garde sa saisie', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await enregistrerExerciceFemmes({ ...base, record: record('a', 9) });
    await terminerSeanceFemmes(base);
    await rouvrirSeanceFemmes(base);
    const [ligne] = await seancesFemmes(id);
    expect(ligne!.terminee).toBe(false);
    expect(ligne!.exercices).toHaveLength(1);
  });

  it('un cycle FEMMES avec une séance n’est pas « vierge » : il ne se supprime pas', async () => {
    // Un second cycle actif, pour que la suppression ne soit pas refusée
    // pour une autre raison (dernier cycle en cours).
    const id = await cycleFemmes();
    await demarrerCycle({ programmeId: 'power12', programmeVersion: '1.2', startDate: '' });
    await terminerSeanceFemmes({ cycleId: id, semaine: 1, jour: 0, version: 'maison' });
    expect(await supprimerCycleNonCommence(id)).toBe(false);
    expect(await db.cycles.get(id)).toBeDefined();
  });

  it('l’export emporte les séances, l’import les rend telles quelles', async () => {
    const id = await cycleFemmes();
    const base = { cycleId: id, semaine: 1, jour: 0 as const, version: 'maison' as const };
    await enregistrerExerciceFemmes({ ...base, record: record('a', 9) });
    await terminerSeanceFemmes(base);
    const fichier = JSON.parse(JSON.stringify(await exportAll()));
    await db.femmesSeances.clear();
    const rapport = await importAll(parseExport(JSON.stringify(fichier)));
    expect(rapport.femmesSeances).toBe(1);
    const [ligne] = await seancesFemmes(id);
    expect(ligne!.terminee).toBe(true);
    expect(ligne!.exercices[0]!.actual).toBe(9);
  });
});
