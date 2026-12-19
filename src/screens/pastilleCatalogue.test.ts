/**
 * La pastille d'un programme au catalogue (19 décembre, audit d'ergonomie,
 * « go ergonomie ABCD »).
 *
 * Un programme qu'on SUIT disait « Disponible », comme celui qu'on n'a jamais
 * commencé. Il dit « En cours » : exactement quand son bouton dit
 * « Reprendre » (cycle en cours ou prévu). Un cycle terminé ou arrêté ne
 * suffit pas ; un programme « à venir » reste « À venir ».
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAMILLES, programmeParId } from '../data/catalogue';
import type { CycleRow } from '../db/db';
import { actionPour, pastillePour } from './CatalogueScreen';

const cycle = (programmeId: string, statut: CycleRow['statut']) =>
  ({ programmeId, statut }) as unknown as CycleRow;

describe('Catalogue — la pastille du programme suivi', () => {
  const congestion = programmeParId('mass4')!;
  const force = programmeParId('mass-force')!;

  it('un programme en cours dit « En cours », son voisin reste « Disponible »', () => {
    const cycles = [cycle('mass4', 'en-cours')];
    expect(pastillePour(congestion, cycles)).toEqual({ texte: 'En cours', ton: 'cours' });
    expect(pastillePour(force, cycles)).toEqual({ texte: 'Disponible', ton: 'dispo' });
  });

  it('un cycle prévu compte ; un cycle terminé ou arrêté ne compte pas', () => {
    expect(pastillePour(congestion, [cycle('mass4', 'prevu')]).texte).toBe('En cours');
    expect(pastillePour(congestion, [cycle('mass4', 'termine')]).texte).toBe('Disponible');
    expect(pastillePour(congestion, [cycle('mass4', 'arrete')]).texte).toBe('Disponible');
    expect(pastillePour(congestion, []).texte).toBe('Disponible');
  });

  it('« En cours » va TOUJOURS avec le bouton « Reprendre », pour chaque programme du catalogue', () => {
    for (const p of FAMILLES.flatMap((f) => f.programmes)) {
      for (const statut of ['en-cours', 'prevu', 'termine', 'arrete'] as const) {
        const cycles = [cycle(p.id, statut)];
        expect(pastillePour(p, cycles).ton === 'cours').toBe(actionPour(p, cycles) === 'reprendre');
      }
    }
  });

  it('un programme « à venir » reste « À venir », même avec un vieux cycle', () => {
    const aVenir = FAMILLES.flatMap((f) => f.programmes).find((p) => p.statut !== 'disponible')!;
    expect(pastillePour(aVenir, [cycle(aVenir.id, 'en-cours')])).toEqual({
      texte: 'À venir',
      ton: 'venir',
    });
  });

  it('la pastille « En cours » est PLEINE, à la couleur d’accent, texte prévu pour elle', () => {
    const css = readFileSync('src/screens/Catalogue.module.css', 'utf8');
    const debut = css.indexOf('\n.enCours {');
    const regle = css.slice(debut, css.indexOf('}', debut));
    expect(regle).toContain('background: var(--accent);');
    expect(regle).toContain('color: var(--ink-on-accent);');
    const ecran = readFileSync('src/screens/CatalogueScreen.tsx', 'utf8');
    expect(ecran).toContain('{pastille.texte}');
    expect(ecran).not.toContain("? 'Disponible' : 'À venir'}");
  });
});
