/**
 * MASS CONGESTION à 4 ou 5 séances, côté base (`regles-mass-cinq-seances.md`
 * §3). Ce que la base doit garantir :
 * - cycle sans séance entamée : le choix vaut dès la semaine 1 ;
 * - une séance entamée : il vaut à partir de la semaine SUIVANTE, et la
 *   semaine entamée garde sa forme (ses séances, ses dates) ;
 * - à la dernière semaine : rien n'est écrit ;
 * - hors d'un cycle MASS CONGESTION en cours : rien n'est écrit ;
 * - le choix part dans l'export et revient à la restauration ; un cycle
 *   recommencé repart à 4 séances ;
 * - les dates des séances déjà créées ne bougent pas.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { dateFor, schedule } from '../engine/calendar';
import { EMPTY_CONTEXT } from '../engine/types';
import { MASS4 } from '../programmes/mass4/module';
import { moduleDuCycle } from '../programmes/registre';
import { db, TABLES_PAR_CYCLE } from './db';
import { exportAll, importAll } from './export';
import { choisirFormuleMass4, etatFormuleMass4 } from './mass4Repo';
import { cycleActif, recommencerCycle, saveSettings } from './repo';

/** Lundi 7 décembre 2026 = semaine 1. */
const DEBUT = '2026-12-07';
const S1_MARDI = '2026-12-08';
const S2_MERCREDI = '2026-12-16';
const S4_LUNDI = '2026-12-28';

async function cycle(programmeId = 'mass4', startDate = DEBUT, statut = 'en-cours') {
  const id = await db.cycles.add({
    programmeId,
    programmeVersion: '1',
    startDate,
    statut,
    endedAt: '',
    createdAt: '2026-12-01',
  } as never);
  await saveSettings({ cycleActifId: id, startDate } as never);
  return id;
}

async function seance(cycleId: number, week: number, day: number, status = 'done') {
  return db.sessions.add({
    cycleId,
    week,
    day,
    date: dateFor(DEBUT, week as never, day as never, MASS4),
    status,
    warmupChecked: [],
    notes: '',
  } as never);
}

const formules = async () => (await cycleActif())?.mass4?.formules;

describe('MASS CONGESTION à 4 ou 5 séances, en base', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('rien d’entamé : le choix vaut dès la semaine 1, même la date passée', async () => {
    await cycle();
    const etat = await etatFormuleMass4(S2_MERCREDI);
    expect(etat).toMatchObject({ vierge: true, semaineDEffet: 1, accent: null });
    expect(await choisirFormuleMass4('epaules', S2_MERCREDI)).toBe(1);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'epaules' }]);
    const m = moduleDuCycle(await cycleActif());
    expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 2, 4, 5]);
    expect((await etatFormuleMass4(S2_MERCREDI))?.accent).toBe('epaules');
  });

  it('sans date de début (écran de démarrage) : semaine 1', async () => {
    await cycle('mass4', '');
    expect(await choisirFormuleMass4('pecs', '2026-12-04')).toBe(1);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'pecs' }]);
  });

  it('4 séances au démarrage : rien de plus qu’une liste vide, le module d’origine', async () => {
    await cycle('mass4', '');
    expect(await choisirFormuleMass4(null, '2026-12-04')).toBe(1);
    expect(await formules()).toEqual([]);
    expect(moduleDuCycle(await cycleActif())).toBe(MASS4);
  });

  it('une séance entamée : à partir de la semaine SUIVANTE, la semaine en cours garde sa forme', async () => {
    const id = await cycle();
    await seance(id, 1, 0);
    const avant = await db.sessions.where('cycleId').equals(id).toArray();
    expect(await etatFormuleMass4(S1_MARDI)).toMatchObject({ vierge: false, semaineDEffet: 2 });
    expect(await choisirFormuleMass4('dos', S1_MARDI)).toBe(2);
    expect(await formules()).toEqual([{ depuisSemaine: 2, accent: 'dos' }]);
    const m = moduleDuCycle(await cycleActif());
    expect([1, 2, 3, 4].map((w) => m.joursDeLaSemaine(w).length)).toEqual([4, 5, 5, 5]);
    // Les séances déjà créées : mêmes lignes, mêmes dates.
    expect(await db.sessions.where('cycleId').equals(id).toArray()).toEqual(avant);
    // La semaine entamée garde ses quatre jours et ses dates ; la suivante
    // prend la semaine de l'accent (les autres séances y changent de jour).
    const semaine = (mod: typeof m, w: number) =>
      schedule(DEBUT, mod)
        .filter((s) => s.week === w)
        .map((s) => `${s.day} ${s.date}`);
    expect(semaine(m, 1)).toEqual(semaine(MASS4, 1));
    expect(m.joursDeLaSemaine(2)).toEqual([0, 1, 2, 4, 5]);
    expect(m.getSession(1, 0, EMPTY_CONTEXT)!.title).toBe('Épaules, triceps, biceps');
    expect(m.getSession(2, 0, EMPTY_CONTEXT)!.title).toBe('Dos');
    expect(m.getSession(2, 4, EMPTY_CONTEXT)!.title).toBe('Dos · 2e de la semaine');
  });

  it('une séance marquée « non faite » entame aussi sa semaine', async () => {
    const id = await cycle();
    await seance(id, 1, 0, 'skipped');
    expect((await etatFormuleMass4(S1_MARDI))?.semaineDEffet).toBe(2);
  });

  it('une ligne seulement ouverte (« planned », sans série) n’entame rien', async () => {
    const id = await cycle();
    await seance(id, 1, 0, 'planned');
    expect(await etatFormuleMass4(S1_MARDI)).toMatchObject({ vierge: true, semaineDEffet: 1 });
  });

  it('une séance faite en avance : sa semaine ne change pas de forme', async () => {
    const id = await cycle();
    await seance(id, 1, 0);
    await seance(id, 2, 0);
    expect((await etatFormuleMass4(S1_MARDI))?.semaineDEffet).toBe(3);
  });

  it('changer deux fois : la semaine 2 garde ses cinq séances, la suite revient à quatre', async () => {
    const id = await cycle();
    await seance(id, 1, 0);
    await choisirFormuleMass4('jambes', S1_MARDI);
    await seance(id, 2, 2);
    expect(await choisirFormuleMass4(null, S2_MERCREDI)).toBe(3);
    expect(await formules()).toEqual([
      { depuisSemaine: 2, accent: 'jambes' },
      { depuisSemaine: 3, accent: null },
    ]);
    const m = moduleDuCycle(await cycleActif());
    expect([1, 2, 3, 4].map((w) => m.joursDeLaSemaine(w).length)).toEqual([4, 5, 4, 4]);
  });

  it('à la dernière semaine : plus de semaine à changer, rien n’est écrit', async () => {
    const id = await cycle();
    await seance(id, 4, 0);
    expect((await etatFormuleMass4(S4_LUNDI))?.semaineDEffet).toBeNull();
    expect(await choisirFormuleMass4('dos', S4_LUNDI)).toBeNull();
    expect(await formules()).toBeUndefined();
  });

  it('hors d’un cycle MASS CONGESTION en cours : rien', async () => {
    expect(await etatFormuleMass4(S1_MARDI)).toBeNull();
    await cycle('mass-force');
    expect(await choisirFormuleMass4('dos', S1_MARDI)).toBeNull();
    expect(await formules()).toBeUndefined();
    await db.cycles.clear();
    await cycle('mass4', DEBUT, 'termine');
    expect(await choisirFormuleMass4('dos', S1_MARDI)).toBeNull();
  });

  it('un accent inconnu est refusé', async () => {
    await cycle();
    expect(await choisirFormuleMass4('mollets' as never, S1_MARDI)).toBeNull();
    expect(await formules()).toBeUndefined();
  });

  it('le choix part dans l’export et revient à la restauration', async () => {
    await cycle();
    await choisirFormuleMass4('pecs', S1_MARDI);
    const fichier = await exportAll();
    await db.cycles.clear();
    await db.settings.clear();
    await importAll(JSON.parse(JSON.stringify(fichier)) as never);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'pecs' }]);
    expect(moduleDuCycle(await cycleActif()).joursDeLaSemaine(1)).toEqual([0, 1, 2, 4, 5]);
  });

  it('§7 — les jours placés par la personne s’enregistrent avec la formule', async () => {
    await cycle();
    const places = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 } as const;
    expect(await choisirFormuleMass4('jambes', DEBUT, places)).toBe(1);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'jambes', places }]);
    const etat = (await etatFormuleMass4(DEBUT))!;
    expect(etat.accent).toBe('jambes');
    expect(etat.places).toEqual(places);
    const m = moduleDuCycle((await cycleActif())!);
    expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 3, 4, 5]);
    expect(m.getSession(1, 3, EMPTY_CONTEXT)!.title).toBe('Épaules, triceps, biceps');
  });

  it('§7 — une semaine qui ne respecte pas les règles n’est pas enregistrée : la proposée vaut', async () => {
    await cycle();
    // Épaules le dimanche, Jambes complète le lundi : la Barre au front deux jours de suite.
    const fausses = { jambes: 0, dos: 1, pecs: 2, deuxieme: 4, epaules: 6 } as const;
    await choisirFormuleMass4('jambes', DEBUT, fausses);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'jambes' }]);
    expect(moduleDuCycle((await cycleActif())!).joursDeLaSemaine(1)).toEqual([0, 1, 2, 4, 5]);
  });

  it('§7 — 4 séances placées à la main, en cours de cycle : à partir de la semaine suivante', async () => {
    const id = await cycle();
    await seance(id, 1, 0);
    const places = { dos: 0, pecs: 1, epaules: 3, jambes: 5 } as const;
    expect(await choisirFormuleMass4(null, S1_MARDI, places)).toBe(2);
    expect(await formules()).toEqual([{ depuisSemaine: 2, accent: null, places }]);
    const m = moduleDuCycle((await cycleActif())!);
    expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 3, 5]);
    expect(m.getSession(1, 0, EMPTY_CONTEXT)!.title).toBe('Épaules, triceps, biceps');
    expect(m.getSession(2, 0, EMPTY_CONTEXT)!.title).toBe('Dos');
    // La semaine en cours et celle qui vient se lisent toutes les deux.
    const etat = (await etatFormuleMass4(S1_MARDI))!;
    expect(etat.placesEnCours).toBeUndefined();
    expect(etat.places).toEqual(places);
    // Revenir à la semaine proposée : la formule de la semaine 2 disparaît.
    await choisirFormuleMass4(null, S1_MARDI);
    expect(await formules()).toEqual([]);
  });

  it('§7 — les jours placés partent dans l’export et reviennent', async () => {
    await cycle();
    const places = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 } as const;
    await choisirFormuleMass4('jambes', DEBUT, places);
    const fichier = await exportAll();
    await db.cycles.clear();
    await db.settings.clear();
    await importAll(JSON.parse(JSON.stringify(fichier)) as never);
    expect(await formules()).toEqual([{ depuisSemaine: 1, accent: 'jambes', places }]);
  });

  it('un cycle recommencé repart à quatre séances', async () => {
    const id = await cycle();
    await choisirFormuleMass4('epaules', S1_MARDI);
    await seance(id, 1, 0);
    await recommencerCycle(id, 'garder');
    const neuf = await cycleActif();
    expect(neuf?.id).not.toBe(id);
    expect(neuf?.mass4).toBeUndefined();
    expect(moduleDuCycle(neuf)).toBe(MASS4);
    // L'ancien garde sa forme : son historique reste lisible.
    expect((await db.cycles.get(id))?.mass4?.formules).toEqual([
      { depuisSemaine: 1, accent: 'epaules' },
    ]);
  });
});
