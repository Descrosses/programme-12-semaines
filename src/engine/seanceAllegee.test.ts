/**
 * La séance allégée (`regles-seance-allegee.md`, VALIDÉ le 5 décembre,
 * variante B) : UN bloc ouvert, celui en cours ; les autres sur une ligne.
 *
 * Ce que ces tests figent : quel bloc est « en cours », ce qu'une ligne
 * repliée dit, quand l'échauffement se replie — sur les VRAIES séances des
 * programmes, pas sur des séances inventées.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { DayIndex } from '../data/types';
import { moduleParId } from '../programmes/registre';
import {
  avancementDuBloc,
  blocEnCours,
  blocOuvert,
  echauffementReplie,
  explosifsEnAttente,
  idDuBloc,
  ligneRepliee,
} from './seanceAllegee';
import { groupSupersets, type Bloc } from './superset';
import { EMPTY_CONTEXT } from './types';

const blocsDe = (programme: string, semaine: number, jour: DayIndex): Bloc[] =>
  groupSupersets(moduleParId(programme)!.getSession(semaine, jour, EMPTY_CONTEXT)!.exercises);

/** `n` séries validées sur un exercice, rangs 0 à n − 1. */
const series = (n: number) => Array.from({ length: n }, (_, setIndex) => ({ setIndex }));

const lundi = blocsDe('power12', 1, 0);
const ids = lundi.map(idDuBloc);
const fini = (bloc: Bloc) =>
  Object.fromEntries(
    (bloc.kind === 'circuit' ? bloc.exs : [bloc.ex]).map((ex) => [ex.id, series(ex.sets)]),
  );

describe('le bloc en cours (§2)', () => {
  it('POWER S1 lundi : six blocs, dans l’ordre de la séance', () => {
    expect(ids).toEqual([
      'pogo-jumps',
      'box-jump',
      'back-squat',
      'bulgarian-split-squat',
      'rdl',
      'ab-wheel',
    ]);
  });

  it('rien de fait : le premier exercice', () => {
    expect(blocEnCours(lundi, {})).toBe('pogo-jumps');
  });

  it('il reste une série au premier : il reste en cours', () => {
    expect(blocEnCours(lundi, { 'pogo-jumps': series(2) })).toBe('pogo-jumps');
  });

  it('premier fini : le suivant', () => {
    expect(blocEnCours(lundi, fini(lundi[0]!))).toBe('box-jump');
  });

  it('un exercice fait dans le désordre ne déplace pas le bloc en cours', () => {
    expect(blocEnCours(lundi, { rdl: series(3) })).toBe('pogo-jumps');
    // …et le bloc fait hors de son tour est bien « fait ».
    expect(avancementDuBloc(lundi[4]!, { rdl: series(3) }).etat).toBe('fait');
  });

  it('tout est fait : plus aucun bloc en cours', () => {
    const tout = Object.assign({}, ...lundi.map(fini)) as Record<string, { setIndex: number }[]>;
    expect(blocEnCours(lundi, tout)).toBeNull();
  });

  it('une série validée deux fois, ou rangée hors de la prescription, ne finit pas l’exercice', () => {
    const pogo = lundi[0]!;
    // Trois lignes, mais deux rangs seulement : il reste la série 3.
    expect(
      avancementDuBloc(pogo, { 'pogo-jumps': [{ setIndex: 0 }, { setIndex: 0 }, { setIndex: 1 }] }),
    ).toMatchObject({ etat: 'en-cours', faites: 2, total: 3 });
    // Un rang au-delà des séries prévues ne compte pas.
    expect(
      avancementDuBloc(pogo, { 'pogo-jumps': [{ setIndex: 0 }, { setIndex: 1 }, { setIndex: 7 }] })
        .etat,
    ).toBe('en-cours');
  });

  it('seul le bloc en cours est ouvert, plus ceux rouverts à la main', () => {
    const aLaMain = new Set(['rdl']);
    const ouverts = ids.filter((id) => blocOuvert(id, 'box-jump', aLaMain));
    expect(ouverts).toEqual(['box-jump', 'rdl']);
    expect(ids.filter((id) => blocOuvert(id, null, new Set()))).toEqual([]);
  });
});

describe('un superset compte pour UN exercice (§2)', () => {
  const s9 = blocsDe('power12', 9, 0);
  const circuit = s9.find((b) => b.kind === 'circuit')!;

  it('POWER S9 lundi porte bien un bloc à plusieurs mouvements', () => {
    expect(circuit).toBeDefined();
    expect(circuit.kind === 'circuit' && circuit.exs.length).toBeGreaterThanOrEqual(2);
    expect(idDuBloc(circuit)).toMatch(/^circuit:/);
  });

  it('il reste ouvert tant qu’un de ses tours n’est pas fait', () => {
    if (circuit.kind !== 'circuit') throw new Error('pas un circuit');
    const [a, b] = circuit.exs;
    // Une station finie, l'autre non : le bloc n'est pas fini.
    const moitie = avancementDuBloc(circuit, { [a!.id]: series(a!.sets) });
    expect(moitie.etat).toBe('en-cours');
    expect(avancementDuBloc(circuit, fini(circuit)).etat).toBe('fait');
    expect(b).toBeDefined();
  });

  it('sa ligne dit le rythme, les mouvements et les tours', () => {
    if (circuit.kind !== 'circuit') throw new Error('pas un circuit');
    const ligne = ligneRepliee(circuit, avancementDuBloc(circuit, {}));
    for (const ex of circuit.exs) expect(ligne.titre).toContain(ex.name);
    expect(ligne.prescription).toBe(`${String(circuit.tours)} tours`);
    expect(ligne.etat).toBe('à venir');
  });
});

describe('contraste S9-11 : la carte du lourd attend le saut', () => {
  const s9 = blocsDe('power12', 9, 0);
  const squat = s9.find((b) => b.kind === 'solo' && b.ex.contrast !== undefined)!;

  it('le lundi S9 a bien un mouvement en contraste', () => {
    expect(squat).toBeDefined();
  });

  it('dernière série lourde notée, saut à faire : le bloc n’est PAS fini', () => {
    const id = idDuBloc(squat);
    const tout = fini(squat);
    expect(avancementDuBloc(squat, tout).etat).toBe('fait');
    expect(avancementDuBloc(squat, tout, new Set([id])).etat).toBe('en-cours');
    // Il reste donc le bloc en cours : sa carte ne se replie pas.
    const avant = Object.assign({}, ...s9.slice(0, s9.indexOf(squat)).map(fini), tout) as Record<
      string,
      { setIndex: number }[]
    >;
    expect(blocEnCours(s9, avant, new Set([id]))).toBe(id);
    expect(blocEnCours(s9, avant)).not.toBe(id);
  });
});

describe('contraste : l’attente du saut se lit dans les séries', () => {
  const s9 = moduleParId('power12')!.getSession(9, 0, EMPTY_CONTEXT)!.exercises;
  const lourd = s9.find((e) => e.contrast !== undefined)!;

  it('dernière série lourde en attente : attendu ; faite : rien', () => {
    expect(
      explosifsEnAttente(s9, {
        [lourd.id]: [
          { setIndex: 0, explosifFait: true },
          { setIndex: 1, explosifFait: false },
        ],
      }).has(lourd.id),
    ).toBe(true);
    expect(
      explosifsEnAttente(s9, {
        [lourd.id]: [
          { setIndex: 1, explosifFait: true },
          { setIndex: 0, explosifFait: false },
        ],
      }).has(lourd.id),
    ).toBe(false);
  });

  it('une série sans le champ (d’avant), ou un exercice sans contraste : rien', () => {
    expect(explosifsEnAttente(s9, { [lourd.id]: [{ setIndex: 0 }] }).size).toBe(0);
    const sans = s9.find((e) => e.contrast === undefined)!;
    expect(explosifsEnAttente(s9, { [sans.id]: [{ setIndex: 0, explosifFait: false }] }).size).toBe(
      0,
    );
  });
});

describe('une consigne « à lire » d’un programme importé', () => {
  const lire: Bloc = {
    kind: 'solo',
    ex: { ...(lundi[0] as Extract<Bloc, { kind: 'solo' }>).ex, id: 'a-lire', sets: 0 },
  };

  it('aucune série : jamais « fait », jamais « en cours »', () => {
    expect(avancementDuBloc(lire, {}).etat).toBe('a-lire');
    expect(avancementDuBloc(lire, { 'a-lire': series(2) }).etat).toBe('a-lire');
    expect(blocEnCours([lire, lundi[1]!], {})).toBe('box-jump');
    expect(ligneRepliee(lire, avancementDuBloc(lire, {})).etat).toBe('à lire');
  });
});

describe('la ligne d’un exercice replié (§2)', () => {
  const md = readFileSync('regles-seance-allegee.md', 'utf8');

  it('« ✓ Pogo Jumps · 3 × 10 · fait » : l’exemple du .md', () => {
    const pogo = lundi[0]!;
    const ligne = ligneRepliee(pogo, avancementDuBloc(pogo, fini(pogo)));
    expect(`✓ ${ligne.titre} · ${ligne.prescription} · ${ligne.etat}`).toBe(
      '✓ Pogo Jumps · 3 × 10 · fait',
    );
    expect(md).toContain('« ✓ Pogo Jumps · 3 × 10 · fait »');
  });

  it('à venir : le nom et la prescription de la carte', () => {
    const squat = lundi[2]!;
    if (squat.kind !== 'solo') throw new Error('pas un exercice seul');
    const ligne = ligneRepliee(squat, avancementDuBloc(squat, {}));
    expect(ligne).toEqual({
      titre: 'Back Squat',
      prescription: squat.ex.loadLine,
      etat: 'à venir',
    });
  });

  it('commencé hors de son tour : « 1 / 3 séries »', () => {
    const rdl = lundi[4]!;
    expect(ligneRepliee(rdl, avancementDuBloc(rdl, { rdl: series(1) })).etat).toBe('1 / 3 séries');
    expect(md).toContain('« 1 / 3 séries »');
  });

  it('une charge ajustée à la main se lit sur la ligne comme sur la carte', () => {
    const squat = lundi[2]!;
    if (squat.kind !== 'solo') throw new Error('pas un exercice seul');
    const ligne = ligneRepliee(squat, avancementDuBloc(squat, {}), { 'back-squat': 60 });
    expect(ligne.prescription).toContain('60 kg');
    expect(ligne.prescription).not.toBe(squat.ex.loadLine);
  });
});

describe('l’échauffement replié (§4)', () => {
  const base = { coches: 0, total: 6, seriesValidees: 0, terminee: false, choix: null };

  it('« Démarrer » seul ne le replie pas : c’est là qu’on lit la liste', () => {
    expect(echauffementReplie(base)).toBe(false);
    expect(echauffementReplie({ ...base, coches: 5 })).toBe(false);
  });

  it('tout coché, première série validée ou séance terminée : replié', () => {
    expect(echauffementReplie({ ...base, coches: 6 })).toBe(true);
    expect(echauffementReplie({ ...base, seriesValidees: 1 })).toBe(true);
    expect(echauffementReplie({ ...base, terminee: true })).toBe(true);
  });

  it('le choix fait à la main l’emporte, dans les deux sens', () => {
    expect(echauffementReplie({ ...base, seriesValidees: 9, choix: true })).toBe(false);
    expect(echauffementReplie({ ...base, choix: false })).toBe(true);
  });

  it('une liste vide ne passe pas pour « tout coché »', () => {
    expect(echauffementReplie({ ...base, total: 0 })).toBe(false);
  });
});

describe('le .md est la source de vérité', () => {
  const md = readFileSync('regles-seance-allegee.md', 'utf8');

  it('validé, variante B', () => {
    expect(md).toMatch(/Statut : VALIDÉ par Guillaume le 5 décembre 2026 \(« go B »/);
    expect(md).not.toMatch(/Statut : BROUILLON/);
  });

  it('les deux corrections faites en codant y sont écrites', () => {
    expect(md).toContain('jamais au seul appui sur\n« Démarrer »');
    expect(md).toContain("se **cale** donc sur la ligne de l'exercice fini");
  });
});
