/**
 * MASS CONGESTION à 4 ou 5 séances (`regles-mass-cinq-seances.md`, VALIDÉ le
 * 18 décembre, « go lot A »). Ce que ces tests gardent :
 * - les tableaux des §3 et §4 sont RELUS dans le .md, case par case (exercices
 *   retirés, séries, durées, semaine jour par jour) ;
 * - chaque semaine du §4 tient les règles du §2, et chaque règle tombe quand
 *   on l'enfreint ; les nombres de semaines possibles du .md sont recomptés ;
 * - la 2e séance = la séance complète moins son 2e groupe, abdos gardés ;
 * - une séance déplacée garde son tempo et nomme la séance, pas le jour ;
 * - à 4 séances, le module est celui d'origine À L'OBJET PRÈS ;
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
import { tempoDuJour } from '../../engine/tempo';
import { EMPTY_CONTEXT } from '../../engine/types';
import { joursDuProgramme } from '../contexteNutrition';
import { MODULES, moduleDuCycle } from '../registre';
import {
  ACCENTS_MASS4,
  QUESTIONS_MASS4,
  RETIRES_DE_LA_2E,
  SEMAINES_5,
  SEMAINE_4,
  accentDeLaSemaine,
  direLaSeance,
  formulesValides,
  groupesRetires,
  jourJoue,
  jourSource,
  joursDeLaSemaine,
  lignesDeLaCase,
  phraseDeLAccent,
  poserFormule,
  placesDeLaSemaine,
  semaineDesPlaces,
  reglesEnfreintes,
  semaineDEffet,
  semaineDe,
  titreDeLAccent,
  titreDeLaCase,
  type AccentMass4,
  type CaseSemaine,
  type SemaineMass4,
} from './cinqSeances';
import { EXERCICES_MASS4 } from './exercices';
import { MASS4, moduleMass4 } from './module';
import { JOURS_MASS4, SEMAINES_MASS4 } from './types';

const REGLES = readFileSync('regles-mass-cinq-seances.md', 'utf8');
const plat = (s: string) => s.replace(/\s+/g, ' ').replace(/’/g, "'");

/** Les lignes « accent » du tableau d'une section du .md (« ## 3. … »). */
function tableau(section: string): string[][] {
  const debut = REGLES.indexOf(`\n## ${section}`);
  expect(debut, section).toBeGreaterThan(-1);
  const fin = REGLES.indexOf('\n## ', debut + 1);
  const libelles = new Set<string>(ACCENTS_MASS4.map((a) => a.libelle));
  return REGLES.slice(debut, fin === -1 ? undefined : fin)
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    )
    .filter((c) => libelles.has(c[0] ?? ''));
}

const nom = (id: string) => EXERCICES_MASS4[id]?.nom ?? id;
const ABDOS = ['gainage-debout-valise', 'ab-wheel', 'roman-side-bench', 'releve-de-buste'];
const complete = (seance: AccentMass4): CaseSemaine => ({ seance, allegee: false });
const deuxieme = (seance: AccentMass4): CaseSemaine => ({ seance, allegee: true });
const mod = (accent: AccentMass4) => moduleMass4([{ depuisSemaine: 1, accent }]);

/** Toutes les semaines à 5 séances d'un accent qui tiennent les règles. */
function semainesPossibles(accent: AccentMass4): SemaineMass4[] {
  const autres = ACCENTS_MASS4.map((a) => a.id).filter((id) => id !== accent);
  const out: SemaineMass4[] = [];
  const permutations = (l: AccentMass4[]): AccentMass4[][] =>
    l.length <= 1
      ? [l]
      : l.flatMap((x, i) => permutations(l.filter((_, j) => j !== i)).map((r) => [x, ...r]));
  for (const second of [3, 4]) {
    const libres = [1, 2, 3, 4, 5, 6].filter((j) => j !== second);
    for (let a = 0; a < libres.length; a++)
      for (let b = a + 1; b < libres.length; b++)
        for (let c = b + 1; c < libres.length; c++)
          for (const ordre of permutations(autres)) {
            const s: (CaseSemaine | null)[] = [
              complete(accent),
              null,
              null,
              null,
              null,
              null,
              null,
            ];
            s[second] = deuxieme(accent);
            [libres[a]!, libres[b]!, libres[c]!].forEach(
              (jour, i) => (s[jour] = complete(ordre[i]!)),
            );
            if (reglesEnfreintes(s).length === 0) out.push(s);
          }
  }
  return out;
}

describe('§2 — les règles d’une semaine', () => {
  it('le .md est VALIDÉ, plus un brouillon', () => {
    expect(REGLES).toMatch(/VALIDÉ/);
    expect(REGLES).not.toMatch(/RIEN à coder avant validation/);
  });

  it('la semaine à 4 séances et les quatre semaines du §4 tiennent toutes les règles', () => {
    expect(reglesEnfreintes(SEMAINE_4)).toEqual([]);
    for (const { id, libelle } of ACCENTS_MASS4) {
      expect(reglesEnfreintes(SEMAINES_5[id]), libelle).toEqual([]);
    }
  });

  it('règle 1 : deux jours ENTRE les deux séances, la semaine tourne', () => {
    // Lundi → mercredi : un seul jour entre.
    const s = [complete('dos'), null, deuxieme('dos'), null, null, null, null];
    expect(reglesEnfreintes(s)).toContain('deux-jours-entre');
    // Lundi → samedi : un seul jour avant le lundi suivant.
    const u = [complete('dos'), null, null, null, null, deuxieme('dos'), null];
    expect(reglesEnfreintes(u)).toContain('deux-jours-entre');
    // Lundi → jeudi et lundi → vendredi passent.
    for (const second of [3, 4]) {
      const v: (CaseSemaine | null)[] = [complete('dos'), null, null, null, null, null, null];
      v[second] = deuxieme('dos');
      expect(reglesEnfreintes(v)).toEqual([]);
    }
  });

  it('règle 2 : complète le lundi, la 2e le jeudi ou le vendredi', () => {
    // La première version : mardi puis vendredi.
    const mardi = [null, complete('dos'), null, null, deuxieme('dos'), null, null];
    expect(reglesEnfreintes(mardi)).toEqual(['lundi-puis-jeudi-ou-vendredi']);
    // La 2e le lundi, la complète le vendredi : à l'envers.
    const envers = [deuxieme('dos'), null, null, null, complete('dos'), null, null];
    expect(reglesEnfreintes(envers)).toEqual(['lundi-puis-jeudi-ou-vendredi']);
    // Deux séances complètes.
    const deux = [complete('dos'), null, null, null, complete('dos'), null, null];
    expect(reglesEnfreintes(deux)).toEqual(['lundi-puis-jeudi-ou-vendredi']);
  });

  it('règle 3 : Épaules et Pecs jamais deux jours de suite, dimanche → lundi compris', () => {
    const colles = [complete('epaules'), complete('pecs'), null, null, null, null, null];
    expect(reglesEnfreintes(colles)).toEqual(['epaules-pecs']);
    const tourne = [complete('epaules'), null, null, null, null, null, complete('pecs')];
    expect(reglesEnfreintes(tourne)).toEqual(['epaules-pecs']);
    // La 2e séance compte aussi ; un jour de repos entre les deux suffit.
    const allegee = [null, null, null, deuxieme('epaules'), complete('pecs'), null, null];
    expect(reglesEnfreintes(allegee)).toContain('epaules-pecs');
    const repos = [complete('epaules'), null, complete('pecs'), null, null, null, null];
    expect(reglesEnfreintes(repos)).toEqual([]);
  });

  it('règle 5 : la Barre au front jamais deux jours de suite — la 2e séance ne l’a plus', () => {
    const ids = (c: CaseSemaine) => lignesDeLaCase(c).map((l) => l.exerciceId);
    const communs = ids(complete('epaules')).filter((e) => ids(complete('jambes')).includes(e));
    expect(communs).toEqual(['barre-au-front']);
    const colles = [complete('jambes'), complete('epaules'), null, null, null, null, null];
    expect(reglesEnfreintes(colles)).toEqual(['meme-exercice']);
    const sansLaBarre = [null, null, null, deuxieme('jambes'), complete('epaules'), null, null];
    expect(reglesEnfreintes(sansLaBarre)).toEqual([]);
  });

  it('les nombres de semaines possibles sont ceux du .md', () => {
    const n = Object.fromEntries(ACCENTS_MASS4.map((a) => [a.id, semainesPossibles(a.id).length]));
    expect(n).toEqual({ epaules: 12, dos: 52, pecs: 12, jambes: 48 });
    expect(plat(REGLES)).toContain(
      "12 semaines possibles sous l'accent Épaules, 52 sous Dos, 12 sous Pecs, 48 sous Jambes",
    );
  });

  it('l’autre lecture de la règle 3 (« deux séances qui se suivent ») : 2 semaines sous Épaules, aucune sous Pecs', () => {
    const seSuivent = (s: SemaineMass4) => {
      const seances = s.filter((c): c is CaseSemaine => c !== null).map((c) => c.seance);
      return seances.some((a, i) => {
        const b = seances[(i + 1) % seances.length]!;
        return (a === 'epaules' && b === 'pecs') || (a === 'pecs' && b === 'epaules');
      });
    };
    const restantes = (id: AccentMass4) => semainesPossibles(id).filter((s) => !seSuivent(s));
    expect(restantes('epaules')).toHaveLength(2);
    // Cinq jours d'affilée : lundi → vendredi, ou jeudi → lundi.
    for (const s of restantes('epaules')) {
      const repos = s.flatMap((c, j) => (c === null ? [j] : []));
      expect((repos[1]! - repos[0]! + 7) % 7 === 1 || (repos[0]! - repos[1]! + 7) % 7 === 1).toBe(
        true,
      );
    }
    expect(restantes('pecs')).toHaveLength(0);
    expect(plat(REGLES)).toContain(
      "il ne resterait que deux semaines sous Épaules, à cinq jours d'affilée, et aucune sous Pecs",
    );
  });

  it('sous Épaules et sous Pecs, la forme du §4 n’admet qu’UNE répartition', () => {
    const forme = (s: SemaineMass4) => s.map((c) => (c === null ? '-' : 'x')).join('');
    for (const id of ['epaules', 'pecs'] as const) {
      const memes = semainesPossibles(id).filter((s) => forme(s) === forme(SEMAINES_5[id]));
      expect(memes).toEqual([SEMAINES_5[id]]);
    }
  });
});

describe('§3 — la 2e séance', () => {
  it('le tableau du .md, case par case : séance, exercices retirés, séries, durées', () => {
    const lignes = tableau('3. ');
    expect(lignes.map((l) => l[0])).toEqual(ACCENTS_MASS4.map((a) => a.libelle));
    for (const [libelle, seance, retires, series, duree] of lignes) {
      const accent = ACCENTS_MASS4.find((a) => a.libelle === libelle)!.id;
      expect(titreDeLAccent(accent), libelle).toBe(seance);
      const attendus = RETIRES_DE_LA_2E[accent].map(nom).join(', ');
      expect(retires, libelle).toBe(attendus === '' ? '—' : attendus);
      const compte = (c: CaseSemaine) => lignesDeLaCase(c).reduce((n, l) => n + l.series, 0);
      expect(series, libelle).toBe(`${compte(complete(accent))} → ${compte(deuxieme(accent))}`);
      const m = mod(accent);
      const jours = SEMAINES_5[accent].flatMap((c, j) => (c?.seance === accent ? [j] : []));
      const [un, deux] = jours.map((j) => m.getSession(1, j as DayIndex, EMPTY_CONTEXT)!);
      expect(duree, libelle).toBe(
        `${un!.durationLabel} → ${deux!.durationLabel}`.replace(/ min →/, ' →'),
      );
    }
  });

  it('retiré : des exercices de la séance, jamais un abdo ; gardé : tout le reste, dans l’ordre', () => {
    for (const { id, libelle } of ACCENTS_MASS4) {
      const toutes = lignesDeLaCase(complete(id));
      const gardees = lignesDeLaCase(deuxieme(id));
      for (const r of RETIRES_DE_LA_2E[id]) {
        expect(
          toutes.map((l) => l.exerciceId),
          `${libelle} : ${r}`,
        ).toContain(r);
        expect(ABDOS).not.toContain(r);
      }
      expect(gardees).toEqual(toutes.filter((l) => !RETIRES_DE_LA_2E[id].includes(l.exerciceId)));
      // Les abdos de la séance y sont toujours.
      const abdos = toutes.filter((l) => ABDOS.includes(l.exerciceId));
      expect(abdos.length, libelle).toBe(1);
      expect(gardees).toContain(abdos[0]);
      // Aucun superset coupé en deux.
      const supersets = new Set(gardees.flatMap((l) => (l.superset ? [l.superset] : [])));
      for (const s of supersets) {
        expect(gardees.filter((l) => l.superset === s).length, `${libelle} ${s}`).toBe(
          toutes.filter((l) => l.superset === s).length,
        );
      }
    }
    // Le Dos n'a pas de 2e groupe : sa 2e séance est la même.
    expect(lignesDeLaCase(deuxieme('dos'))).toEqual(lignesDeLaCase(complete('dos')));
    expect(groupesRetires('dos')).toEqual([]);
    expect(groupesRetires('epaules')).toEqual(['triceps', 'biceps']);
  });

  it('la 2e séance, dans le module : le titre court, les exercices gardés À L’IDENTIQUE', () => {
    for (const { id, libelle } of ACCENTS_MASS4) {
      for (const week of SEMAINES_MASS4) {
        const origine = MASS4.getSession(week, jourSource(id), EMPTY_CONTEXT)!;
        const deux = mod(id).getSession(week, 4, EMPTY_CONTEXT)!;
        expect(deux.title).toBe(`${libelle} · 2e de la semaine`);
        expect(plat(REGLES)).toContain(deux.title);
        const gardes = origine.exercises.filter((e) => !RETIRES_DE_LA_2E[id].includes(e.id));
        // Séries, technique, repos, consignes : rien ne change (aucun exercice
        // gardé n'a de réglage qui dépende du jour).
        expect(deux.exercises).toEqual(gardes);
        expect(deux.plannedMin).toBeLessThanOrEqual(origine.plannedMin!);
      }
    }
  });
});

describe('§4 — la semaine à 5 séances', () => {
  it('le tableau du .md, case par case : chaque jour, et la durée de la semaine', () => {
    const lignes = tableau('4. ');
    expect(lignes.map((l) => l[0])).toEqual(ACCENTS_MASS4.map((a) => a.libelle));
    for (const [libelle, ...cases] of lignes) {
      const accent = ACCENTS_MASS4.find((a) => a.libelle === libelle)!.id;
      const m = mod(accent);
      let minutes = 0;
      for (let jour = 0; jour < 7; jour++) {
        const s = m.getSession(1, jour as DayIndex, EMPTY_CONTEXT);
        expect(cases[jour], `${libelle}, jour ${jour}`).toBe(s?.title ?? 'repos');
        expect(s?.day ?? jour).toBe(jour);
        minutes += s?.plannedMin ?? 0;
      }
      expect(cases[7], libelle).toBe(`≈ ${minutes} min`);
      expect(m.joursDeLaSemaine(1)).toEqual(joursDeLaSemaine(semaineDe(accent)));
      expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 2, 4, 5]);
      expect(semaineDe(accent).map((c) => (c === null ? 'repos' : titreDeLaCase(c)))).toEqual(
        cases.slice(0, 7),
      );
    }
    const base = JOURS_MASS4.reduce<number>(
      (n, j) => n + MASS4.getSession(1, j, EMPTY_CONTEXT)!.plannedMin!,
      0,
    );
    expect(plat(REGLES)).toContain(`À 4 séances la semaine fait ≈ ${base} min`);
  });

  it('chaque séance complète, déplacée, est celle du programme (au jour et aux réglages du jour près)', () => {
    for (const { id } of ACCENTS_MASS4) {
      const m = mod(id);
      for (const week of SEMAINES_MASS4) {
        for (const jour of [0, 1, 2, 5] as DayIndex[]) {
          const joue = jourJoue(semaineDe(id), jour)!;
          expect(joue.allegee).toBe(false);
          const origine = MASS4.getSession(week, joue.source, EMPTY_CONTEXT)!;
          const ici = m.getSession(week, jour, EMPTY_CONTEXT)!;
          expect(ici.title).toBe(origine.title);
          expect(ici.plannedMin).toBe(origine.plannedMin);
          const sansReglages = (s: typeof ici) =>
            s.exercises.map(({ def, ...e }) => {
              const { tempo: _t, intent: _i, consignesEnAvant: _c, ...reste } = def;
              return { ...e, def: reste };
            });
          expect(sansReglages(ici)).toEqual(sansReglages(origine));
        }
        expect(m.getSession(week, 3, EMPTY_CONTEXT)).toBeNull();
        expect(m.getSession(week, 6, EMPTY_CONTEXT)).toBeNull();
      }
      expect(m.joursDeLaSemaine(0)).toEqual([]);
      expect(m.getSession(9, 0, EMPTY_CONTEXT)).toBeNull();
      expect(m.id).toBe('mass4');
    }
  });

  it('la Barre au front garde le tempo de SA séance, quel que soit le jour', () => {
    const tempo = (accent: AccentMass4, jour: DayIndex) => {
      const s = mod(accent).getSession(1, jour, EMPTY_CONTEXT)!;
      const ex = s.exercises.find((e) => e.id === 'barre-au-front')!;
      return tempoDuJour(ex.def.tempo, 1, jour);
    };
    // Accent Jambes : les Jambes le lundi (2 s), les Épaules le samedi (3 s).
    expect(tempo('jambes', 0)).toBe('Descente 2 s');
    expect(tempo('jambes', 5)).toBe('Descente 3 s');
    // Accent Pecs : les Épaules le mercredi, un jour où le programme n'a rien.
    expect(tempo('pecs', 2)).toBe('Descente 3 s');
    expect(tempo('pecs', 5)).toBe('Descente 2 s');
    // À 4 séances : comme toujours.
    const origine = (jour: DayIndex) =>
      tempoDuJour(
        MASS4.getSession(1, jour, EMPTY_CONTEXT)!.exercises.find((e) => e.id === 'barre-au-front')!
          .def.tempo,
        1,
        jour,
      );
    expect([origine(0), origine(5)]).toEqual(['Descente 3 s', 'Descente 2 s']);
  });

  it('sa consigne nomme la séance, plus le jour — à 5 séances seulement', () => {
    const attendue =
      'Descente 3 s en superset de la séance Épaules, 2 s en superset de la séance Jambes.';
    expect(plat(REGLES)).toContain(plat(attendue));
    const consigne = EXERCICES_MASS4['barre-au-front']!.consigne!;
    expect(consigne).toMatch(/du lundi.*du samedi/);
    expect(direLaSeance(consigne)).toBe(attendue);
    for (const { id } of ACCENTS_MASS4) {
      for (const jour of joursDeLaSemaine(semaineDe(id))) {
        for (const ex of mod(id).getSession(1, jour, EMPTY_CONTEXT)!.exercises) {
          const textes = [ex.def.intent ?? '', ...(ex.def.consignesEnAvant ?? [])].join(' ');
          expect(textes, `${id} ${jour} ${ex.id}`).not.toMatch(
            /lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/,
          );
          if (ex.id === 'barre-au-front') {
            expect(ex.def.intent).toBe(attendue);
            expect(ex.def.consignesEnAvant).toContain(attendue);
          }
        }
      }
    }
    // À 4 séances, le texte du document ne bouge pas.
    const lundi = MASS4.getSession(1, 0, EMPTY_CONTEXT)!;
    expect(lundi.exercises.find((e) => e.id === 'barre-au-front')!.def.intent).toBe(consigne);
  });

  it('ce que dit chaque groupe', () => {
    expect(phraseDeLAccent('epaules')).toBe(
      'Lundi : la séance complète. Vendredi : la même, sans les triceps ni les biceps.',
    );
    expect(phraseDeLAccent('pecs')).toBe(
      'Lundi : la séance complète. Vendredi : la même, sans les biceps.',
    );
    expect(phraseDeLAccent('jambes')).toBe(
      'Lundi : la séance complète. Vendredi : la même, sans les triceps.',
    );
    expect(phraseDeLAccent('dos')).toBe('Lundi et vendredi : la même séance.');
    // §7 : la 2e séance placée le jeudi — la carte suit la semaine de la personne.
    const jeudi = { ...placesDeLaSemaine(semaineDe('dos')), deuxieme: 3 as DayIndex };
    expect(reglesEnfreintes(semaineDesPlaces('dos', jeudi)!)).toEqual([]);
    expect(phraseDeLAccent('dos', jeudi)).toBe('Lundi et jeudi : la même séance.');
    // Des jours illisibles : la semaine proposée, jamais une phrase cassée.
    expect(phraseDeLAccent('dos', { dos: 0 as DayIndex })).toBe(
      'Lundi et vendredi : la même séance.',
    );
    expect(plat(REGLES)).toContain(plat(phraseDeLAccent('epaules')));
    expect(plat(REGLES)).toContain(plat(phraseDeLAccent('dos')));
    expect(titreDeLaCase(complete('pecs'))).toBe('Pecs, biceps');
  });
});

describe('§5 — le choix', () => {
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

  it('en cours de cycle : les semaines d’avant gardent la semaine du programme', () => {
    const m = moduleMass4([{ depuisSemaine: 3, accent: 'jambes' }]);
    expect(SEMAINES_MASS4.map((w) => m.joursDeLaSemaine(w))).toEqual([
      [0, 1, 3, 5],
      [0, 1, 3, 5],
      [0, 1, 2, 4, 5],
      [0, 1, 2, 4, 5],
    ]);
    for (const day of [0, 1, 2, 3, 4, 5, 6] as DayIndex[]) {
      // Semaine 2 : la séance d'origine, à l'objet près du contenu.
      expect(m.getSession(2, day, EMPTY_CONTEXT)).toEqual(MASS4.getSession(2, day, EMPTY_CONTEXT));
    }
    expect(m.getSession(2, 0, EMPTY_CONTEXT)!.title).toBe('Épaules, triceps, biceps');
    expect(m.getSession(3, 0, EMPTY_CONTEXT)!.title).toBe('Jambes, triceps');
  });

  it('un même choix rend le même module (les écrans ne se rechargent pas pour rien)', () => {
    const a = moduleMass4([{ depuisSemaine: 1, accent: 'dos' }]);
    expect(moduleMass4([{ depuisSemaine: 1, accent: 'dos' }])).toBe(a);
    expect(moduleMass4([{ depuisSemaine: 2, accent: 'dos' }])).not.toBe(a);
  });

  it('le calendrier : vingt dates, lundi, mardi, mercredi, vendredi, samedi', () => {
    const debut = '2026-12-07';
    expect(schedule(debut, MASS4)).toHaveLength(16);
    const apres = schedule(debut, moduleMass4([{ depuisSemaine: 1, accent: 'epaules' }]));
    expect(apres).toHaveLength(20);
    expect(apres.filter((x) => x.week === 1).map((x) => x.date)).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-11',
      '2026-12-12',
    ]);
    // Dans l'ordre des jours.
    expect(apres.map((x) => x.date)).toEqual([...apres.map((x) => x.date)].sort());
  });
});

describe('§6 — ailleurs', () => {
  it('la nutrition voit cinq jours d’entraînement, et quatre sans accent', () => {
    expect(joursDuProgramme('mass', { programmeId: 'mass4' }, '')).toEqual([0, 1, 3, 5]);
    expect(
      joursDuProgramme(
        'mass',
        { programmeId: 'mass4', mass4: { formules: [{ depuisSemaine: 1, accent: 'dos' }] } },
        '',
      ),
    ).toEqual([0, 1, 2, 4, 5]);
    // Un choix posé pour plus tard compte déjà : c'est la semaine type à venir.
    expect(
      joursDuProgramme(
        'mass',
        { programmeId: 'mass4', mass4: { formules: [{ depuisSemaine: 3, accent: 'pecs' }] } },
        '',
      ),
    ).toEqual([0, 1, 2, 4, 5]);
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
