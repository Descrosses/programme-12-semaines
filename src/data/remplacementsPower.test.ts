/**
 * `regles-remplacements.md` (VALIDÉ) relu case par case contre
 * `remplacementsPower.ts`, plus ce que le .md affirme : chaque remplaçant a
 * sa planche, chaque mouvement est bien au programme le jour écrit, rien du
 * §2 n'est remplaçable.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXERCISES } from './exercises';
import { JAMAIS_REMPLACABLES, REMPLACEMENTS_POWER } from './remplacementsPower';
import { ficheLibrePower } from '../engine/customExercise';
import { getSession } from '../engine/getSession';
import {
  choixValides,
  estJamaisRemplacable,
  estRemplacable,
  idRemplacant,
  remplacantChoisi,
  remplacantsDe,
} from '../engine/remplacementsPower';
import { EMPTY_CONTEXT } from '../engine/types';
import type { DayIndex, WeekIndex } from './types';

const md = readFileSync(new URL('../../regles-remplacements.md', import.meta.url), 'utf8');

/** Les lignes de tableau d'une section, sans en-tête ni séparateur. */
function lignes(debut: string, fin: string): string[][] {
  const section = md.slice(md.indexOf(debut), md.indexOf(fin));
  return section
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| Mouvement') && !l.startsWith('|---'))
    .map((l) =>
      l
        .slice(1, -1)
        .split(' | ')
        .map((c) => c.trim()),
    );
}

const PLANCHE = ' (planche ✓)';
const cellule = (c: string): string | null => {
  if (c === '—') return null;
  expect(c.endsWith(PLANCHE), `« ${c} » sans planche`).toBe(true);
  return c.slice(0, -PLANCHE.length);
};

const JOURS: Record<string, DayIndex> = {
  lundi: 0,
  mercredi: 2,
  vendredi: 4,
  samedi: 5,
  dimanche: 6,
};
const SEMAINES: WeekIndex[] = [1, 2, 3, 5, 6, 7, 9, 10, 11];

describe('regles-remplacements.md §3 ↔ REMPLACEMENTS_POWER', () => {
  const tableau = lignes('## 3.', '## 4.');

  it('mêmes lignes, dans le même ordre, cellule par cellule', () => {
    const relu = tableau.map((c) => {
      const tronc = c.length === 5;
      const nom = c[0];
      const fonction = tronc ? c[1] : undefined;
      const jour = tronc ? c[2] : c[1];
      const remp = (tronc ? c.slice(3) : c.slice(2)).map(cellule).filter((x) => x !== null);
      return { nom, fonction, jour, remplacants: remp };
    });
    expect(relu).toEqual(
      REMPLACEMENTS_POWER.map((l) => ({
        nom: l.nom,
        fonction: l.fonction,
        jour: l.jour,
        remplacants: l.remplacants.map((r) => r.libelle),
      })),
    );
  });

  it('chaque ligne est rangée sous le titre ### de son tableau', () => {
    const section = md.slice(md.indexOf('## 3.'), md.indexOf('## 4.'));
    const relu: { groupe: string; nom: string }[] = [];
    let groupe = '';
    for (const l of section.split('\n')) {
      if (l.startsWith('### ')) groupe = l.slice(4).trim();
      else if (l.startsWith('| ') && !l.startsWith('| Mouvement') && !l.startsWith('|---'))
        relu.push({ groupe, nom: l.slice(2).split(' | ')[0]!.trim() });
    }
    expect(relu).toEqual(REMPLACEMENTS_POWER.map((l) => ({ groupe: l.groupe, nom: l.nom })));
    expect(new Set(relu.map((r) => r.groupe)).size).toBe(4);
  });

  it('les chiffres du .md : 25 mouvements, 48 cases, 45 planches', () => {
    expect(REMPLACEMENTS_POWER).toHaveLength(25);
    expect(REMPLACEMENTS_POWER.flatMap((l) => l.remplacants)).toHaveLength(48);
    const planches = new Set(
      REMPLACEMENTS_POWER.flatMap((l) => l.remplacants).map((r) =>
        ficheLibrePower(idRemplacant(r)),
      ),
    );
    expect(planches.size).toBe(45);
  });

  it('chaque nom est celui de l’exercice au programme', () => {
    for (const l of REMPLACEMENTS_POWER) {
      expect(EXERCISES[l.original]?.name, l.original).toBe(l.nom);
    }
  });

  it('chaque mouvement est bien au programme le jour écrit', () => {
    for (const l of REMPLACEMENTS_POWER) {
      for (const j of l.jour.split(', ')) {
        const jour = JOURS[j.toLowerCase()];
        expect(jour, j).toBeDefined();
        const present = SEMAINES.some((w) =>
          getSession(w, jour!, EMPTY_CONTEXT)?.exercises.some((e) => e.id === l.original),
        );
        expect(present, `${l.nom} le ${j}`).toBe(true);
      }
    }
  });

  it('chaque remplaçant a sa planche POWER, et le fichier existe', () => {
    for (const r of REMPLACEMENTS_POWER.flatMap((l) => l.remplacants)) {
      const fiche = ficheLibrePower(idRemplacant(r));
      expect(fiche, r.libelle).toBeDefined();
      expect(existsSync(new URL(`../../public/${fiche}`, import.meta.url)), r.libelle).toBe(true);
    }
  });

  it('le rowing explosif garde son propre historique (même planche que sur banc)', () => {
    const [explosif] = remplacantsDe('explosive-cable-row').slice(1);
    const [banc] = remplacantsDe('one-arm-cable-row');
    expect(idRemplacant(explosif!)).not.toBe(idRemplacant(banc!));
    expect(ficheLibrePower(idRemplacant(explosif!))).toBe(ficheLibrePower(idRemplacant(banc!)));
  });
});

describe('regles-remplacements.md §2 ↔ JAMAIS_REMPLACABLES', () => {
  const [lourds, explosifs] = lignes('## 2.', '## 3.').filter(
    (c) => !c[0]!.startsWith('Mouvements'),
  );

  it('les noms du .md, dans l’ordre', () => {
    const noms = [...lourds![0]!.split(', '), ...explosifs![0]!.split(', ')];
    expect(noms).toEqual(JAMAIS_REMPLACABLES.map((j) => j.nom));
  });

  it('chacun existe au programme et n’est jamais remplaçable', () => {
    for (const j of JAMAIS_REMPLACABLES) {
      expect(EXERCISES[j.id], j.id).toBeDefined();
      expect(estRemplacable(j.id), j.id).toBe(false);
      expect(estJamaisRemplacable(j.id), j.id).toBe(true);
    }
    for (const id of ['test-squat-1rm', 'test-broad-jump', 'conditioning']) {
      expect(estRemplacable(id), id).toBe(false);
      expect(estJamaisRemplacable(id), id).toBe(true);
    }
  });

  it('aucun mouvement n’est à la fois remplaçable et interdit', () => {
    for (const l of REMPLACEMENTS_POWER)
      expect(estJamaisRemplacable(l.original), l.original).toBe(false);
  });
});

describe('les choix', () => {
  const leg = remplacantsDe('nordic-curl')[0]!;

  it('un choix valable est retrouvé ; aucun choix = l’original', () => {
    expect(remplacantChoisi('nordic-curl', { 'nordic-curl': idRemplacant(leg) })).toEqual(leg);
    expect(remplacantChoisi('nordic-curl', {})).toBeNull();
  });

  it('un choix qui n’est plus dans la liste est ignoré, jamais deviné', () => {
    expect(remplacantChoisi('nordic-curl', { 'nordic-curl': 'libre:hack-squat' })).toBeNull();
    // Le remplaçant d'un AUTRE exercice ne vaut pas ici.
    const ghr = idRemplacant(remplacantsDe('hip-thrust')[0]!);
    expect(remplacantChoisi('nordic-curl', { 'nordic-curl': ghr })).toBeNull();
    expect(
      choixValides({
        'nordic-curl': idRemplacant(leg),
        'back-squat': idRemplacant(leg),
        'face-pull': 'libre:inconnu',
      }),
    ).toEqual({ 'nordic-curl': idRemplacant(leg) });
  });
});
