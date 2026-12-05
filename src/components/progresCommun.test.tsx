/**
 * L'écran Progrès commun (`regles-progres.md` §4, lot 2) — ce qu'il affiche,
 * et où il est branché.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SerieProgres } from '../engine/progres';
import {
  exercicesSuivis,
  regularite,
  tonnageParSemaine,
  tousLesRecords,
} from '../engine/progresCommun';
import { moduleParId } from '../programmes/registre';
import { nomsDesExercices } from '../programmes/nomsExercices';
import type { DonneesProgres } from '../state/progresCommun';
import { BlocsProgres, RECORDS_AFFICHES } from './ProgresCommun';

const lire = (f: string) => readFileSync(f, 'utf8');
const texte = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ');

let horloge = Date.parse('2026-11-09T18:00:00');
const serie = (sessionId: number, exerciseId: string, kg: number, reps: number, week = 1) => {
  horloge += 86_400_000;
  return {
    sessionId,
    exerciseId,
    doneAt: horloge,
    actualKg: kg,
    actualReps: reps,
    measureValue: null,
    failed: false,
    week,
  } satisfies SerieProgres & { week: number };
};

function donnees(series: (SerieProgres & { week: number })[]): DonneesProgres {
  return {
    regularite: regularite(
      [
        { week: 1, prevues: 5 },
        { week: 2, prevues: 5 },
      ],
      [{ week: 1 }, { week: 1 }, { week: 2 }],
    ),
    records: tousLesRecords(series),
    suivis: exercicesSuivis(series),
    toutes: series,
    tonnage: tonnageParSemaine([1, 2], series),
    nom: nomsDesExercices([moduleParId('power12')!], []),
  };
}

describe('Progrès commun — les quatre blocs', () => {
  const series = [
    serie(1, 'back-squat', 100, 5),
    serie(2, 'back-squat', 102.5, 5),
    serie(3, 'back-squat', 100, 5, 2),
    serie(4, 'back-squat', 105, 5, 2),
  ];
  const html = renderToStaticMarkup(<BlocsProgres donnees={donnees(series)} />);
  const t = texte(html);

  it('dans l’ordre du .md : régularité, records, un exercice, tonnage', () => {
    const places = ['Ma régularité', 'Mes records', 'Un exercice', 'Tonnage par semaine'].map(
      (titre) => t.indexOf(titre),
    );
    expect(places.every((i) => i >= 0)).toBe(true);
    expect([...places].sort((a, b) => a - b)).toEqual(places);
  });

  it('la régularité dit le chiffre du cycle, sans série de jours d’affilée', () => {
    expect(t).toContain('3 séances sur 10');
    expect(t).not.toMatch(/d'affilée|jours de suite|série en cours/i);
  });

  it('les records portent le NOM de l’exercice et la phrase du lot 1', () => {
    expect(t).toContain('Back Squat');
    expect(t).toContain('105 kg × 5 — jamais fait autant à 5 reps');
    expect(t).toContain('102,5 kg × 5');
    // Le recul de la séance 3 n'est ni un record, ni commenté.
    expect(t).not.toMatch(/recul|moins bien|baisse/i);
  });

  it('un exercice : la meilleure série de chaque séance, la plus récente en tête de liste', () => {
    expect(t).toContain('La meilleure série de chaque séance, en kilos.');
    const liste = html.slice(html.indexOf('aria-label="Séances"'));
    expect(liste.indexOf('105 kg × 5')).toBeLessThan(liste.indexOf('102,5 kg × 5'));
  });

  it('aucune formule : ni 1RM estimé, ni score, ni niveau', () => {
    expect(t).not.toMatch(/1RM estimé|score|niveau|%/i);
  });

  it('le tonnage dit que le poids du corps n’y entre pas', () => {
    expect(t).toContain('Le poids du corps n’y entre pas.');
  });
});

describe('Progrès commun — quand il n’y a rien', () => {
  it('chaque bloc le dit, sans chiffre inventé', () => {
    const t = texte(renderToStaticMarkup(<BlocsProgres donnees={donnees([])} />));
    expect(t).toContain('Aucun record pour l’instant.');
    expect(t).toContain('Tes exercices apparaîtront ici après ta première séance.');
    expect(t).toContain('Aucune série chargée dans ce cycle pour l’instant.');
  });

  it('un identifiant qu’aucun programme ne connaît s’affiche tel quel, jamais sous un nom deviné', () => {
    const nom = nomsDesExercices([], []);
    expect(nom('exercice-inconnu')).toBe('exercice-inconnu');
    expect(nom('back-squat')).toBe('Back Squat');
    // Le nom figé d'un exercice tapé à la main l'emporte.
    expect(
      nomsDesExercices(
        [],
        [{ exerciseId: 'libre:hack-squat', name: 'Hack Squat' }],
      )('libre:hack-squat'),
    ).toBe('Hack Squat');
  });

  it(`au plus ${String(RECORDS_AFFICHES)} records, puis « Voir tout »`, () => {
    const beaucoup = Array.from({ length: 14 }, (_, i) =>
      serie(100 + i, 'bench-press', 60 + i * 2.5, 5),
    );
    const html = renderToStaticMarkup(<BlocsProgres donnees={donnees(beaucoup)} />);
    const liste = html.slice(html.indexOf('data-derniers-records'), html.indexOf('Voir tout'));
    expect(liste.match(/<li/g)).toHaveLength(RECORDS_AFFICHES);
    expect(texte(html)).toContain('Voir tout (13)');
  });
});

describe('Progrès commun — où il est branché (§4)', () => {
  it('POWER et MASS CONGESTION : un onglet « Bilan », ouvert en premier ; le reste intact', () => {
    for (const f of ['src/screens/ProgressScreen.tsx', 'src/screens/ProgressVolumeScreen.tsx']) {
      const src = lire(f);
      expect(src, f).toContain("useState<Vue>('bilan')");
      expect(src, f).toContain("{vue === 'bilan' && <ProgresCommun programme={programme} />}");
      for (const onglet of ["'Charges'", "'Poids'", "'Photos'"]) expect(src, f).toContain(onglet);
    }
  });

  it('MASS FORCE : il s’AJOUTE à ses quatre cartes', () => {
    const src = lire('src/screens/massforce/ProgresForce.tsx');
    expect(src.indexOf('<ProgresForce mouvements')).toBeLessThan(
      src.indexOf('<ProgresCommun programme'),
    );
  });

  it('ME, MYSELF & I : plus de « À venir »', () => {
    const src = lire('src/programmes/perso/module.ts');
    expect(src).toContain(
      "{ route: 'progress', label: 'Progrès', icon: 'chart', vue: 'progress-commun' }",
    );
    expect(lire('src/App.tsx')).toMatch(/case 'progress-commun':\s*return <ProgresCommunScreen/);
  });

  it('LADIES : ses propres séances, sous son bandeau', () => {
    const src = lire('src/screens/femmes/ProgresFemmes.tsx');
    expect(src).toContain('chargerProgresFemmes(cycleId)');
    expect(src).toContain('photo="femmesProgres"');
    expect(src).toContain('<NavFemmes actif="progres"');
  });

  it('lecture seule : l’écran et ses données n’écrivent rien', () => {
    for (const f of [
      'src/components/ProgresCommun.tsx',
      'src/state/progresCommun.ts',
      'src/engine/progresCommun.ts',
      'src/engine/femmes/progres.ts',
    ]) {
      const code = lire(f).replace(/\/\*[\s\S]*?\*\//g, '');
      expect(code, f).not.toMatch(
        /db\.\w+\.(add|put|update|delete|bulkPut|bulkAdd|clear)\(|localStorage|saveSettings/,
      );
    }
  });
});
