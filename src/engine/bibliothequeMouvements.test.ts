/**
 * La bibliothèque des mouvements relue dans `regles-bibliotheque-mouvements.md`
 * (VALIDÉ le 4 décembre) : groupes, correspondance, et chaque planche des §3,
 * §4 et §5, case par case. Si le code et le .md divergent, ce test tombe.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CORRESPONDANCE_GROUPES,
  GROUPES_MUSCULAIRES,
  NOMS_A_PLUSIEURS_GROUPES,
} from '../data/bibliothequeMouvements';
import { BIBLIOTHEQUE_LIBRE_POWER } from '../data/fichesPower12';
import {
  compteParGroupe,
  fichesBibliotheque,
  filtrerBibliotheque,
  groupesDuMuscle,
  type FicheBibliotheque,
} from './bibliothequeMouvements';

const RACINE = join(__dirname, '..', '..');
const MD = readFileSync(join(RACINE, 'regles-bibliotheque-mouvements.md'), 'utf8');

function section(titre: RegExp): string {
  const debut = MD.search(titre);
  expect(debut, `section ${titre}`).toBeGreaterThanOrEqual(0);
  const reste = MD.slice(debut + 1);
  const fin = reste.search(/\n#{2,3} /);
  return fin < 0 ? reste : reste.slice(0, fin);
}

/** Les lignes d'un tableau, cellules nettoyées (en-tête et filet retirés). */
function lignes(texte: string): string[][] {
  return texte
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) =>
      l
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim()),
    )
    .slice(2);
}

/** « A, B (c, d), E » → ['A', 'B (c, d)', 'E'] ; « — » → []. */
function liste(cellule: string): string[] {
  if (cellule === '—' || cellule === '') return [];
  const out: string[] = [];
  let profondeur = 0;
  let courant = '';
  for (let i = 0; i < cellule.length; i++) {
    const c = cellule[i];
    if (c === '(') profondeur++;
    if (c === ')') profondeur--;
    if (c === ',' && profondeur === 0) {
      out.push(courant.trim());
      courant = '';
      continue;
    }
    courant += c;
  }
  out.push(courant.trim());
  return out;
}

function groupesColonne(cellule: string): { p: string[]; s: string[] } {
  const m = /^\*\*(.+?)\*\*(?: · (.+))?$/.exec(cellule);
  expect(m, cellule).not.toBeNull();
  return { p: liste(m![1] ?? ''), s: m![2] ? liste(m![2]) : [] };
}

const FICHES = fichesBibliotheque();
const parFichier = new Map(FICHES.map((f) => [f.fichier, f]));

function relireTableau(titre: RegExp, origine: FicheBibliotheque['origine'], attendu: number) {
  const rangs = lignes(section(titre));
  expect(rangs).toHaveLength(attendu);
  const deCetteOrigine = FICHES.filter((f) => f.origine === origine);
  expect(deCetteOrigine).toHaveLength(attendu);
  for (const [nom = '', planche = '', principaux = '', secondaires = '', groupes = ''] of rangs) {
    const fichier = planche.replace(/`/g, '');
    const f = parFichier.get(fichier);
    expect(f, fichier).toBeDefined();
    expect(f!.origine, fichier).toBe(origine);
    expect(f!.nom, fichier).toBe(nom);
    expect([...f!.principaux], fichier).toEqual(liste(principaux));
    expect([...f!.secondaires], fichier).toEqual(liste(secondaires));
    const g = groupesColonne(groupes);
    expect([...f!.groupesPrincipaux].sort(), fichier).toEqual([...g.p].sort());
    expect([...f!.groupesSecondaires].sort(), fichier).toEqual([...g.s].sort());
  }
}

describe('bibliothèque des mouvements — relue dans le .md', () => {
  it('§2 : les douze groupes, dans l’ordre', () => {
    const s = section(/## 2\. Les groupes musculaires/);
    const ligne = s.split('\n').find((l) => l.startsWith('Pectoraux'))!;
    expect(liste(ligne.replace(/\.$/, ''))).toEqual([...GROUPES_MUSCULAIRES]);
  });

  it('§2 : la correspondance nom écrit → groupe, ligne par ligne', () => {
    const rangs = lignes(section(/### Correspondance nom écrit/));
    const attendu = [
      ...CORRESPONDANCE_GROUPES.map(([d, g]) => [d, g.join(', ')]),
      ...Object.entries(NOMS_A_PLUSIEURS_GROUPES).map(([d, g]) => [d, g.join(', ')]),
    ];
    expect(rangs).toEqual(attendu);
  });

  it('§3 : les 40 planches du programme POWER', () =>
    relireTableau(/## 3\. POWER — mouvements du programme/, 'programme-power', 40));
  it('§4 : les 46 planches MASS', () => relireTableau(/## 4\. MASS/, 'mass', 46));
  it('§5 : les 46 remplaçants POWER', () =>
    relireTableau(/## 5\. POWER — bibliothèque des remplaçants/, 'remplacant-power', 46));

  it('§2 : le compte par groupe', () => {
    const rangs = lignes(section(/### Combien de fiches par groupe/));
    const c = compteParGroupe(FICHES);
    expect(rangs.map((r) => r[0])).toEqual([...GROUPES_MUSCULAIRES]);
    for (const [g = '', p, s, t] of rangs) {
      const k = c[g as (typeof GROUPES_MUSCULAIRES)[number]];
      expect([k.principal, k.secondaire, k.principal + k.secondaire], g).toEqual([
        Number(p),
        Number(s),
        Number(t),
      ]);
    }
  });

  it('§6 : lombaires et érecteurs du rachis dans Dos ET Abdos & tronc (Guillaume)', () => {
    expect(groupesDuMuscle('Lombaires (érecteurs du rachis)')).toEqual(['Dos', 'Abdos & tronc']);
    expect(groupesDuMuscle('Érecteurs du rachis')).toEqual(['Dos', 'Abdos & tronc']);
    const deadlift = parFichier.get('power12-deadlift.webp')!;
    expect(deadlift.groupesPrincipaux).toContain('Abdos & tronc');
  });
});

describe('bibliothèque des mouvements — règles', () => {
  it('132 fiches, une par planche, chaque fichier livré', () => {
    expect(FICHES).toHaveLength(132);
    expect(parFichier.size).toBe(132);
    for (const f of FICHES) expect(existsSync(join(RACINE, 'public', f.src)), f.src).toBe(true);
  });

  it('chaque muscle écrit mène à un groupe : aucun n’est deviné ni perdu', () => {
    for (const f of FICHES)
      for (const m of [...f.principaux, ...f.secondaires])
        expect(groupesDuMuscle(m).length, `${f.nom} : ${m}`).toBeGreaterThan(0);
    expect(groupesDuMuscle('Muscle inventé')).toEqual([]);
  });

  it('chaque fiche a au moins un groupe principal', () => {
    for (const f of FICHES) expect(f.groupesPrincipaux.length, f.nom).toBeGreaterThan(0);
  });

  it('toutes les entrées de la bibliothèque POWER sont là', () => {
    for (const e of BIBLIOTHEQUE_LIBRE_POWER) expect(parFichier.has(e.fichier), e.nom).toBe(true);
  });

  it('les erreurs à éviter : seulement les planches du programme POWER', () => {
    for (const f of FICHES)
      if (f.origine !== 'programme-power') expect(f.erreurs, f.nom).toEqual([]);
    expect(parFichier.get('power12-hip-thrust.webp')!.erreurs.length).toBeGreaterThan(0);
  });

  it('jamais de planche LADIES ni d’illustration importée', () => {
    for (const f of FICHES) {
      expect(f.src.startsWith('fiches/'), f.src).toBe(true);
      expect(f.fichier, f.src).not.toMatch(/femmes|perso|ladies/i);
    }
  });

  it('« Au programme de » : jours lus dans les programmes', () => {
    expect(parFichier.get('power12-hip-thrust.webp')!.auProgramme).toEqual([
      'POWER CYCLE 1 — le samedi',
    ]);
    // Le Speed Squat (vendredi) montre la planche du back squat : une carte.
    expect(parFichier.get('power12-back-squat.webp')!.auProgramme[0]).toBe(
      'POWER CYCLE 1 — le lundi et le vendredi',
    );
    expect(parFichier.get('power12-vertical-jump.webp')!.auProgramme).toEqual([
      'POWER CYCLE 1 — au combiné',
    ]);
    expect(parFichier.get('power12-glute-bridge-barre.webp')!.auProgramme).toEqual([
      'Remplaçant possible : Hip Thrust (POWER, fin de cycle)',
    ]);
    expect(parFichier.get('barbell-bench-press.webp')!.auProgramme).toEqual([
      'MASS FORCE — le lundi',
    ]);
  });
});

describe('bibliothèque des mouvements — filtres', () => {
  it('un groupe : principal d’abord, puis secondaire', () => {
    const r = filtrerBibliotheque(FICHES, { groupe: 'Fessiers', famille: null, recherche: '' });
    const roles = r.map((x) => x.role);
    expect(roles.indexOf('secondaire')).toBeGreaterThan(0);
    expect(roles.slice(roles.indexOf('secondaire'))).not.toContain('principal');
    expect(r.filter((x) => x.role === 'principal')).toHaveLength(
      compteParGroupe(FICHES).Fessiers.principal,
    );
  });

  it('famille : POWER ou MASS seulement', () => {
    const mass = filtrerBibliotheque(FICHES, { groupe: null, famille: 'mass', recherche: '' });
    expect(mass).toHaveLength(46);
    expect(mass.every((x) => x.fiche.famille === 'mass')).toBe(true);
  });

  it('recherche sans accents ni casse, sur le nom et les alias', () => {
    const r = filtrerBibliotheque(FICHES, {
      groupe: null,
      famille: null,
      recherche: 'DEVELOPPE incline',
    });
    expect(r.map((x) => x.fiche.nom)).toContain('Développé incliné Smith');
    const alias = filtrerBibliotheque(FICHES, {
      groupe: null,
      famille: null,
      recherche: 'bent over',
    });
    expect(alias.map((x) => x.fiche.nom)).toContain('Rowing buste penché');
  });
});
