/**
 * La fin d'un cycle (`regles-fin-de-cycle.md`, lot 1 VALIDÉ le 19 décembre) :
 * quand un cycle se clôt (§1), et ce que dit l'écran « Cycle terminé » (§4).
 */
import { describe, expect, it } from 'vitest';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import { MASS4 } from '../programmes/mass4/module';
import { MASS_FORCE } from '../programmes/massforce/module';
import { POWER12 } from '../programmes/power12';
import { bilanS12 } from './bilanS12';
import { schedule } from './calendar';
import {
  PROGRAMME_LADIES,
  aUnBilanDeFin,
  arriveAuBout,
  avantApres,
  axesAmelioration,
  calendrierFini,
  chiffresDuCycle,
  conditionsDeFin,
  conditionsLadies,
  minimumDeSeances,
  phraseSeancesManquantes,
  phraseTestsManquants,
  testsPrincipaux,
  derniereSeance,
  dureeBouclee,
  estLaDerniereSeance,
  phraseDates,
  seClot,
  tonnageEcrit,
} from './finDeCycle';

describe('§1 — quand un cycle se termine', () => {
  it('la dernière séance est la dernière du CALENDRIER de chaque programme', () => {
    for (const prog of [POWER12, MASS4, MASS_FORCE]) {
      const dernier = schedule('2026-09-28', prog).at(-1)!;
      expect(derniereSeance(prog), prog.id).toEqual({ week: dernier.week, day: dernier.day });
    }
    // POWER : le dimanche de la semaine 12 (bench + tronc).
    expect(derniereSeance(POWER12)).toEqual({ week: 12, day: 6 });
  });

  it('aucune autre séance n’est « la dernière »', () => {
    const toutes = schedule('2026-09-28', POWER12);
    const dernieres = toutes.filter((s) => estLaDerniereSeance(POWER12, s.week, s.day));
    expect(dernieres).toHaveLength(1);
    expect(estLaDerniereSeance(POWER12, 12, 5)).toBe(false);
    expect(estLaDerniereSeance(POWER12, 11, 6)).toBe(false);
  });

  it('un programme sans séance n’a pas de dernière séance', () => {
    expect(derniereSeance({ semaines: [1, 2], joursDeLaSemaine: () => [] })).toBeNull();
  });

  it('seul un cycle « en cours » se clôt — jamais LADIES, qui se clôt seule', () => {
    expect(seClot({ programmeId: 'power12', statut: 'en-cours' })).toBe(true);
    expect(seClot({ programmeId: 'mass4', statut: 'en-cours' })).toBe(true);
    for (const statut of ['termine', 'arrete', 'prevu'])
      expect(seClot({ programmeId: 'power12', statut }), statut).toBe(false);
    expect(seClot({ programmeId: 'femmes8', statut: 'en-cours' })).toBe(false);
  });

  it('le calendrier est arrivé au bout le LENDEMAIN de la dernière séance', () => {
    const dernier = schedule('2026-09-28', POWER12).at(-1)!.date;
    expect(calendrierFini('2026-09-28', dernier, POWER12)).toBe(false);
    const lendemain = new Date(`${dernier}T00:00:00Z`);
    lendemain.setUTCDate(lendemain.getUTCDate() + 1);
    expect(calendrierFini('2026-09-28', lendemain.toISOString().slice(0, 10), POWER12)).toBe(true);
    // Sans date de début, pas de calendrier : rien n'est « fini ».
    expect(calendrierFini('', '2030-01-01', POWER12)).toBe(false);
  });

  it('une pause repousse la fin du calendrier', () => {
    const dernier = schedule('2026-09-28', POWER12).at(-1)!.date;
    const lendemain = new Date(`${dernier}T00:00:00Z`);
    lendemain.setUTCDate(lendemain.getUTCDate() + 1);
    const iso = lendemain.toISOString().slice(0, 10);
    const pauses = [{ semaine: 6, jour: 0 as const, semaines: 2, poseLe: '2026-11-02' }];
    expect(calendrierFini('2026-09-28', iso, POWER12, pauses)).toBe(false);
  });

  it('arrivé au bout : en cours ET date de la dernière séance passée', () => {
    const cycle = { programmeId: 'power12', statut: 'en-cours', startDate: '2026-09-28' };
    expect(arriveAuBout(cycle, '2026-11-01', POWER12, [])).toBe(false);
    expect(arriveAuBout(cycle, '2027-01-15', POWER12, [])).toBe(true);
    expect(arriveAuBout({ ...cycle, statut: 'termine' }, '2027-01-15', POWER12, [])).toBe(false);
    expect(arriveAuBout({ ...cycle, statut: 'arrete' }, '2027-01-15', POWER12, [])).toBe(false);
    expect(arriveAuBout({ ...cycle, startDate: '' }, '2027-01-15', POWER12, [])).toBe(false);
  });

  it('arrivé au bout aussi dès que la DERNIÈRE séance est faite, sans attendre le lendemain', () => {
    const cycle = { programmeId: 'power12', statut: 'en-cours', startDate: '2026-09-28' };
    const faite = (week: number, day: number) => ({ week, day, status: 'done' });
    expect(arriveAuBout(cycle, '2026-11-01', POWER12, [faite(12, 6)])).toBe(true);
    // Une autre séance faite, ou la dernière seulement ouverte : non.
    expect(arriveAuBout(cycle, '2026-11-01', POWER12, [faite(12, 5)])).toBe(false);
    expect(
      arriveAuBout(cycle, '2026-11-01', POWER12, [{ week: 12, day: 6, status: 'planned' }]),
    ).toBe(false);
    // Un cycle terminé n'est plus « arrivé au bout » : il a son bilan.
    expect(
      arriveAuBout({ ...cycle, statut: 'termine' }, '2026-11-01', POWER12, [faite(12, 6)]),
    ).toBe(false);
  });

  it('l’écran « Cycle terminé » : un cycle TERMINÉ, jamais arrêté — LADIES comprise (lot 2)', () => {
    expect(aUnBilanDeFin({ statut: 'termine' })).toBe(true);
    expect(aUnBilanDeFin({ statut: 'arrete' })).toBe(false);
    expect(aUnBilanDeFin({ statut: 'en-cours' })).toBe(false);
    expect(aUnBilanDeFin({ statut: 'prevu' })).toBe(false);
  });
});

describe('§8.4 — LADIES : 24 séances « faites » sur 30, pas de combine', () => {
  it('80 % de 30, arrondi vers le haut : 24', () => {
    expect(minimumDeSeances(30)).toBe(24);
  });

  it('23 faites : il en manque une ; 24 : les conditions sont remplies', () => {
    const a = conditionsLadies({ faites: 23, total: 30 });
    expect(a).toMatchObject({ faites: 23, prevues: 30, minimum: 24, seancesOk: false });
    expect(a.remplies).toBe(false);
    expect(phraseSeancesManquantes(a)).toBe('23 séances faites sur 30 : il en faut 24.');
    expect(conditionsLadies({ faites: 24, total: 30 }).remplies).toBe(true);
    expect(conditionsLadies({ faites: 30, total: 30 }).remplies).toBe(true);
  });

  it('aucun test à mesurer : LADIES n’a pas de combine', () => {
    expect(conditionsLadies({ faites: 0, total: 30 }).testsManquants).toEqual([]);
    expect(testsPrincipaux(PROGRAMME_LADIES)).toEqual([]);
  });

  it('LADIES ne se clôt pas par un geste : sa clôture est automatique', () => {
    expect(seClot({ programmeId: PROGRAMME_LADIES, statut: 'en-cours' })).toBe(false);
  });
});

describe('§1.1 — les deux conditions pour terminer', () => {
  /** N séances faites, réparties dans l'ordre du calendrier. */
  const faites = (prog: typeof POWER12, n: number) =>
    schedule('2026-09-28', prog)
      .slice(0, n)
      .map((s) => ({ week: s.week, day: s.day, status: 'done' }));
  const CINQ = {
    'test-squat-1rm': 110,
    'test-bench-1rm': 84,
    'test-deadlift-1rm': 137.5,
    'test-weighted-pullup-1rm': 22.5,
    'test-push-press-1rm': 63,
  };

  it('le minimum est 80 % des séances prévues, arrondi VERS LE HAUT', () => {
    expect(minimumDeSeances(65)).toBe(52);
    expect(minimumDeSeances(16)).toBe(13); // 12,8
    expect(minimumDeSeances(20)).toBe(16);
    expect(minimumDeSeances(1)).toBe(1);
    expect(minimumDeSeances(0)).toBe(0);
  });

  it('POWER : 52 séances sur 65 ET les cinq 1RM de la semaine 12', () => {
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances: faites(POWER12, 52),
      combineFinal: CINQ,
    });
    expect(c).toMatchObject({ faites: 52, prevues: 65, minimum: 52, seancesOk: true });
    expect(c.testsManquants).toEqual([]);
    expect(c.remplies).toBe(true);
  });

  it('une séance de moins : pas terminé, même avec le combine complet', () => {
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances: faites(POWER12, 51),
      combineFinal: CINQ,
    });
    expect(c.seancesOk).toBe(false);
    expect(c.remplies).toBe(false);
    expect(phraseSeancesManquantes(c)).toBe('51 séances faites sur 65 : il en faut 52.');
  });

  it('une séance « non faite » ou seulement ouverte ne compte pas', () => {
    const seances = [
      ...faites(POWER12, 51),
      { week: 12, day: 5, status: 'skipped' },
      { week: 12, day: 6, status: 'planned' },
    ];
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances,
      combineFinal: CINQ,
    });
    expect(c.faites).toBe(51);
    expect(c.remplies).toBe(false);
  });

  it('un 1RM du combine final manquant : pas terminé, et il est NOMMÉ', () => {
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances: faites(POWER12, 65),
      combineFinal: { ...CINQ, 'test-deadlift-1rm': null, 'test-push-press-1rm': 0 },
    });
    expect(c.seancesOk).toBe(true);
    expect(c.testsManquants).toEqual(['Deadlift 1RM', 'Push Press 1RM']);
    expect(c.remplies).toBe(false);
    expect(phraseTestsManquants(c)).toBe('Combine final à mesurer : Deadlift 1RM, Push Press 1RM.');
  });

  it('aucune mesure de la semaine 12 : les cinq manquent', () => {
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances: faites(POWER12, 65),
      combineFinal: null,
    });
    expect(c.testsManquants).toHaveLength(5);
  });

  it('les sauts, les sprints et les tests d’abdos ne bloquent pas', () => {
    expect(testsPrincipaux('power12').map((t) => t.id)).toEqual([
      'test-squat-1rm',
      'test-bench-1rm',
      'test-deadlift-1rm',
      'test-weighted-pullup-1rm',
      'test-push-press-1rm',
    ]);
  });

  it('MASS et les importés n’ont pas de combine final : les séances suffisent', () => {
    expect(testsPrincipaux('mass4')).toEqual([]);
    expect(testsPrincipaux('perso-abc-1')).toEqual([]);
    const prevues = schedule('2026-09-28', MASS4).length;
    const juste = conditionsDeFin({
      prog: MASS4,
      programmeId: 'mass4',
      seances: faites(MASS4 as typeof POWER12, minimumDeSeances(prevues)),
      combineFinal: null,
    });
    expect(juste).toMatchObject({ prevues: 16, minimum: 13, faites: 13, remplies: true });
    const court = conditionsDeFin({
      prog: MASS4,
      programmeId: 'mass4',
      seances: faites(MASS4 as typeof POWER12, 12),
      combineFinal: null,
    });
    expect(court.remplies).toBe(false);
  });

  it('une seule séance faite : au singulier', () => {
    const c = conditionsDeFin({
      prog: POWER12,
      programmeId: 'power12',
      seances: faites(POWER12, 1),
      combineFinal: null,
    });
    expect(phraseSeancesManquantes(c)).toBe('1 séance faite sur 65 : il en faut 52.');
  });
});

describe('§4.1 — féliciter', () => {
  it('la durée du programme, au singulier pour une semaine', () => {
    expect(dureeBouclee(12)).toBe('12 semaines bouclées.');
    expect(dureeBouclee(4)).toBe('4 semaines bouclées.');
    expect(dureeBouclee(1)).toBe('1 semaine bouclée.');
  });

  it('les dates sur deux chiffres ; aucune phrase sans l’une des deux', () => {
    expect(phraseDates('2026-09-28', '2026-12-20')).toBe('Du 28 septembre au 20 décembre.');
    expect(phraseDates('2026-10-05', '2027-01-03')).toBe('Du 05 octobre au 03 janvier.');
    expect(phraseDates('', '2026-12-20')).toBeNull();
    expect(phraseDates('2026-09-28', '')).toBeNull();
  });
});

const serie = (
  cycleId: number,
  sessionId: number,
  kg: number | null,
  reps: number,
  doneAt: number,
  exerciseId = 'back-squat',
) => ({
  cycleId,
  sessionId,
  exerciseId,
  doneAt,
  actualKg: kg,
  actualReps: reps,
  measureValue: null,
  failed: false,
});

describe('§4.2 — le cycle en chiffres', () => {
  const prevues = schedule('2026-09-28', POWER12).length;

  it('les séances prévues sont toutes celles du programme, semaine 0 comprise', () => {
    const c = chiffresDuCycle({ prog: POWER12, cycleId: 1, seances: [], series: [], toutes: [] });
    expect(c).toEqual({ faites: 0, prevues, records: 0, tonnageKg: 0 });
    expect(prevues).toBeGreaterThan(60);
  });

  it('seules les séances « faites » comptent, jamais plus que les prévues', () => {
    const seances = [
      { week: 1, status: 'done' },
      { week: 1, status: 'done' },
      { week: 1, status: 'skipped' },
      { week: 2, status: 'planned' },
      // Sept séances « faites » en semaine 3, qui n'en prévoit que cinq.
      ...Array.from({ length: 7 }, () => ({ week: 3, status: 'done' })),
    ];
    const c = chiffresDuCycle({ prog: POWER12, cycleId: 1, seances, series: [], toutes: [] });
    expect(c.faites).toBe(2 + POWER12.joursDeLaSemaine(3).length);
  });

  it('les records sont ceux de CE cycle, jugés sur tout l’historique', () => {
    const toutes = [
      // Cycle 1 : 80 kg, puis 85 kg à la séance suivante = un record.
      serie(1, 10, 80, 5, 1000),
      serie(1, 11, 85, 5, 2000),
      // Cycle 2 : 90 kg = un record, mais d'un AUTRE cycle.
      serie(2, 20, 90, 5, 3000),
    ];
    const pour = (cycleId: number) =>
      chiffresDuCycle({
        prog: POWER12,
        cycleId,
        seances: [],
        series: toutes.filter((s) => s.cycleId === cycleId),
        toutes,
      });
    expect(pour(1).records).toBe(1);
    expect(pour(2).records).toBe(1);
    expect(pour(3).records).toBe(0);
  });

  it('le tonnage : séries chargées du cycle, poids du corps exclu', () => {
    const series = [serie(1, 10, 100, 5, 1000), serie(1, 10, null, 12, 1100, 'pull-up')];
    const c = chiffresDuCycle({ prog: POWER12, cycleId: 1, seances: [], series, toutes: series });
    expect(c.tonnageKg).toBe(500);
  });

  it('le tonnage s’écrit en tonnes ; sous une tonne en kilos ; jamais « 0 »', () => {
    expect(tonnageEcrit(0)).toBeNull();
    expect(tonnageEcrit(640)).toEqual({ valeur: '640', unite: 'kg' });
    expect(tonnageEcrit(1000)).toEqual({ valeur: '1', unite: 't' });
    expect(tonnageEcrit(9_449)).toEqual({ valeur: '9,4', unite: 't' });
    expect(tonnageEcrit(182_400)).toEqual({ valeur: '182', unite: 't' });
  });
});

const S0 = {
  'test-squat-1rm': 100,
  'test-bench-1rm': 80,
  'test-deadlift-1rm': 130,
  'test-weighted-pullup-1rm': 20,
  'test-broad-jump': 240,
  'test-sprint-10m': 1.9,
};
const S12 = {
  'test-squat-1rm': 110,
  'test-bench-1rm': 78,
  'test-deadlift-1rm': 137.5,
  'test-weighted-pullup-1rm': 22.5,
  'test-broad-jump': 248,
  'test-sprint-10m': 1.86,
};

describe('§4.3 — l’avant · après (POWER)', () => {
  const b = bilanS12(S0, S12)!;
  const { lignes, nonMesures } = avantApres(b);
  const ligne = (id: string) => lignes.find((l) => l.id === id)!;

  it('une ligne par test MESURÉ, dans l’ordre du tableau puis les sprints', () => {
    expect(lignes.map((l) => l.id)).toEqual([
      'test-squat-1rm',
      'test-deadlift-1rm',
      'test-bench-1rm',
      'test-weighted-pullup-1rm',
      'test-broad-jump',
      'test-sprint-10m',
    ]);
  });

  it('les tests sans aucune mesure sont NOMMÉS, jamais retirés en silence', () => {
    expect(nonMesures).toHaveLength(12 - lignes.length);
    expect(nonMesures).toContain('Push Press 1RM');
    expect(nonMesures).toContain('Sprint 20 m');
  });

  it('le verdict et l’écart sont ceux du bilan de la semaine 12, pas recalculés', () => {
    const duBilan = [...b.qualites.flatMap((q) => q.lignes), ...b.indicateurs];
    for (const l of lignes) {
      const source = duBilan.find((x) => x.id === l.id)!;
      expect(l.verdict, l.id).toBe(source.verdict);
      expect(l.ecart, l.id).toBe(source.ecart);
      expect(l.mesures, l.id).toBe(source.mesures);
    }
    expect(ligne('test-squat-1rm').etiquette).toBe(TEXTES_BILAN_S12.verdicts.dans);
    expect(ligne('test-broad-jump').etiquette).toBe(TEXTES_BILAN_S12.verdicts.sous);
    expect(ligne('test-sprint-10m').etiquette).toBe(TEXTES_BILAN_S12.indicateur);
  });

  it('la barre : la plus grande mesure à 80 %, la plus petite à sa part', () => {
    const squat = ligne('test-squat-1rm').barre!;
    expect(squat.base + squat.ecart).toBeCloseTo(80, 6);
    expect(squat.base).toBeCloseTo((100 / 110) * 80, 6);
  });

  it('un chiffre plus grand est un progrès — sauf au sprint, où c’est plus court', () => {
    expect(ligne('test-squat-1rm').sens).toBe('progres');
    expect(ligne('test-bench-1rm').sens).toBe('recul');
    expect(ligne('test-sprint-10m').sens).toBe('progres');
    const lent = avantApres(bilanS12(S0, { ...S12, 'test-sprint-10m': 1.95 })!);
    expect(lent.lignes.find((l) => l.id === 'test-sprint-10m')!.sens).toBe('recul');
    const pareil = avantApres(bilanS12(S0, { ...S12, 'test-squat-1rm': 100 })!);
    expect(pareil.lignes.find((l) => l.id === 'test-squat-1rm')!.sens).toBe('egal');
  });

  it('une seule des deux mesures : la ligne reste, sans barre ni écart', () => {
    const { lignes: l2 } = avantApres(bilanS12({}, S12)!);
    const squat = l2.find((l) => l.id === 'test-squat-1rm')!;
    expect(squat.barre).toBeNull();
    expect(squat.ecart).toBeNull();
    expect(squat.sens).toBeNull();
    expect(squat.mesures).toContain('non mesuré');
  });
});

describe('§4.4 — l’axe d’amélioration (POWER)', () => {
  it('les qualités « À travailler » du bilan, avec chaque test sous la cible', () => {
    const b = bilanS12(S0, S12)!;
    const axes = axesAmelioration(b);
    expect(axes.map((a) => a.qualite)).toEqual(b.retards);
    // Bench 80 → 78 : sous la cible (+3 à 6 %) ; Broad Jump +3,3 % (+5 à 8 %).
    expect(axes.map((a) => a.qualite)).toEqual(['Pousser (haut du corps)', 'Explosivité']);
    expect(axes[0]!.tests).toEqual(['Bench 1RM : −2,5 %, sous la cible (+3 à 6 %).']);
    expect(axes[1]!.tests).toEqual(['Broad Jump : +3,3 %, sous la cible (+5 à 8 %).']);
  });

  it('aucune qualité en retard : aucun axe', () => {
    const b = bilanS12(
      { 'test-squat-1rm': 100, 'test-broad-jump': 240 },
      { 'test-squat-1rm': 109, 'test-broad-jump': 255 },
    )!;
    expect(axesAmelioration(b)).toEqual([]);
  });
});
