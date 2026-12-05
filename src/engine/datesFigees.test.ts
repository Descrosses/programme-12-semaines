/**
 * Les DATES des séances de chaque programme, figées AVANT le calendrier
 * souple (`regles-calendrier-souple.md`, §8).
 *
 * L'empreinte du programme compare les séries, le travail, la charge, le
 * repos et le RPE — pas les dates. Ce fichier comble ce trou : sans aucune
 * pause, chaque séance doit tomber le même jour qu'avant, au jour près.
 *
 * Le fichier de référence a été écrit avec le calendrier D'AVANT le lot 1.
 * Ne le régénère (`DATES_MAJ=1`) que pour un changement voulu des jours
 * d'un programme, et relis le diff.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { ProgrammeImporteRow } from '../db/db';
import { creerModuleImporte } from '../programmes/perso/module';
import { MODULES } from '../programmes/registre';
import type { StructureProgramme } from '../programmes/types';
import { currentWeek, locateToday, schedule } from './calendar';
import { validerProgramme } from './perso/valider';

const CHEMIN = fileURLToPath(new URL('./__fixtures__/dates-programmes.txt', import.meta.url));
/** Un lundi : l'ancre de tout cycle. */
const DEBUT = '2026-11-02';

function training1(): StructureProgramme & { id: string } {
  const texte = readFileSync(
    new URL('./perso/__fixtures__/training1.json', import.meta.url),
    'utf8',
  );
  const v = validerProgramme(texte);
  if (!v.ok) throw new Error(JSON.stringify(v.erreurs));
  const row: ProgrammeImporteRow = {
    cle: 'perso-training1guillaume201005-1',
    uid: v.programme.uid,
    rev: 1,
    nom: v.programme.nom,
    importeLe: '2026-11-16',
    archive: false,
    texte,
    document: v.programme,
    reponses: { dureeSemaines: 8 },
  };
  return creerModuleImporte(row);
}

function dates(): string {
  const lignes: string[] = [];
  for (const m of [...MODULES, training1()]) {
    const toutes = schedule(DEBUT, m);
    lignes.push(`# ${m.id} — ${toutes.length} séances`);
    for (const s of toutes) lignes.push(`${m.id} S${s.week} J${s.day} ${s.date} ${s.label}`);
    /* Jour après jour : ce qu’Aujourd’hui et le suivi photo en déduisent. */
    const fin = toutes[toutes.length - 1]!.date;
    for (let j = -2; ; j += 1) {
      const iso = new Date(Date.parse(`${DEBUT}T12:00:00Z`) + j * 86_400_000)
        .toISOString()
        .slice(0, 10);
      if (iso > fin) break;
      const t = locateToday(DEBUT, iso, m)!;
      const ou =
        t.kind === 'session'
          ? `S${t.session.week}J${t.session.day}`
          : t.kind === 'rest'
            ? `repos→S${t.next.week}J${t.next.day}+${t.daysUntil}`
            : t.kind;
      lignes.push(`${m.id} ${iso} ${ou} semaine=${currentWeek(DEBUT, iso, m)}`);
    }
  }
  return `${lignes.join('\n')}\n`;
}

describe('les dates des programmes, sans aucune pause', () => {
  it('sont celles du fichier de référence, au jour près', () => {
    const calculees = dates();
    if (process.env.DATES_MAJ === '1') writeFileSync(CHEMIN, calculees, 'utf8');
    expect(calculees).toBe(readFileSync(CHEMIN, 'utf8'));
  });

  it('couvrent POWER, MASS CONGESTION, MASS FORCE et un programme importé', () => {
    const t = readFileSync(CHEMIN, 'utf8');
    for (const id of ['power12', 'mass4', 'mass-force', 'perso-training1guillaume201005-1']) {
      expect(t, id).toContain(`# ${id} — `);
    }
    expect(t.split('\n').length).toBeGreaterThan(250);
  });
});
