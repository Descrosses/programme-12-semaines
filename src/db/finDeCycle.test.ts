/**
 * La clôture d'un cycle en base (`regles-fin-de-cycle.md` §1 à §3, lot 1
 * VALIDÉ le 19 décembre). Ce que la base doit garantir :
 * - la DERNIÈRE séance du programme clôt le cycle affiché, aucune autre ;
 * - seul un cycle « en cours » se clôt : un cycle terminé garde sa date de
 *   fin, un cycle arrêté reste arrêté, LADIES n'est jamais clos d'ici ;
 * - rien n'est effacé, le programme affiché ne change pas ;
 * - l'écran « Cycle terminé » lit SON cycle, pas le programme affiché.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { programmeParId } from '../data/catalogue';
import { accesProgramme } from '../engine/acces';
import { derniereSeance } from '../engine/finDeCycle';
import { MASS4 } from '../programmes/mass4/module';
import { POWER12 } from '../programmes/power12';
import { actionPour } from '../screens/CatalogueScreen';
import { db, TABLES_PAR_CYCLE, type CycleRow } from './db';
import {
  cloreApresSeance,
  cloreCycle,
  cyclesAClore,
  cycleParId,
  lireFinDeCycle,
} from './finDeCycle';
import { activerCycle, cycleActif, tousLesCycles } from './repo';

const AUJ = new Date().toISOString().slice(0, 10);

async function cycle(
  programmeId = 'power12',
  statut: CycleRow['statut'] = 'en-cours',
  startDate = '2026-09-28',
) {
  return db.cycles.add({
    programmeId,
    programmeVersion: '1',
    startDate,
    statut,
    endedAt: statut === 'termine' || statut === 'arrete' ? '2026-11-01' : '',
    createdAt: '2026-09-20',
  });
}

async function serie(cycleId: number, sessionId: number, kg: number) {
  await db.sets.add({
    cycleId,
    sessionId,
    exerciseId: 'back-squat',
    week: 1,
    day: 0,
    date: '2026-10-05',
    setIndex: 0,
    actualKg: kg,
    actualReps: 5,
    failed: false,
    doneAt: Date.now(),
  } as never);
}

const lignes = async (cycleId: number) => {
  let n = 0;
  for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances'])
    n += await db.table(t).where('cycleId').equals(cycleId).count();
  return n;
};

describe('clore un cycle', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('un cycle en cours passe à « terminé », daté du jour, sans rien effacer', async () => {
    const id = await cycle();
    await serie(id, 1, 80);
    const avant = await lignes(id);
    expect(await cloreCycle(id)).toBe(true);
    const c = (await cycleParId(id))!;
    expect(c.statut).toBe('termine');
    expect(c.endedAt).toBe(AUJ);
    expect(await lignes(id)).toBe(avant);
  });

  it('un cycle déjà terminé n’est pas réécrit : sa date de fin ne bouge pas', async () => {
    const id = await cycle('power12', 'termine');
    expect(await cloreCycle(id)).toBe(false);
    expect((await cycleParId(id))!.endedAt).toBe('2026-11-01');
  });

  it('un cycle arrêté, prévu, LADIES ou introuvable ne se clôt pas', async () => {
    const arrete = await cycle('power12', 'arrete');
    const prevu = await cycle('mass4', 'prevu');
    const ladies = await cycle('femmes8', 'en-cours');
    expect(await cloreCycle(arrete)).toBe(false);
    expect(await cloreCycle(prevu)).toBe(false);
    expect(await cloreCycle(ladies)).toBe(false);
    expect(await cloreCycle(9999)).toBe(false);
    expect((await cycleParId(arrete))!.statut).toBe('arrete');
    expect((await cycleParId(prevu))!.statut).toBe('prevu');
    expect((await cycleParId(ladies))!.statut).toBe('en-cours');
  });

  it('la DERNIÈRE séance du programme clôt le cycle affiché — aucune autre', async () => {
    const id = await cycle();
    await activerCycle(id);
    expect(await cloreApresSeance(1, 0)).toBeNull();
    expect(await cloreApresSeance(12, 5)).toBeNull();
    expect((await cycleParId(id))!.statut).toBe('en-cours');

    const d = derniereSeance(POWER12)!;
    expect(await cloreApresSeance(d.week, d.day)).toBe(id);
    expect((await cycleParId(id))!.statut).toBe('termine');
    // Rejouée (séance décochée puis recochée) : rien ne se clôt deux fois.
    expect(await cloreApresSeance(d.week, d.day)).toBeNull();
  });

  it('chaque programme a SA dernière séance : celle de POWER ne clôt pas MASS', async () => {
    const id = await cycle('mass4');
    await activerCycle(id);
    const power = derniereSeance(POWER12)!;
    expect(await cloreApresSeance(power.week, power.day)).toBeNull();
    const mass = derniereSeance(MASS4)!;
    expect(await cloreApresSeance(mass.week, mass.day)).toBe(id);
  });

  it('le programme affiché ne change pas : seul le cycle clos change de statut', async () => {
    const power = await cycle('power12');
    const mass = await cycle('mass4', 'en-cours', '2026-12-14');
    await activerCycle(mass);
    expect(await cloreCycle(power)).toBe(true);
    expect((await cycleActif())!.id).toBe(mass);
    expect((await cycleParId(mass))!.statut).toBe('en-cours');
  });

  it('une fois clos, le catalogue dit « Recommencer » et l’étape suivante s’ouvre', async () => {
    const id = await cycle();
    const def = programmeParId('power12')!;
    expect(actionPour(def, await tousLesCycles())).toBe('reprendre');
    await cloreCycle(id);
    const cycles = await tousLesCycles();
    expect(actionPour(def, cycles)).toBe('recommencer');
    const suivante = programmeParId('power-transition1') ?? programmeParId('power-cycle2')!;
    expect(accesProgramme(suivante, cycles).ouvert).toBe(true);
  });
});

describe('les cycles qui proposent « Clore »', () => {
  beforeEach(async () => {
    await db.open();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('en cours ET calendrier arrivé au bout, programme affiché ou non', async () => {
    const power = await cycle('power12', 'en-cours', '2026-09-28');
    const mass = await cycle('mass4', 'en-cours', '2026-12-14');
    await cycle('power12', 'termine', '2026-01-05');
    await cycle('mass4', 'arrete', '2026-03-02');
    await cycle('femmes8', 'en-cours', '2026-01-05');
    await cycle('mass-force', 'en-cours', '');
    await activerCycle(mass);
    // Le 28 décembre : POWER (parti le 28 septembre) est au bout, MASS non.
    expect((await cyclesAClore('2026-12-28')).map((c) => c.id)).toEqual([power]);
    // Mi-janvier : MASS CONGESTION (4 semaines) est au bout aussi.
    expect((await cyclesAClore('2027-01-20')).map((c) => c.id).sort()).toEqual(
      [power, mass].sort(),
    );
    // Avant la fin : personne.
    expect(await cyclesAClore('2026-10-15')).toEqual([]);
  });
});

describe('ce que lit l’écran « Cycle terminé »', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('rien pour un cycle en cours, arrêté, LADIES ou introuvable', async () => {
    expect(await lireFinDeCycle(await cycle('power12', 'en-cours'))).toBeNull();
    expect(await lireFinDeCycle(await cycle('power12', 'arrete'))).toBeNull();
    expect(await lireFinDeCycle(await cycle('femmes8', 'termine'))).toBeNull();
    expect(await lireFinDeCycle(4242)).toBeNull();
  });

  it('il lit SON cycle — séances, séries, combines —, pas le programme affiché', async () => {
    const power = await cycle('power12', 'termine');
    const mass = await cycle('mass4', 'en-cours', '2026-12-14');
    await activerCycle(mass);
    await serie(power, 1, 100);
    await serie(power, 2, 105);
    await serie(mass, 3, 60);
    await db.sessions.add({ cycleId: power, week: 1, day: 0, status: 'done' } as never);
    await db.sessions.add({ cycleId: mass, week: 1, day: 0, status: 'done' } as never);
    await db.combines.add({ cycleId: power, phase: 'final', metrics: {} } as never);

    const d = (await lireFinDeCycle(power))!;
    expect(d.actif).toBe(false);
    expect(d.series.map((s) => s.actualKg)).toEqual([100, 105]);
    expect(d.seances).toHaveLength(1);
    expect(d.combines).toHaveLength(1);
    // Tout l'historique du téléphone, pour juger les records.
    expect(d.toutes).toHaveLength(3);

    await activerCycle(power);
    expect((await lireFinDeCycle(power))!.actif).toBe(true);
  });

  it('lire n’écrit rien', async () => {
    const power = await cycle('power12', 'termine');
    await serie(power, 1, 100);
    const avant = JSON.stringify([await db.cycles.toArray(), await db.sets.toArray()]);
    await lireFinDeCycle(power);
    await cyclesAClore('2027-06-01');
    expect(JSON.stringify([await db.cycles.toArray(), await db.sets.toArray()])).toBe(avant);
  });
});
