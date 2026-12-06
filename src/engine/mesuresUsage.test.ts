/**
 * Les mesures d'usage (`regles-mesures-usage.md`, VALIDÉ le 6 décembre).
 *
 * Ce que ces tests figent : les seuils du .md, chaque indicateur sur des
 * historiques fabriqués, « pas encore de donnée » plutôt que 0, et un texte
 * copié qui ne contient que des compteurs.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  dateLocale,
  lignesMesures,
  lundiDe,
  mediane,
  MESURES_USAGE,
  mesurerUsage,
  resumeMesures,
  SANS_DONNEE,
  texteMesures,
  type CycleLu,
  type SeanceLadiesLue,
  type SeanceLue,
} from './mesuresUsage';

const md = readFileSync('regles-mesures-usage.md', 'utf8');
const H = 3_600_000;
/** Jeudi 10 décembre 2026, 18 h, heure locale. */
const MAINTENANT = new Date(2026, 11, 10, 18, 0).getTime();
const a = (jour: string, heure = 18) => {
  const [y, m, d] = jour.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, heure, 0).getTime();
};

function mesurer(e: {
  cycles?: CycleLu[];
  seances?: SeanceLue[];
  series?: { sessionId: number; doneAt: number }[];
  ladies?: SeanceLadiesLue[];
  delais?: number[];
  progres?: number;
  famille?: string | null;
}) {
  return mesurerUsage({
    famille: 'famille' in e ? (e.famille ?? null) : 'POWER',
    cycles: e.cycles ?? [],
    seances: e.seances ?? [],
    series: e.series ?? [],
    ladies: e.ladies ?? [],
    delais: e.delais ?? [],
    progresOuverts: e.progres ?? 0,
    maintenant: MAINTENANT,
  });
}

const cycle = (
  id: number,
  statut: CycleLu['statut'],
  createdAt: string,
  endedAt = '',
): CycleLu => ({
  id,
  statut,
  createdAt,
  endedAt,
});

describe('les seuils du .md', () => {
  it('3 h, 14 jours, 4 semaines, 60 min, 100 écarts : écrits au .md', () => {
    expect(MESURES_USAGE).toEqual({
      heuresAbandon: 3,
      joursNouveauProgramme: 14,
      semainesFrequence: 4,
      delaiMaxMin: 60,
      delaisGardes: 100,
    });
    expect(md).toContain('sans série validée depuis 3 h');
    expect(md).toContain('dans les 14 jours');
    expect(md).toContain('sur les 4 dernières semaines');
    expect(md).toContain('borné à 60');
    expect(md).toContain('les 100 derniers écarts');
  });

  it('le .md est validé, le point 3 tranché : la famille, jamais le nom d’un importé', () => {
    expect(md).toMatch(/Statut : VALIDÉ par Guillaume le 6 décembre 2026/);
    expect(md).not.toMatch(/À confirmer/i);
    expect(md).toMatch(/\| 3 +\|[^\n]*Oui \(Guillaume, 6 décembre, « 3 ok »\)/);
  });
});

describe('outils', () => {
  it('médiane : impaire, paire, vide', () => {
    expect(mediane([5, 1, 3])).toBe(3);
    expect(mediane([1, 2, 3, 10])).toBe(2.5);
    expect(mediane([])).toBeNull();
  });

  it('le lundi de la semaine civile', () => {
    expect(lundiDe('2026-12-10')).toBe('2026-12-07'); // jeudi
    expect(lundiDe('2026-12-07')).toBe('2026-12-07'); // lundi
    expect(lundiDe('2026-12-13')).toBe('2026-12-07'); // dimanche
  });

  it('la date locale d’un horodatage', () => {
    expect(dateLocale(a('2026-12-10', 23))).toBe('2026-12-10');
  });
});

describe('les séances (indicateurs 3 et 4)', () => {
  const seances: SeanceLue[] = [
    // terminée, avec « Démarrer »
    {
      id: 1,
      cycleId: 1,
      date: '2026-12-07',
      status: 'done',
      startedAt: a('2026-12-07', 17),
      finishedAt: a('2026-12-07'),
    },
    // terminée sans « Démarrer » (cochée) : démarrée quand même
    { id: 2, cycleId: 1, date: '2026-12-08', status: 'done' },
    // démarrée hier, une série il y a 20 h : abandonnée
    { id: 3, cycleId: 1, date: '2026-12-09', status: 'planned', startedAt: MAINTENANT - 24 * H },
    // démarrée il y a 5 h, mais une série il y a 1 h : PAS abandonnée
    { id: 4, cycleId: 1, date: '2026-12-10', status: 'planned', startedAt: MAINTENANT - 5 * H },
    // « non faite » : ni démarrée ni abandonnée, même démarrée avant
    {
      id: 5,
      cycleId: 1,
      date: '2026-12-04',
      status: 'skipped',
      startedAt: MAINTENANT - 9 * 24 * H,
    },
    // jamais ouverte : rien
    { id: 6, cycleId: 1, date: '2026-12-11', status: 'planned' },
  ];
  const series = [
    { sessionId: 3, doneAt: MAINTENANT - 20 * H },
    { sessionId: 4, doneAt: MAINTENANT - 1 * H },
  ];

  it('démarrées, terminées, abandonnées, passées', () => {
    expect(
      mesurer({ cycles: [cycle(1, 'en-cours', '2026-12-01')], seances, series }).seances,
    ).toEqual({
      demarrees: 4,
      terminees: 2,
      abandonnees: 1,
      passees: 1,
    });
  });

  it('LADIES compte aussi : son début fait foi pour l’abandon', () => {
    const ladies: SeanceLadiesLue[] = [
      { cycleId: 2, date: '2026-12-08', terminee: true, debut: a('2026-12-08', 9) },
      { cycleId: 2, date: '2026-12-09', terminee: false, debut: MAINTENANT - 4 * H },
      { cycleId: 2, date: '2026-12-10', terminee: false, debut: MAINTENANT - 1 * H },
      { cycleId: 2, date: '2026-12-06', terminee: true, sautee: true },
    ];
    expect(mesurer({ cycles: [cycle(2, 'en-cours', '2026-12-01')], ladies }).seances).toEqual({
      demarrees: 3,
      terminees: 1,
      abandonnees: 1,
      passees: 1,
    });
  });
});

describe('la fréquence par semaine (indicateur 5)', () => {
  it('4 semaines civiles, l’actuelle en dernier ; le jour de FIN fait foi', () => {
    const seances: SeanceLue[] = [
      // semaine du 16 novembre
      { id: 1, cycleId: 1, date: '2026-11-16', status: 'done' },
      { id: 2, cycleId: 1, date: '2026-11-18', status: 'done' },
      // prévue un dimanche, finie le lundi d'après : semaine du 7 décembre
      { id: 3, cycleId: 1, date: '2026-12-06', status: 'done', finishedAt: a('2026-12-07', 7) },
      { id: 4, cycleId: 1, date: '2026-12-09', status: 'done' },
      // trop ancienne : semaine du 9 novembre, hors des 4
      { id: 5, cycleId: 1, date: '2026-11-13', status: 'done' },
    ];
    expect(mesurer({ seances }).parSemaine).toEqual([2, 0, 0, 2]);
  });
});

describe('les programmes (indicateurs 1, 6 et 7)', () => {
  it('première séance : combien de programmes, et le délai du premier', () => {
    const m = mesurer({
      cycles: [
        cycle(1, 'arrete', '2026-11-02'),
        cycle(2, 'en-cours', '2026-11-20'),
        cycle(3, 'prevu', '2026-12-01'),
      ],
      seances: [
        { id: 1, cycleId: 1, date: '2026-11-09', status: 'done', finishedAt: a('2026-11-05') },
      ],
    });
    expect(m.programmes).toEqual({ demarres: 2, termines: 0, arretes: 1 });
    expect(m.premiereSeance).toEqual({ avec: 1, sur: 2, joursPremierProgramme: 3 });
  });

  it('le jour même s’écrit « le jour même »', () => {
    const m = mesurer({
      cycles: [cycle(1, 'en-cours', '2026-12-10')],
      seances: [{ id: 1, cycleId: 1, date: '2026-12-10', status: 'done' }],
    });
    expect(lignesMesures(m).find(([l]) => l === 'Première séance faite')![1]).toBe(
      '1 programme sur 1 · le premier : le jour même',
    );
  });

  it('nouveau programme dans les 14 jours : bornes comprises', () => {
    const m = mesurer({
      cycles: [
        cycle(1, 'termine', '2026-09-01', '2026-10-01'),
        cycle(2, 'termine', '2026-10-15', '2026-11-01'), // démarré le 14e jour après le 1
        cycle(3, 'en-cours', '2026-11-20'), // 19 jours après le 2 : trop tard
      ],
    });
    expect(m.apresCycle).toEqual({ termines: 2, suivis: 1 });
  });
});

describe('ce qui s’affiche et se copie', () => {
  const vide = mesurer({ famille: null });

  it('une absence s’écrit « pas encore de donnée », jamais 0', () => {
    const lignes = Object.fromEntries(lignesMesures(vide));
    expect(lignes['Première séance faite']).toBe(SANS_DONNEE);
    expect(lignes['Séances']).toBe(SANS_DONNEE);
    expect(lignes['Temps pour lancer une séance (médiane)']).toBe(SANS_DONNEE);
    expect(lignes['Nouveau programme dans les 14 jours après un cycle terminé']).toBe(SANS_DONNEE);
    expect(Object.values(lignes).join(' ')).not.toMatch(/\b0 min\b/);
    // Sans cycle actif, aucune ligne « Famille suivie ».
    expect(lignes['Famille suivie']).toBeUndefined();
    expect(resumeMesures(vide)).toBe('Aucune séance terminée pour l’instant');
  });

  it('la médiane des écarts, au dixième', () => {
    const m = mesurer({ delais: [1.5, 3, 12, 0.5] });
    expect(m.delaiMedianMin).toBe(2.25);
    expect(Object.fromEntries(lignesMesures(m))['Temps pour lancer une séance (médiane)']).toBe(
      '2,3 min',
    );
  });

  it('le texte copié : le titre, puis une ligne par indicateur, et rien d’autre', () => {
    const m = mesurer({
      cycles: [cycle(1, 'en-cours', '2026-12-01')],
      seances: [{ id: 1, cycleId: 1, date: '2026-12-07', status: 'done' }],
      delais: [2],
      progres: 9,
    });
    const texte = texteMesures(m);
    expect(texte.split('\n')).toEqual([
      'MAJK — mes statistiques d’usage',
      'Famille suivie : POWER',
      'Programmes démarrés : 1 (terminés : 0, arrêtés : 0)',
      'Première séance faite : 1 programme sur 1 · le premier : 6 jours après le démarrage',
      'Séances : démarrées : 1 · terminées : 1 · abandonnées : 0 · passées : 0',
      'Séances terminées par semaine (4 dernières, l’actuelle en dernier) : 0, 0, 0, 1',
      'Temps pour lancer une séance (médiane) : 2 min',
      `Nouveau programme dans les 14 jours après un cycle terminé : ${SANS_DONNEE}`,
      'Écrans Progrès ouverts : 9 fois',
    ]);
    // Ni charge, ni poids, ni date, ni heure.
    expect(texte).not.toMatch(/kg|\d{4}-\d{2}-\d{2}|\d{1,2} ?h\b/);
    expect(resumeMesures(m)).toBe('1 séance terminée');
  });

  it('le moteur ne lit ni charge, ni répétition, ni remarque', () => {
    const source = readFileSync('src/engine/mesuresUsage.ts', 'utf8');
    expect(source).not.toMatch(/actualKg|actualReps|plannedKg|measureValue|exerciseId|\.notes\b/);
    expect(source).not.toMatch(/from 'react'|from '\.\.\/db|localStorage|fetch\(/);
  });
});
