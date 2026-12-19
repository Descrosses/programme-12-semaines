/**
 * La clôture d'un cycle en base (`regles-fin-de-cycle.md` §1 à §3, lot 1
 * VALIDÉ le 19 décembre). Ce que la base doit garantir :
 * - la DERNIÈRE séance du programme clôt le cycle affiché, aucune autre ;
 * - un cycle ne se termine que si les DEUX conditions du §1.1 sont remplies
 *   (80 % des séances faites, cinq 1RM du combine final sous POWER) — c'est
 *   la base qui refuse, aucun écran ne peut passer outre ;
 * - « Arrêter ce cycle » (§1.3) : « arrêté », jamais « terminé » ;
 * - seul un cycle « en cours » se clôt : un cycle terminé garde sa date de
 *   fin, un cycle arrêté reste arrêté, LADIES n'est jamais clos d'ici ;
 * - rien n'est effacé, le programme affiché ne change pas ;
 * - l'écran « Cycle terminé » lit SON cycle, pas le programme affiché.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { programmeParId } from '../data/catalogue';
import { accesProgramme } from '../engine/acces';
import { UN_RM_S12 } from '../data/bilanS12';
import { ORDRE } from '../engine/femmes/avancement';
import { derniereSeance } from '../engine/finDeCycle';
import type { StructureProgramme } from '../programmes/types';
import { MASS4 } from '../programmes/mass4/module';
import { POWER12 } from '../programmes/power12';
import { actionPour } from '../screens/CatalogueScreen';
import { db, TABLES_PAR_CYCLE, type CycleRow } from './db';
import {
  arreterCycle,
  cloreApresSeance,
  cloreCycle,
  cyclesAuBout,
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

/** Toutes les séances du programme, dans l'ordre. */
const seancesDe = (prog: StructureProgramme) =>
  prog.semaines.flatMap((week) => prog.joursDeLaSemaine(week).map((day) => ({ week, day })));

/** Marque les `n` premières séances du programme (ou les dernières) du statut voulu. */
async function seances(
  cycleId: number,
  prog: StructureProgramme,
  n: number,
  options: { status?: string; fin?: boolean } = {},
) {
  const toutes = seancesDe(prog);
  const choisies = options.fin ? toutes.slice(toutes.length - n) : toutes.slice(0, n);
  await db.sessions.bulkAdd(
    choisies.map((s) => ({
      cycleId,
      ...s,
      status: options.status ?? 'done',
      date: '2026-10-05',
    })) as never,
  );
}

/** Le combine final, avec les 1RM donnés (les cinq par défaut). */
async function combineFinal(cycleId: number, ids: readonly string[] = UN_RM_S12) {
  await db.combines.add({
    cycleId,
    phase: 'final',
    date: '2026-12-20',
    notes: '',
    metrics: Object.fromEntries(ids.map((id) => [id, 100])),
  } as never);
}

/**
 * LADIES : les `faites` premières séances terminées, les `nonFaites` suivantes
 * marquées « non faite » ; le reste attend.
 */
async function seancesLadies(cycleId: number, faites: number, nonFaites: number) {
  await db.femmesSeances.bulkAdd(
    ORDRE.slice(0, faites + nonFaites).map((c, i) => ({
      cycleId,
      semaine: c.semaine,
      jour: c.jour,
      version: 'maison' as const,
      date: '2026-10-05',
      terminee: i < faites,
      sautee: i >= faites,
      exercices: [],
    })),
  );
}

/** Un cycle POWER qui tient les deux conditions : 52 séances sur 65, cinq 1RM. */
async function powerPret(startDate = '2026-09-28') {
  const id = await cycle('power12', 'en-cours', startDate);
  await seances(id, POWER12, 52);
  await combineFinal(id);
  return id;
}

/** Un cycle MASS CONGESTION qui tient sa condition : 13 séances sur 16. */
async function massPret(startDate = '2026-11-23') {
  const id = await cycle('mass4', 'en-cours', startDate);
  await seances(id, MASS4, 13);
  return id;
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
    const id = await powerPret();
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

  it('un cycle arrêté, prévu, LADIES sans séance ou introuvable ne se clôt pas', async () => {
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
    const id = await powerPret();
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
    const id = await massPret();
    await activerCycle(id);
    const power = derniereSeance(POWER12)!;
    expect(await cloreApresSeance(power.week, power.day)).toBeNull();
    const mass = derniereSeance(MASS4)!;
    expect(await cloreApresSeance(mass.week, mass.day)).toBe(id);
  });

  it('le programme affiché ne change pas : seul le cycle clos change de statut', async () => {
    const power = await powerPret();
    const mass = await cycle('mass4', 'en-cours', '2026-12-14');
    await activerCycle(mass);
    expect(await cloreCycle(power)).toBe(true);
    expect((await cycleActif())!.id).toBe(mass);
    expect((await cycleParId(mass))!.statut).toBe('en-cours');
  });

  it('une fois clos, le catalogue dit « Recommencer » et l’étape suivante s’ouvre', async () => {
    const id = await powerPret();
    const def = programmeParId('power12')!;
    expect(actionPour(def, await tousLesCycles())).toBe('reprendre');
    await cloreCycle(id);
    const cycles = await tousLesCycles();
    expect(actionPour(def, cycles)).toBe('recommencer');
    const suivante = programmeParId('power-transition1') ?? programmeParId('power-cycle2')!;
    expect(accesProgramme(suivante, cycles).ouvert).toBe(true);
  });
});

describe('§1.1 — la base refuse de terminer un cycle qui ne tient pas les conditions', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('POWER : 51 séances sur 65 ne suffisent pas, 52 suffisent', async () => {
    const id = await cycle();
    await combineFinal(id);
    await seances(id, POWER12, 51);
    expect(await cloreCycle(id)).toBe(false);
    expect((await cycleParId(id))!.statut).toBe('en-cours');
    expect((await cycleParId(id))!.endedAt).toBe('');
    const s52 = seancesDe(POWER12)[51];
    await db.sessions.add({ cycleId: id, ...s52, status: 'done' } as never);
    expect(await cloreCycle(id)).toBe(true);
  });

  it('une séance « non faite » ou seulement ouverte ne compte pas', async () => {
    const id = await cycle();
    await combineFinal(id);
    await seances(id, POWER12, 40);
    const reste = seancesDe(POWER12).slice(40);
    await db.sessions.bulkAdd(
      reste.map((s, i) => ({
        cycleId: id,
        ...s,
        status: i % 2 === 0 ? 'skipped' : 'planned',
      })) as never,
    );
    expect(await cloreCycle(id)).toBe(false);
  });

  it('POWER : un seul des cinq 1RM du combine final manque, le cycle ne se termine pas', async () => {
    for (const manquant of UN_RM_S12) {
      const id = await cycle();
      await seances(id, POWER12, 65);
      await combineFinal(
        id,
        UN_RM_S12.filter((t) => t !== manquant),
      );
      expect(await cloreCycle(id), manquant).toBe(false);
      await db.combines
        .where('cycleId')
        .equals(id)
        .modify((c) => {
          c.metrics[manquant] = 100;
        });
      expect(await cloreCycle(id), manquant).toBe(true);
    }
  });

  it('POWER : sans combine final du tout, ou avec celui du départ seulement, rien ne se termine', async () => {
    const id = await cycle();
    await seances(id, POWER12, 65);
    expect(await cloreCycle(id)).toBe(false);
    await db.combines.add({
      cycleId: id,
      phase: 'initial',
      metrics: Object.fromEntries(UN_RM_S12.map((t) => [t, 100])),
    } as never);
    expect(await cloreCycle(id)).toBe(false);
  });

  it('POWER : sauts, sprints et abdos ne retiennent pas la clôture', async () => {
    const id = await powerPret();
    const final = (await db.combines.where('cycleId').equals(id).first())!;
    expect(Object.keys(final.metrics).sort()).toEqual([...UN_RM_S12].sort());
    expect(await cloreCycle(id)).toBe(true);
  });

  it('le combine final d’un AUTRE cycle ne compte pas', async () => {
    const ancien = await cycle('power12', 'termine', '2026-01-05');
    await combineFinal(ancien);
    const id = await cycle();
    await seances(id, POWER12, 65);
    expect(await cloreCycle(id)).toBe(false);
  });

  it('MASS CONGESTION : aucun combine demandé, 13 séances sur 16 — 12 ne suffisent pas', async () => {
    const id = await cycle('mass4', 'en-cours', '2026-11-23');
    await seances(id, MASS4, 12);
    expect(await cloreCycle(id)).toBe(false);
    const s13 = seancesDe(MASS4)[12];
    await db.sessions.add({ cycleId: id, ...s13, status: 'done' } as never);
    expect(await cloreCycle(id)).toBe(true);
  });

  it('la dernière séance faite SANS les conditions : le cycle reste en cours', async () => {
    const id = await cycle();
    await activerCycle(id);
    await seances(id, POWER12, 5, { fin: true });
    await combineFinal(id);
    const d = derniereSeance(POWER12)!;
    expect(await cloreApresSeance(d.week, d.day)).toBeNull();
    expect((await cycleParId(id))!.statut).toBe('en-cours');
    // Et la carte du cycle arrivé au bout paraît tout de suite, avec ce qui manque.
    const auBout = await cyclesAuBout('2026-10-15');
    expect(auBout.map((c) => c.cycle.id)).toEqual([id]);
    expect(auBout[0]!.conditions).toMatchObject({
      faites: 5,
      prevues: 65,
      minimum: 52,
      seancesOk: false,
      testsManquants: [],
      remplies: false,
    });
  });
});

describe('§1.3 — « Arrêter ce cycle »', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('un cycle en cours passe à « arrêté », daté du jour, sans rien effacer', async () => {
    const id = await cycle();
    await serie(id, 1, 80);
    await seances(id, POWER12, 41);
    const avant = await lignes(id);
    expect(await arreterCycle(id)).toBe(true);
    const c = (await cycleParId(id))!;
    expect(c.statut).toBe('arrete');
    expect(c.endedAt).toBe(AUJ);
    expect(await lignes(id)).toBe(avant);
  });

  it('même avec les conditions remplies, arrêter n’est jamais terminer', async () => {
    const id = await powerPret();
    expect(await arreterCycle(id)).toBe(true);
    expect((await cycleParId(id))!.statut).toBe('arrete');
    expect(await lireFinDeCycle(id)).toBeNull();
  });

  it('un cycle terminé, arrêté, prévu ou introuvable ne s’arrête pas d’ici', async () => {
    const termine = await cycle('power12', 'termine');
    const arrete = await cycle('power12', 'arrete');
    const prevu = await cycle('mass4', 'prevu');
    const ladiesTermine = await cycle('femmes8', 'termine');
    for (const id of [termine, arrete, prevu, ladiesTermine, 9999]) {
      expect(await arreterCycle(id)).toBe(false);
    }
    expect((await cycleParId(termine))!.statut).toBe('termine');
    expect((await cycleParId(termine))!.endedAt).toBe('2026-11-01');
    expect((await cycleParId(arrete))!.endedAt).toBe('2026-11-01');
    expect((await cycleParId(prevu))!.statut).toBe('prevu');
    expect((await cycleParId(ladiesTermine))!.statut).toBe('termine');
  });

  it('§8.4 — un cycle LADIES en cours s’arrête comme les autres : « arrêté », rien d’effacé', async () => {
    const id = await cycle('femmes8', 'en-cours');
    await seancesLadies(id, 10, 20);
    const avant = await lignes(id);
    expect(await arreterCycle(id)).toBe(true);
    const c = (await cycleParId(id))!;
    expect(c.statut).toBe('arrete');
    expect(c.endedAt).toBe(AUJ);
    expect(await lignes(id)).toBe(avant);
    // Jamais « terminé » : ni bilan de fin, ni étape suivante ouverte.
    expect(await lireFinDeCycle(id)).toBeNull();
  });

  it('le programme affiché ne change pas', async () => {
    const power = await cycle();
    const mass = await cycle('mass4', 'en-cours', '2026-12-14');
    await activerCycle(power);
    await arreterCycle(power);
    expect((await cycleActif())!.id).toBe(power);
    await activerCycle(mass);
    expect((await cycleActif())!.id).toBe(mass);
  });

  it('arrêté : le catalogue dit « Recommencer », l’étape suivante reste FERMÉE', async () => {
    const id = await cycle();
    const def = programmeParId('power12')!;
    await arreterCycle(id);
    const cycles = await tousLesCycles();
    expect(actionPour(def, cycles)).toBe('recommencer');
    const suivante = programmeParId('power-transition1') ?? programmeParId('power-cycle2')!;
    expect(accesProgramme(suivante, cycles).ouvert).toBe(false);
  });

  it('un cycle arrêté ne paraît plus parmi les cycles arrivés au bout', async () => {
    const id = await cycle();
    expect((await cyclesAuBout('2027-06-01')).map((c) => c.cycle.id)).toEqual([id]);
    await arreterCycle(id);
    expect(await cyclesAuBout('2027-06-01')).toEqual([]);
  });
});

describe('les cycles arrivés au bout', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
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
    const ids = async (jour: string) => (await cyclesAuBout(jour)).map((c) => c.cycle.id);
    // Le 28 décembre : POWER (parti le 28 septembre) est au bout, MASS non.
    expect(await ids('2026-12-28')).toEqual([power]);
    // Mi-janvier : MASS CONGESTION (4 semaines) est au bout aussi.
    expect((await ids('2027-01-20')).sort()).toEqual([power, mass].sort());
    // Avant la fin : personne.
    expect(await ids('2026-10-15')).toEqual([]);
  });

  it('chacun vient avec SES conditions : prêt à clore, ou ce qui manque', async () => {
    const pret = await powerPret('2026-01-05');
    const court = await cycle('power12', 'en-cours', '2026-03-02');
    await seances(court, POWER12, 60);
    await combineFinal(court, ['test-squat-1rm', 'test-bench-1rm', 'test-weighted-pullup-1rm']);
    const mass = await massPret('2026-03-02');
    const tous = await cyclesAuBout('2026-12-28');
    const de = (id: number) => tous.find((c) => c.cycle.id === id)!.conditions;
    expect(de(pret).remplies).toBe(true);
    expect(de(court)).toMatchObject({
      faites: 60,
      seancesOk: true,
      testsManquants: ['Deadlift 1RM', 'Push Press 1RM'],
      remplies: false,
    });
    expect(de(mass)).toMatchObject({
      faites: 13,
      prevues: 16,
      minimum: 13,
      testsManquants: [],
      remplies: true,
    });
  });

  it('une dernière séance « non faite » ne fait pas arriver au bout avant la date', async () => {
    const id = await cycle();
    await seances(id, POWER12, 1, { fin: true, status: 'skipped' });
    expect(await cyclesAuBout('2026-10-15')).toEqual([]);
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

  it('rien pour un cycle en cours, arrêté ou introuvable — LADIES comprise', async () => {
    expect(await lireFinDeCycle(await cycle('power12', 'en-cours'))).toBeNull();
    expect(await lireFinDeCycle(await cycle('power12', 'arrete'))).toBeNull();
    expect(await lireFinDeCycle(await cycle('femmes8', 'en-cours'))).toBeNull();
    expect(await lireFinDeCycle(await cycle('femmes8', 'arrete'))).toBeNull();
    expect(await lireFinDeCycle(4242)).toBeNull();
  });

  it('§8.3 — un cycle LADIES terminé a son écran : SES séances, et celles de tout le téléphone', async () => {
    const ancien = await cycle('femmes8', 'arrete');
    await seancesLadies(ancien, 3, 0);
    const id = await cycle('femmes8', 'termine');
    await seancesLadies(id, 26, 4);
    const d = (await lireFinDeCycle(id))!;
    expect(d.cycle.id).toBe(id);
    expect(d.femmes!.duCycle).toHaveLength(30);
    expect(d.femmes!.duCycle.every((s) => s.cycleId === id)).toBe(true);
    // Les records se jugent sur tout l'historique LADIES du téléphone.
    expect(d.femmes!.toutes).toHaveLength(33);
    // Un cycle POWER ou MASS n'a pas cette clé.
    expect((await lireFinDeCycle(await cycle('mass4', 'termine')))!.femmes).toBeUndefined();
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
    await cyclesAuBout('2027-06-01');
    expect(JSON.stringify([await db.cycles.toArray(), await db.sets.toArray()])).toBe(avant);
  });
});

describe('§8.4 — LADIES : la base ne termine un cycle qu’à 24 séances faites, plus aucune en attente', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('trente séances « non faites » : le cycle reste en cours — il ne se « termine » plus sans être fait', async () => {
    const id = await cycle('femmes8', 'en-cours');
    await seancesLadies(id, 0, 30);
    expect(await cloreCycle(id)).toBe(false);
    expect((await cycleParId(id))!.statut).toBe('en-cours');
  });

  it('23 faites et 7 « non faites » : refusé ; 24 et 6 : terminé, daté du jour', async () => {
    const court = await cycle('femmes8', 'en-cours');
    await seancesLadies(court, 23, 7);
    expect(await cloreCycle(court)).toBe(false);
    expect((await cycleParId(court))!.statut).toBe('en-cours');

    const pret = await cycle('femmes8', 'en-cours');
    await seancesLadies(pret, 24, 6);
    expect(await cloreCycle(pret)).toBe(true);
    const c = (await cycleParId(pret))!;
    expect(c.statut).toBe('termine');
    expect(c.endedAt).toBe(AUJ);
  });

  it('24 faites mais des séances attendent encore : pas de clôture — LADIES n’a pas de dates', async () => {
    const id = await cycle('femmes8', 'en-cours');
    await seancesLadies(id, 24, 0);
    expect(await cloreCycle(id)).toBe(false);
    expect((await cycleParId(id))!.statut).toBe('en-cours');
  });

  it('un cycle LADIES arrêté ou déjà terminé n’est jamais réécrit', async () => {
    const arrete = await cycle('femmes8', 'arrete');
    await seancesLadies(arrete, 30, 0);
    const termine = await cycle('femmes8', 'termine');
    await seancesLadies(termine, 30, 0);
    expect(await cloreCycle(arrete)).toBe(false);
    expect(await cloreCycle(termine)).toBe(false);
    expect((await cycleParId(arrete))!.statut).toBe('arrete');
    expect((await cycleParId(termine))!.endedAt).toBe('2026-11-01');
  });

  it('terminer un cycle LADIES ouvre la suite du parcours, pas un cycle arrêté', async () => {
    const id = await cycle('femmes8', 'en-cours');
    await seancesLadies(id, 24, 6);
    const suivante = programmeParId('femmes-transition1') ?? programmeParId('femmes-cycle2');
    if (suivante) expect(accesProgramme(suivante, await tousLesCycles()).ouvert).toBe(false);
    await cloreCycle(id);
    if (suivante) expect(accesProgramme(suivante, await tousLesCycles()).ouvert).toBe(true);
  });

  it('`cyclesAuBout` : un cycle LADIES où plus rien n’attend, avec SES chiffres et SES 8 semaines', async () => {
    const court = await cycle('femmes8', 'en-cours');
    await seancesLadies(court, 20, 10);
    // Des séances attendent encore : pas « au bout ».
    const enRoute = await cycle('femmes8', 'en-cours');
    await seancesLadies(enRoute, 20, 3);
    const tous = await cyclesAuBout('2026-12-28');
    expect(tous.map((c) => c.cycle.id)).toEqual([court]);
    expect(tous[0]!.semaines).toBe(8);
    expect(tous[0]!.conditions).toMatchObject({
      faites: 20,
      prevues: 30,
      minimum: 24,
      remplies: false,
      testsManquants: [],
    });
  });

  it('`cyclesAuBout` dit la durée de chaque programme', async () => {
    const power = await powerPret('2026-01-05');
    const mass = await massPret('2026-03-02');
    const tous = await cyclesAuBout('2026-12-28');
    const de = (id: number) => tous.find((c) => c.cycle.id === id)!.semaines;
    expect(de(power)).toBe(POWER12.dureeSemaines);
    expect(de(mass)).toBe(4);
  });
});
