/**
 * Le calendrier souple, côté base (`regles-calendrier-souple.md`). Ce que la
 * base doit garantir :
 * - « Reprendre où j'en étais » pose UNE pause sur la ligne du cycle ; une
 *   séance commencée ne change JAMAIS de date, ses séries non plus ; une
 *   ligne déjà créée après la reprise est recalée ;
 * - « Continuer au calendrier » marque les séances passées « non faites »,
 *   sans rien effacer ;
 * - la dernière pause se retire tant que la reprise n'est pas commencée, et
 *   plus après ;
 * - changer la date de début garde les pauses ;
 * - la pause part dans l'export et revient à la restauration ; un cycle
 *   recommencé n'en a aucune ;
 * - sans cycle daté, ou sous LADIES : rien.
 */
import 'fake-indexeddb/auto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { dateFor } from '../engine/calendar';
import { MODULES } from '../programmes/registre';
import {
  calendrierDuCycle,
  continuerAuCalendrier,
  marquerNonFaite,
  pauseARetirer,
  reprendreOuJEnEtais,
  repriseDuJour,
  retirerDernierePause,
} from './calendrierSouple';
import { db, TABLES_PAR_CYCLE } from './db';
import { exportAll, importAll } from './export';
import { cycleActif, recommencerCycle, saveSettings } from './repo';

const POWER = MODULES.find((m) => m.id === 'power12')!;
const DEBUT = '2026-11-02';
const RETOUR = '2026-12-28';

async function cycle(programmeId = 'power12', startDate = DEBUT) {
  const id = await db.cycles.add({
    programmeId,
    programmeVersion: '1',
    startDate,
    statut: 'en-cours',
    endedAt: '',
    createdAt: '2026-11-01',
  });
  await saveSettings({ cycleActifId: id, startDate } as never);
  return id;
}

async function seance(cycleId: number, week: number, day: number, status = 'done') {
  return db.sessions.add({
    cycleId,
    week,
    day,
    date: dateFor(DEBUT, week as never, day as never, POWER),
    status,
    warmupChecked: [],
    notes: '',
  } as never);
}

async function serie(cycleId: number, sessionId: number, week: number, day: number) {
  await db.sets.add({
    cycleId,
    sessionId,
    exerciseId: 'back-squat',
    week,
    day,
    date: dateFor(DEBUT, week as never, day as never, POWER),
    setIndex: 0,
    actualKg: 80,
    actualReps: 5,
    failed: false,
    doneAt: Date.now(),
  } as never);
}

/** Tout fait jusqu'au mercredi de la semaine 5, une série par séance. */
async function jusquAuMercredi5(cycleId: number) {
  for (const w of POWER.semaines) {
    for (const d of POWER.joursDeLaSemaine(w)) {
      if (w > 5 || (w === 5 && d > 2)) return;
      await serie(cycleId, await seance(cycleId, w, d), w, d);
    }
  }
}

const dates = async (cycleId: number) =>
  Object.fromEntries(
    (await db.sessions.where('cycleId').equals(cycleId).toArray()).map((s) => [
      `${s.week}-${s.day}`,
      s.date,
    ]),
  );

describe('le calendrier souple, en base', () => {
  beforeEach(async () => {
    await db.open();
    for (const t of [...TABLES_PAR_CYCLE, 'femmesSeances']) await db.table(t).clear();
    await db.cycles.clear();
    await db.settings.clear();
  });
  afterAll(() => db.close());

  it('« Reprendre où j’en étais » : une pause sur le cycle, les séances commencées ne bougent pas', async () => {
    const id = await cycle();
    await jusquAuMercredi5(id);
    // Une ligne créée sans rien dedans après la reprise : elle, elle glisse.
    await seance(id, 6, 0, 'planned');
    const avant = await dates(id);
    const seriesAvant = (await db.sets.toArray()).map((s) => s.date);

    expect((await repriseDuJour(RETOUR))?.passees).toHaveLength(13);
    const pause = await reprendreOuJEnEtais(RETOUR);
    expect(pause).toEqual({ semaine: 5, jour: 4, semaines: 3, poseLe: RETOUR });
    expect((await cycleActif())?.pauses).toEqual([pause]);

    const apres = await dates(id);
    for (const [cle, date] of Object.entries(avant)) {
      if (cle === '6-0')
        expect(apres[cle]).toBe('2027-01-04'); // 14 décembre + 3 semaines
      else expect(apres[cle], cle).toBe(date);
    }
    expect((await db.sets.toArray()).map((s) => s.date)).toEqual(seriesAvant);
    // La carte ne revient pas, et le geste ne se rejoue pas deux fois.
    expect(await repriseDuJour(RETOUR)).toBeNull();
    expect(await reprendreOuJEnEtais(RETOUR)).toBeNull();
    expect((await cycleActif())?.pauses).toHaveLength(1);
  });

  it('« Continuer au calendrier » : 13 séances marquées « non faites », rien d’effacé', async () => {
    const id = await cycle();
    await jusquAuMercredi5(id);
    const series = await db.sets.count();

    expect(await continuerAuCalendrier(RETOUR)).toBe(13);
    const lignes = await db.sessions.where('cycleId').equals(id).toArray();
    const sautees = lignes.filter((s) => s.status === 'skipped');
    expect(sautees).toHaveLength(13);
    expect(sautees.every((s) => s.week >= 5 && s.week <= 7)).toBe(true);
    // Chaque ligne créée porte la date de sa case : aucune pause n'est posée.
    for (const s of sautees) expect(s.date).toBe(dateFor(DEBUT, s.week as never, s.day, POWER));
    expect((await cycleActif())?.pauses).toBeUndefined();
    expect(await db.sets.count()).toBe(series);
    expect(lignes.filter((s) => s.status === 'done')).toHaveLength(lignes.length - 13);
    expect(await repriseDuJour(RETOUR)).toBeNull();
    expect(await continuerAuCalendrier(RETOUR)).toBe(0);
  });

  it('la dernière pause se retire tant que la reprise n’est pas commencée, plus après', async () => {
    const id = await cycle();
    await jusquAuMercredi5(id);
    await seance(id, 6, 0, 'planned');
    const avant = await dates(id);
    await reprendreOuJEnEtais(RETOUR);

    expect(await pauseARetirer()).toMatchObject({ semaine: 5, jour: 4 });
    expect(await retirerDernierePause()).toBe(true);
    expect((await cycleActif())?.pauses).toBeUndefined();
    expect(await dates(id)).toEqual(avant);
    expect(await retirerDernierePause()).toBe(false);

    // Reposée, puis la séance de reprise est commencée : elle est figée.
    await reprendreOuJEnEtais(RETOUR);
    const reprise = await db.sessions.add({
      cycleId: id,
      week: 5,
      day: 4,
      date: '2027-01-01',
      status: 'planned',
      warmupChecked: [],
      notes: '',
    } as never);
    await serie(id, reprise, 5, 4);
    expect(await pauseARetirer()).toBeNull();
    expect(await retirerDernierePause()).toBe(false);
    expect((await cycleActif())?.pauses).toHaveLength(1);
  });

  it('changer la date de début garde la pause et décale le tout', async () => {
    const id = await cycle();
    await jusquAuMercredi5(id);
    await reprendreOuJEnEtais(RETOUR);
    await seance(id, 5, 4, 'planned');
    await saveSettings({ startDate: '2026-11-09' });
    const d = await dates(id);
    expect(d['5-2']).toBe('2026-12-16'); // mercredi S5, une semaine plus tard
    expect(d['5-4']).toBe('2027-01-08'); // vendredi S5 : la pause de 3 semaines est gardée
    expect((await cycleActif())?.pauses).toHaveLength(1);
  });

  it('« Non faite » depuis la liste des retards : la séance est marquée, à sa date', async () => {
    const id = await cycle();
    await marquerNonFaite({ week: 1, day: 2, date: '2026-11-11', label: 'Mercredi' });
    const ligne = (await db.sessions.where('cycleId').equals(id).toArray())[0]!;
    expect(ligne).toMatchObject({ week: 1, day: 2, date: '2026-11-11', status: 'skipped' });
  });

  it('la pause part dans l’export et revient ; un cycle recommencé n’en a aucune', async () => {
    const id = await cycle();
    await jusquAuMercredi5(id);
    const pause = await reprendreOuJEnEtais(RETOUR);

    const fichier = JSON.parse(JSON.stringify(await exportAll()));
    expect(fichier.cycles[0].pauses).toEqual([pause]);
    await db.cycles.update(id, { pauses: undefined });
    await importAll(fichier);
    expect((await cycleActif())?.pauses).toEqual([pause]);

    const neuf = await recommencerCycle((await cycleActif())!.id!, 'garder', '1');
    expect(neuf?.pauses).toBeUndefined();
    expect(await calendrierDuCycle()).toBeNull(); // pas encore de date : pas de calendrier
  });

  it('sans cycle, sans date, ou sous LADIES : rien', async () => {
    expect(await calendrierDuCycle()).toBeNull();
    expect(await repriseDuJour(RETOUR)).toBeNull();
    expect(await reprendreOuJEnEtais(RETOUR)).toBeNull();
    expect(await continuerAuCalendrier(RETOUR)).toBe(0);
    await cycle('femmes8');
    expect(await calendrierDuCycle()).toBeNull();
    expect(await repriseDuJour('2027-03-01')).toBeNull();
  });
});
