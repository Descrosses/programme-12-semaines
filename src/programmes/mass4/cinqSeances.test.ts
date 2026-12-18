/**
 * MASS CONGESTION à 4 ou 5 séances (`regles-mass-cinq-seances.md`, VALIDÉ le
 * 18 décembre, « go 5 séances »). Ce que ces tests gardent :
 * - le tableau du §2 est RELU dans le .md, case par case (jour, séance, écarts) ;
 * - les trois règles tiennent pour chaque accent, calculées sur les séances ;
 * - à 4 séances, le module est celui d'origine À L'OBJET PRÈS ;
 * - la séance répétée est la même, exercice pour exercice ; les quatre
 *   séances d'origine ne bougent ni de jour ni de contenu ;
 * - un changement en cours de cycle vaut à partir de la semaine suivante ;
 * - TOUT lecteur du calendrier passe par `moduleDuCycle` ;
 * - la nutrition voit cinq jours d'entraînement.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { programmeParId } from '../../data/catalogue';
import type { DayIndex } from '../../data/types';
import { schedule } from '../../engine/calendar';
import { EMPTY_CONTEXT } from '../../engine/types';
import { joursDuProgramme } from '../contexteNutrition';
import { MODULES, moduleDuCycle } from '../registre';
import {
  ACCENTS_MASS4,
  QUESTIONS_MASS4,
  SUFFIXE_REPETEE,
  accentDeLaSemaine,
  ecartsHeures,
  formulesValides,
  jourJoue,
  jourRepete,
  jourSource,
  joursAvecAccent,
  nomDuJour,
  poserFormule,
  semaineDEffet,
  semaineEnMots,
  titreDeLAccent,
  type AccentMass4,
} from './cinqSeances';
import { MASS4, moduleMass4 } from './module';
import { SEANCES_MASS4 } from './seances';
import { JOURS_MASS4, SEMAINES_MASS4 } from './types';

const REGLES = readFileSync('regles-mass-cinq-seances.md', 'utf8');
const plat = (s: string) => s.replace(/\s+/g, ' ').replace(/’/g, "'");

/** Les lignes d'un tableau du .md dont la 1re case est l'un des libellés. */
function lignesDuTableau(): string[][] {
  const libelles = new Set<string>(ACCENTS_MASS4.map((a) => a.libelle));
  return REGLES.split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    )
    .filter((c) => libelles.has(c[0] ?? ''));
}

const ids = (jour: number) =>
  SEANCES_MASS4.find((s) => s.jour === jour)?.lignes.map((l) => l.exerciceId) ?? [];

describe('§2 — où va la séance répétée', () => {
  it('le .md est VALIDÉ, plus un brouillon', () => {
    expect(REGLES).toMatch(/VALIDÉ/);
    expect(REGLES).not.toMatch(/RIEN à coder avant validation/);
  });

  it('le tableau du .md, case par case : séance, jour, écarts', () => {
    const lignes = lignesDuTableau();
    expect(lignes.map((l) => l[0])).toEqual(ACCENTS_MASS4.map((a) => a.libelle));
    for (const [libelle, seance, jour, ecarts] of lignes) {
      const accent = ACCENTS_MASS4.find((a) => a.libelle === libelle)!.id;
      expect(titreDeLAccent(accent), libelle).toBe(seance);
      const repete = jourRepete(accent);
      expect(repete, libelle).not.toBeNull();
      expect(nomDuJour(repete!), libelle).toBe(jour!.toLowerCase());
      const [a, b] = ecartsHeures(accent)!;
      expect(`${String(a)} h puis ${String(b)} h`, libelle).toBe(ecarts);
    }
  });

  it('les quatre jours attendus (figés : un chiffre qui bouge se voit ici)', () => {
    const jours = Object.fromEntries(ACCENTS_MASS4.map((a) => [a.id, jourRepete(a.id)]));
    expect(jours).toEqual({ epaules: 2, dos: 4, pecs: 6, jambes: 2 });
  });

  for (const { id, libelle } of ACCENTS_MASS4) {
    it(`${libelle} : une séance différente avant ET après, jamais le même exercice deux jours de suite`, () => {
      const repete = jourRepete(id)!;
      const source = jourSource(id);
      const jours = joursAvecAccent(id);
      expect(jours).toHaveLength(5);
      expect(JOURS_MASS4).not.toContain(repete);
      // Règle 1 : la séance jouée juste avant et juste après (la semaine tourne).
      const i = jours.indexOf(repete);
      const avant = jours[(i + jours.length - 1) % jours.length]!;
      const apres = jours[(i + 1) % jours.length]!;
      expect(jourJoue(id, avant)!.source).not.toBe(source);
      expect(jourJoue(id, apres)!.source).not.toBe(source);
      // Règle 2 : la veille et le lendemain (jours du calendrier).
      for (const voisin of [(repete + 6) % 7, (repete + 1) % 7]) {
        const joue = jourJoue(id, voisin as DayIndex);
        if (joue === null) continue;
        const communs = ids(joue.source).filter((e) => ids(source).includes(e));
        expect(communs, `${libelle}, ${nomDuJour(voisin)}`).toEqual([]);
      }
    });
  }

  it('sans la règle 2, Épaules pouvait tomber le vendredi : la barre au front y est', () => {
    // La raison d'être de la règle : lundi et samedi partagent un exercice.
    expect(ids(0).filter((e) => ids(5).includes(e)).length).toBeGreaterThan(0);
    expect(jourRepete('epaules')).not.toBe(4);
  });

  it('la semaine en mots', () => {
    expect(semaineEnMots(null)).toBe('lundi, mardi, jeudi, samedi');
    expect(semaineEnMots('epaules')).toBe('lundi, mardi, mercredi, jeudi, samedi');
    expect(semaineEnMots('pecs')).toBe('lundi, mardi, jeudi, samedi, dimanche');
  });
});

describe('§3 — le choix', () => {
  it('les deux questions sont celles du .md, mot pour mot', () => {
    expect(plat(REGLES)).toContain(plat(QUESTIONS_MASS4.seances));
    expect(plat(REGLES)).toContain(plat(QUESTIONS_MASS4.accent));
    expect(plat(REGLES)).toContain(ACCENTS_MASS4.map((a) => a.libelle).join(' / '));
  });

  it('cycle vierge : la semaine 1 ; sinon la semaine SUIVANTE ; plus rien après la dernière', () => {
    const e = (vierge: boolean, cal: number | null, der: number | null) =>
      semaineDEffet({ vierge, semaineCalendaire: cal, derniereSemaineCommencee: der });
    expect(e(true, null, null)).toBe(1);
    expect(e(true, 3, null)).toBe(1);
    expect(e(false, 1, 1)).toBe(2);
    expect(e(false, 2, 1)).toBe(3);
    // Une séance faite en avance : sa semaine ne change pas de forme.
    expect(e(false, 1, 2)).toBe(3);
    expect(e(false, 3, 3)).toBe(4);
    expect(e(false, 4, 4)).toBeNull();
    expect(e(false, 4, 2)).toBeNull();
  });

  it('une formule vaut à partir de sa semaine ; ce qui précède ne bouge pas', () => {
    const f = poserFormule(undefined, 3, 'dos');
    expect(f).toEqual([{ depuisSemaine: 3, accent: 'dos' }]);
    expect([1, 2, 3, 4].map((w) => accentDeLaSemaine(f, w))).toEqual([null, null, 'dos', 'dos']);
    // Changer d'avis pour la même semaine remplace, sans doublon.
    const g = poserFormule(f, 3, 'pecs');
    expect(g).toEqual([{ depuisSemaine: 3, accent: 'pecs' }]);
    // Revenir à 4 séances à partir de la semaine 4 : la semaine 3 garde ses 5.
    const h = poserFormule(g, 4, null);
    expect([1, 2, 3, 4].map((w) => accentDeLaSemaine(h, w))).toEqual([null, null, 'pecs', null]);
    // Un choix qui ne change rien n'ajoute aucune ligne.
    expect(poserFormule(undefined, 1, null)).toEqual([]);
    expect(poserFormule(h, 4, null)).toEqual(h);
  });

  it('une liste abîmée (sauvegarde) : seules les lignes valides sont gardées', () => {
    expect(formulesValides(undefined)).toEqual([]);
    expect(formulesValides('x')).toEqual([]);
    expect(
      formulesValides([
        { depuisSemaine: 2, accent: 'dos' },
        { depuisSemaine: 9, accent: 'dos' },
        { depuisSemaine: 1, accent: 'mollets' },
        null,
        { depuisSemaine: 3, accent: null },
      ]),
    ).toEqual([
      { depuisSemaine: 2, accent: 'dos' },
      { depuisSemaine: 3, accent: null },
    ]);
  });
});

describe('le module de MASS CONGESTION, à la forme du cycle', () => {
  it('à 4 séances, c’est le module d’origine À L’OBJET PRÈS', () => {
    expect(moduleMass4(undefined)).toBe(MASS4);
    expect(moduleMass4([])).toBe(MASS4);
    expect(moduleMass4([{ depuisSemaine: 1, accent: null }])).toBe(MASS4);
    expect(moduleDuCycle({ programmeId: 'mass4' })).toBe(MASS4);
    expect(moduleDuCycle({ programmeId: 'mass4', mass4: { formules: [] } })).toBe(MASS4);
  });

  it('les autres programmes ignorent le champ', () => {
    for (const m of MODULES.filter((x) => x.id !== 'mass4')) {
      const cycle = {
        programmeId: m.id,
        mass4: { formules: [{ depuisSemaine: 1, accent: 'dos' as AccentMass4 }] },
      };
      expect(moduleDuCycle(cycle)).toBe(m);
    }
  });

  for (const { id, libelle } of ACCENTS_MASS4) {
    it(`${libelle} : cinq jours, la séance répétée est la même, les quatre autres ne bougent pas`, () => {
      const m = moduleMass4([{ depuisSemaine: 1, accent: id }]);
      const repete = jourRepete(id)!;
      for (const week of SEMAINES_MASS4) {
        expect(m.joursDeLaSemaine(week)).toEqual(joursAvecAccent(id));
        for (const day of JOURS_MASS4) {
          expect(m.getSession(week, day, EMPTY_CONTEXT)).toEqual(
            MASS4.getSession(week, day, EMPTY_CONTEXT),
          );
        }
        const origine = MASS4.getSession(week, jourSource(id), EMPTY_CONTEXT)!;
        const copie = m.getSession(week, repete, EMPTY_CONTEXT)!;
        expect(copie.day).toBe(repete);
        expect(copie.title).toBe(`${origine.title}${SUFFIXE_REPETEE}`);
        // Tout le reste, à l'identique : exercices, séries, technique, durée.
        expect({ ...copie, day: origine.day, title: origine.title }).toEqual(origine);
      }
      expect(m.joursDeLaSemaine(0)).toEqual([]);
      expect(m.getSession(9, repete, EMPTY_CONTEXT)).toBeNull();
      expect(m.id).toBe('mass4');
    });
  }

  it('en cours de cycle : les semaines d’avant gardent quatre séances', () => {
    const m = moduleMass4([{ depuisSemaine: 3, accent: 'epaules' }]);
    expect(SEMAINES_MASS4.map((w) => m.joursDeLaSemaine(w).length)).toEqual([4, 4, 5, 5]);
    expect(m.getSession(2, 2, EMPTY_CONTEXT)).toBeNull();
    expect(m.getSession(3, 2, EMPTY_CONTEXT)).not.toBeNull();
  });

  it('un même choix rend le même module (les écrans ne se rechargent pas pour rien)', () => {
    const a = moduleMass4([{ depuisSemaine: 1, accent: 'dos' }]);
    expect(moduleMass4([{ depuisSemaine: 1, accent: 'dos' }])).toBe(a);
    expect(moduleMass4([{ depuisSemaine: 2, accent: 'dos' }])).not.toBe(a);
  });

  it('le calendrier : les seize dates d’origine ne bougent pas, quatre s’ajoutent', () => {
    const debut = '2026-12-07';
    const avant = schedule(debut, MASS4);
    const apres = schedule(debut, moduleMass4([{ depuisSemaine: 1, accent: 'epaules' }]));
    expect(avant).toHaveLength(16);
    expect(apres).toHaveLength(20);
    for (const s of avant) {
      expect(apres.find((x) => x.week === s.week && x.day === s.day)?.date).toBe(s.date);
    }
    // La 5e séance de la semaine 1 : le mercredi 9 décembre.
    expect(apres.find((x) => x.week === 1 && x.day === 2)?.date).toBe('2026-12-09');
    // Dans l'ordre des jours.
    expect(apres.map((x) => x.date)).toEqual([...apres.map((x) => x.date)].sort());
  });
});

describe('§4 — ailleurs', () => {
  it('la nutrition voit cinq jours d’entraînement, et quatre sans accent', () => {
    expect(joursDuProgramme('mass', { programmeId: 'mass4' }, '')).toEqual([0, 1, 3, 5]);
    expect(
      joursDuProgramme(
        'mass',
        { programmeId: 'mass4', mass4: { formules: [{ depuisSemaine: 1, accent: 'dos' }] } },
        '',
      ),
    ).toEqual([0, 1, 3, 4, 5]);
    // Un choix posé pour plus tard compte déjà : c'est la semaine type à venir.
    expect(
      joursDuProgramme(
        'mass',
        { programmeId: 'mass4', mass4: { formules: [{ depuisSemaine: 3, accent: 'pecs' }] } },
        '',
      ),
    ).toEqual([0, 1, 3, 5, 6]);
  });

  it('le catalogue dit « quatre ou cinq séances »', () => {
    const mass4 = programmeParId('mass4')!;
    expect(JSON.stringify(mass4)).toMatch(/quatre ou cinq séances par semaine/i);
    expect(JSON.stringify(mass4)).not.toMatch(/, quatre séances par semaine/);
  });

  it('TOUT lecteur du calendrier d’un cycle passe par `moduleDuCycle`', () => {
    /* `modulePourCycle(programmeId)` ne connaît pas la forme du cycle : la 5e
       séance existerait sur un écran et pas sur l'autre. Deux exceptions,
       qui ne lisent pas le calendrier : le registre lui-même, et les NOMS
       d'exercices du Progrès (les mêmes à 4 ou 5 séances). */
    const permis = new Set(['src/programmes/registre.ts', 'src/state/progresCommun.ts']);
    const fautifs: string[] = [];
    const visite = (dossier: string) => {
      for (const nom of readdirSync(dossier)) {
        const chemin = join(dossier, nom);
        if (statSync(chemin).isDirectory()) visite(chemin);
        else if (/\.tsx?$/.test(nom) && !/\.test\.tsx?$/.test(nom)) {
          if (permis.has(chemin.replace(/\\/g, '/'))) continue;
          if (/\bmodulePourCycle\(/.test(readFileSync(chemin, 'utf8'))) fautifs.push(chemin);
        }
      }
    };
    visite('src');
    expect(fautifs).toEqual([]);
  });
});
