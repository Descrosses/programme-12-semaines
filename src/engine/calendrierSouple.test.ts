/**
 * Le calendrier souple (`regles-calendrier-souple.md`, VALIDÉ le 5 décembre).
 *
 * Ce que ces tests figent :
 * - sans pause, aucune date ne bouge (le fichier `dates-programmes.txt` le
 *   vérifie programme par programme ; ici, la formule) ;
 * - une pause glisse la séance de reprise ET la suite, par semaines
 *   entières ; ce qui précède garde sa date ; un lundi reste un lundi ;
 * - la séance de reprise suit la dernière séance COMMENCÉE ; une séance
 *   sautée isolée n'affiche jamais la carte ;
 * - l'exemple du .md : mercredi S5 fait, retour le lundi 28 décembre ;
 * - les deux seuils (7 jours, 3 semaines) sont ceux écrits dans le .md.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { DayIndex } from '../data/types';
import { MODULES } from '../programmes/registre';
import {
  currentWeek,
  dateFor,
  glissement,
  locateToday,
  schedule,
  weekdayOf,
  type PauseCalendrier,
} from './calendar';
import {
  CALENDRIER_SOUPLE,
  etatDesSeances,
  pauseDeReprise,
  pauseEnCours,
  pauseRetirable,
  repriseProposee,
  seanceDeReprise,
  seancesEnRetard,
} from './calendrierSouple';

const POWER = MODULES.find((m) => m.id === 'power12')!;
const MASS4 = MODULES.find((m) => m.id === 'mass4')!;
/** Lundi du combine initial : le vendredi de la semaine 5 tombe le 11 décembre. */
const DEBUT = '2026-11-02';
const PLAN = schedule(DEBUT, POWER);

/** Toutes les séances faites jusqu'à une case comprise, sauf celles de `sauf`. */
function faitesJusqua(week: number, day: number, sauf: string[] = []) {
  return PLAN.filter(
    (s) =>
      (s.week < week || (s.week === week && s.day <= day)) && !sauf.includes(`${s.week}-${s.day}`),
  ).map((s) => ({ week: s.week, day: s.day, status: 'done' }));
}

describe('une pause dans le calendrier', () => {
  const pause: PauseCalendrier = { semaine: 5, jour: 4, semaines: 3, poseLe: '2026-12-28' };

  it('sans pause, la formule est celle d’avant', () => {
    expect(glissement(5, 4)).toBe(0);
    expect(glissement(5, 4, [])).toBe(0);
    for (const s of PLAN) expect(dateFor(DEBUT, s.week, s.day, POWER, [])).toBe(s.date);
  });

  it('la séance de reprise et la suite glissent de N semaines, pas ce qui précède', () => {
    const apres = schedule(DEBUT, POWER, [pause]);
    expect(apres).toHaveLength(PLAN.length);
    apres.forEach((s, i) => {
      const avant = PLAN[i]!;
      expect([s.week, s.day]).toEqual([avant.week, avant.day]);
      const glisse = s.week > 5 || (s.week === 5 && s.day >= 4);
      const ecart = (Date.parse(s.date) - Date.parse(avant.date)) / 86_400_000;
      expect(ecart, `S${s.week} J${s.day}`).toBe(glisse ? 21 : 0);
      // Par semaines entières : chaque séance garde son jour de la semaine.
      expect(weekdayOf(s.date)).toBe(weekdayOf(avant.date));
    });
    expect(dateFor(DEBUT, 5, 2, POWER, [pause])).toBe('2026-12-09');
    expect(dateFor(DEBUT, 5, 4, POWER, [pause])).toBe('2027-01-01');
  });

  it('deux pauses s’additionnent, chacune à partir de sa séance', () => {
    const deux = [pause, { semaine: 9, jour: 0 as DayIndex, semaines: 1, poseLe: '2027-02-01' }];
    expect(glissement(5, 2, deux)).toBe(0);
    expect(glissement(8, 6, deux)).toBe(21);
    expect(glissement(9, 0, deux)).toBe(28);
    expect(glissement(12, 6, deux)).toBe(28);
  });

  it('un programme qui commence en semaine 1 (MASS) glisse pareil', () => {
    const p = [{ semaine: 3, jour: 0 as DayIndex, semaines: 2, poseLe: '2026-12-01' }];
    const avant = schedule(DEBUT, MASS4);
    const apres = schedule(DEBUT, MASS4, p);
    apres.forEach((s, i) => {
      const ecart = (Date.parse(s.date) - Date.parse(avant[i]!.date)) / 86_400_000;
      expect(ecart).toBe(s.week >= 3 ? 14 : 0);
    });
  });

  it('pendant la pause : repos jusqu’à la reprise, et la semaine reste celle d’avant', () => {
    const t = locateToday(DEBUT, '2026-12-28', POWER, [pause])!;
    expect(t.kind).toBe('rest');
    if (t.kind === 'rest') {
      expect([t.next.week, t.next.day, t.daysUntil]).toEqual([5, 4, 4]);
    }
    expect(currentWeek(DEBUT, '2026-12-28', POWER, [pause])).toBe(5);
    expect(locateToday(DEBUT, '2027-01-01', POWER, [pause])!.kind).toBe('session');
    const plan = schedule(DEBUT, POWER, [pause]);
    expect(pauseEnCours(plan, [pause], '2026-12-28')?.reprise.date).toBe('2027-01-01');
    expect(pauseEnCours(plan, [pause], '2027-01-01')).toBeNull();
    expect(pauseEnCours(plan, [pause], '2026-12-09')).toBeNull();
    expect(pauseEnCours(PLAN, [], '2026-12-28')).toBeNull();
  });
});

describe('la séance de reprise et la carte « Tu reprends ? »', () => {
  it('l’exemple du .md : mercredi S5 fait, retour le lundi 28 décembre', () => {
    const etat = etatDesSeances(faitesJusqua(5, 2), []);
    const r = repriseProposee(PLAN, '2026-12-28', etat)!;
    expect([r.derniere!.week, r.derniere!.day]).toEqual([5, 2]);
    expect([r.seance.week, r.seance.day, r.seance.date]).toEqual([5, 4, '2026-12-11']);
    expect(r.passees).toHaveLength(13);
    expect(r.semaines).toBe(3);
    expect(r.nouvelleDate).toBe('2027-01-01');
    expect([r.finAvant, r.finApres]).toEqual(['2027-01-31', '2027-02-21']);
    expect([r.auCalendrier!.week, r.auCalendrier!.day]).toEqual([8, 0]);
    expect(r.prudence).toBe(true);
    expect(pauseDeReprise(r, '2026-12-28')).toEqual({
      semaine: 5,
      jour: 4,
      semaines: 3,
      poseLe: '2026-12-28',
    });
  });

  it('N est le plus petit nombre de semaines qui amène la reprise à aujourd’hui ou après', () => {
    const etat = etatDesSeances(faitesJusqua(5, 2), []);
    // Vendredi 11 décembre en retard : 7 jours → 1 semaine, 8 jours → 2.
    expect(repriseProposee(PLAN, '2026-12-17', etat)).toBeNull();
    expect(repriseProposee(PLAN, '2026-12-18', etat)!.semaines).toBe(1);
    expect(repriseProposee(PLAN, '2026-12-18', etat)!.nouvelleDate).toBe('2026-12-18');
    expect(repriseProposee(PLAN, '2026-12-19', etat)!.semaines).toBe(2);
    expect(repriseProposee(PLAN, '2026-12-25', etat)!.semaines).toBe(2);
    expect(repriseProposee(PLAN, '2026-12-25', etat)!.prudence).toBe(false);
    expect(repriseProposee(PLAN, '2026-12-26', etat)!.prudence).toBe(true);
  });

  it('une séance sautée isolée n’affiche jamais la carte', () => {
    // Tout est fait jusqu'au dimanche S7, sauf le samedi S2 (jamais marqué).
    const etat = etatDesSeances(faitesJusqua(7, 6, ['2-5']), []);
    const reprise = seanceDeReprise(PLAN, etat)!;
    expect([reprise.week, reprise.day]).toEqual([8, 0]);
    // Lundi S8 = 28 décembre : pas de carte ce jour-là, ni six jours après.
    expect(repriseProposee(PLAN, '2026-12-28', etat)).toBeNull();
    expect(repriseProposee(PLAN, '2027-01-03', etat)).toBeNull();
    // Sept jours sans rien : là, oui — et la reprise est le lundi S8, pas le samedi S2.
    const r = repriseProposee(PLAN, '2027-01-04', etat)!;
    expect([r.seance.week, r.seance.day]).toEqual([8, 0]);
  });

  it('une séance marquée « non faite » est passée ; une série suffit à « commencée »', () => {
    const lignes = [
      ...faitesJusqua(5, 2),
      { week: 5, day: 4, status: 'skipped' },
      { week: 5, day: 5, status: 'planned' },
    ];
    const reprise = seanceDeReprise(PLAN, etatDesSeances(lignes, []))!;
    expect([reprise.week, reprise.day]).toEqual([5, 5]);
    // Une série validée le samedi S5, séance pas terminée : la reprise est après.
    const avecSerie = seanceDeReprise(PLAN, etatDesSeances(lignes, [{ week: 5, day: 5 }]))!;
    expect([avecSerie.week, avecSerie.day]).toEqual([5, 6]);
  });

  it('sans aucune séance commencée : la première du programme', () => {
    const etat = etatDesSeances([], []);
    expect(seanceDeReprise(PLAN, etat)).toEqual(PLAN[0]);
    expect(repriseProposee(PLAN, '2026-11-08', etat)).toBeNull();
    expect(repriseProposee(PLAN, '2026-11-09', etat)!.derniere).toBeNull();
    // Avant le début : rien.
    expect(repriseProposee(PLAN, '2026-10-20', etat)).toBeNull();
  });

  it('tout est fait : plus de séance de reprise', () => {
    const etat = etatDesSeances(faitesJusqua(12, 6), []);
    expect(seanceDeReprise(PLAN, etat)).toBeNull();
    expect(repriseProposee(PLAN, '2027-06-01', etat)).toBeNull();
  });

  it('après « Reprendre » comme après « Continuer », la carte ne revient pas', () => {
    const lignes = faitesJusqua(5, 2);
    const r = repriseProposee(PLAN, '2026-12-28', etatDesSeances(lignes, []))!;
    const glisse = schedule(DEBUT, POWER, [pauseDeReprise(r, '2026-12-28')]);
    expect(repriseProposee(glisse, '2026-12-28', etatDesSeances(lignes, []))).toBeNull();
    const marquees = [...lignes, ...r.passees.map((s) => ({ ...s, status: 'skipped' }))];
    expect(repriseProposee(PLAN, '2026-12-28', etatDesSeances(marquees, []))).toBeNull();
  });
});

describe('la pause qu’on peut retirer (§4)', () => {
  const a: PauseCalendrier = { semaine: 3, jour: 0, semaines: 1, poseLe: '2026-11-30' };
  const b: PauseCalendrier = { semaine: 5, jour: 4, semaines: 3, poseLe: '2026-12-28' };

  it('la dernière seulement, tant que sa séance de reprise n’est pas commencée', () => {
    expect(pauseRetirable([], etatDesSeances([], []))).toBeNull();
    expect(pauseRetirable([a, b], etatDesSeances(faitesJusqua(5, 2), []))).toBe(b);
    expect(pauseRetirable([a, b], etatDesSeances(faitesJusqua(5, 4), []))).toBeNull();
    expect(pauseRetirable([a, b], etatDesSeances([], [{ week: 5, day: 4 }]))).toBeNull();
  });
});

describe('les séances en retard de la semaine (§2)', () => {
  it('celles de la semaine en cours, datées d’avant aujourd’hui, ni commencées ni marquées', () => {
    // Semaine 5 : lundi 7, mercredi 9, vendredi 11, samedi 12, dimanche 13 décembre.
    const lignes = [...faitesJusqua(4, 6), { week: 5, day: 0, status: 'done' }];
    const etat = etatDesSeances(lignes, []);
    const jeudi = seancesEnRetard(PLAN, '2026-12-10', 5, etat);
    expect(jeudi.map((s) => s.day)).toEqual([2]);
    const samedi = seancesEnRetard(PLAN, '2026-12-12', 5, etat);
    expect(samedi.map((s) => s.day)).toEqual([2, 4]);
    // Marquée « non faite », ou commencée : elle sort de la liste.
    const marque = etatDesSeances([...lignes, { week: 5, day: 2, status: 'skipped' }], []);
    expect(seancesEnRetard(PLAN, '2026-12-12', 5, marque).map((s) => s.day)).toEqual([4]);
    const serie = etatDesSeances(lignes, [{ week: 5, day: 2 }]);
    expect(seancesEnRetard(PLAN, '2026-12-12', 5, serie).map((s) => s.day)).toEqual([4]);
  });

  it('la semaine suivante, elles sortent de la liste', () => {
    const etat = etatDesSeances(faitesJusqua(4, 6), []);
    expect(seancesEnRetard(PLAN, '2026-12-14', 6, etat)).toEqual([]);
    expect(seancesEnRetard(PLAN, '2026-12-14', null, etat)).toEqual([]);
  });

  it('après une reprise, une séance sautée trois semaines plus tôt n’y revient pas', () => {
    const pause: PauseCalendrier = { semaine: 5, jour: 4, semaines: 3, poseLe: '2026-12-28' };
    const plan = schedule(DEBUT, POWER, [pause]);
    // Lundi S5 jamais fait, mercredi S5 fait, puis la pause.
    const etat = etatDesSeances(faitesJusqua(5, 2, ['5-0']), []);
    expect(seancesEnRetard(plan, '2026-12-28', 5, etat)).toEqual([]);
  });
});

describe('les seuils sont ceux du .md', () => {
  const md = readFileSync(new URL('../../regles-calendrier-souple.md', import.meta.url), 'utf8');
  const plat = md.replace(/\s+/g, ' ');

  it('VALIDÉ, 7 jours pour la carte, 3 semaines pour la phrase', () => {
    expect(plat).toContain('Statut : VALIDÉ par Guillaume le 5 décembre 2026');
    expect(plat).toContain(
      `datée d'au moins ${String(CALENDRIER_SOUPLE.retardCarteJours)} jours avant aujourd'hui`,
    );
    expect(plat).toContain(
      `Pause de **${String(CALENDRIER_SOUPLE.semainesPrudence)} semaines ou plus** : la carte ajoute une phrase`,
    );
    expect(plat).toContain("**Aucune charge n'est baissée automatiquement.**");
  });
});
