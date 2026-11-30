/**
 * « Emploi du temps alimentaire » (§1 de `regles-repas-automatiques.md`,
 * VALIDÉ par Guillaume le 30 novembre) : le .md relu, l'exemple rejoué, les
 * garde-fous.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HORAIRES } from '../data/reglesRepasAutomatiques';
import {
  collationsProposees,
  deplacer,
  heureFr,
  heuresDesRepas,
  longsTrous,
  nombreDeRepasDe,
  prochainRepas,
  proposerEmploiDuTemps,
  retirerCollation,
  type Reperes,
} from './emploiDuTemps';

const md = readFileSync(new URL('../../regles-repas-automatiques.md', import.meta.url), 'utf8');
const section = md.slice(
  md.indexOf('### Emploi du temps alimentaire'),
  md.indexOf('### Cible minimale'),
);
const h = (x: number) => {
  const heures = Math.floor(x / 60);
  const min = x % 60;
  return min === 0 ? `${heures} h` : `${heures} h ${String(min).padStart(2, '0')}`;
};
const t = (hh: number, mm = 0) => hh * 60 + mm;

describe('le .md, valeur par valeur', () => {
  it('validé, chaque durée écrite est celle du code', () => {
    expect(section).toContain('**VALIDÉ par Guillaume le 30 novembre**');
    expect(section).toContain('**quart d’heure**'.replace('’', "'"));
    expect(HORAIRES.pas).toBe(15);
    const plat = section.replace(/\s+/g, ' ');
    expect(plat).toContain(`**${h(HORAIRES.collationApres)}** après le déjeuner`);
    expect(plat).toContain(`jamais à moins de **${h(HORAIRES.collationAvantRepas)}** du dîner`);
    expect(plat).toContain(`d'au moins **${h(HORAIRES.trouPourCollation)}**`);
    expect(plat).toContain(`jamais à moins de **${h(HORAIRES.collationAvantCoucher)}** du coucher`);
    expect(plat).toContain(`Deux repas jamais à moins de **${h(HORAIRES.ecartMinimal)}**`);
    expect(plat).toContain(`un trou de plus de **${h(HORAIRES.trouSignale)}**`);
  });

  it('l’exemple du .md : 5 repas, collations à 10 h 00 et 15 h 00', () => {
    const r: Reperes = {
      lever: t(6, 45),
      pdej: t(7, 30),
      dejeuner: t(12, 30),
      diner: t(19, 30),
      coucher: t(23),
    };
    const e = proposerEmploiDuTemps(r);
    expect(e.collations).toEqual({ collation1: t(10), collation2: t(15) });
    expect(nombreDeRepasDe(e)).toBe(5);
    const plat = section.replace(/\s+/g, ' ');
    expect(plat).toContain('collation du matin 10 h 00');
    expect(plat).toContain("collation de l'après-midi 15 h 00");
    expect(heureFr(t(7, 30))).toBe('07 h 30');
  });
});

describe('les collations', () => {
  const base: Reperes = {
    lever: t(6),
    pdej: t(7),
    dejeuner: t(12, 30),
    diner: t(19),
    coucher: t(24),
  };

  it('six repas quand tout tient, cinq ou quatre sinon', () => {
    expect(collationsProposees(base)).toEqual({
      collation1: t(9, 30),
      collation2: t(15),
      collation3: t(21, 30),
    });
    expect(nombreDeRepasDe(proposerEmploiDuTemps(base))).toBe(6);
    // Matin trop court (4 h) : ni matin ni soir — le soir est le 6e repas.
    const court = { ...base, dejeuner: t(11) };
    expect(collationsProposees(court)).toEqual({ collation2: t(13, 30) });
  });

  it('après-midi : au milieu quand le trou est trop court', () => {
    const r = { ...base, diner: t(16) };
    // 12 h 30 + 2 h 30 = 15 h, à 1 h du dîner : au milieu, 14 h 15.
    expect(collationsProposees(r).collation2).toBe(t(14, 15));
  });

  it('soir : jamais à moins de 2 h du coucher', () => {
    const r = { ...base, diner: t(18, 30), coucher: t(23) };
    expect(collationsProposees(r).collation3).toBe(t(21));
  });

  it('plafonné par la cible : le soir part d’abord, puis le matin', () => {
    expect(nombreDeRepasDe(proposerEmploiDuTemps(base, 5))).toBe(5);
    expect(nombreDeRepasDe(proposerEmploiDuTemps(base, 4))).toBe(4);
  });

  it('retirer : jamais l’après-midi ; le matin emporte le soir', () => {
    const e = proposerEmploiDuTemps(base);
    expect(retirerCollation(e, 'collation2')).toBe(e);
    expect(retirerCollation(e, 'collation1').collations).toEqual({ collation2: t(15) });
    expect(nombreDeRepasDe(retirerCollation(e, 'collation3'))).toBe(5);
  });

  it('déplacer : au quart d’heure, jamais à moins de 1 h 30 d’un voisin', () => {
    const e = proposerEmploiDuTemps(base);
    expect(deplacer(e, 'collation2', 1).collations.collation2).toBe(t(15, 15));
    const colle = { ...e, collations: { ...e.collations, collation2: t(17, 30) } };
    expect(deplacer(colle, 'collation2', 1)).toBe(colle); // 17 h 45 → à 1 h 15 du dîner : refusé
    expect(deplacer(e, 'pdej', -1).pdej).toBe(t(6, 45));
  });

  it('un trou de plus de 5 h est signalé, rien n’est imposé', () => {
    expect(longsTrous(proposerEmploiDuTemps(base))).toEqual([]);
    const long = proposerEmploiDuTemps({ ...base, pdej: t(6, 30), dejeuner: t(13) }, 4);
    expect(longsTrous(long)).toEqual([{ de: 'pdej', a: 'dejeuner', minutes: t(6, 30) }]);
  });

  it('les heures des repas et le prochain repas', () => {
    const e = proposerEmploiDuTemps(base, 5);
    expect(heuresDesRepas(e)).toEqual({
      pdej: t(7),
      collation1: t(9, 30),
      dejeuner: t(12, 30),
      collation2: t(15),
      diner: t(19),
    });
    expect(prochainRepas(e, t(10))).toEqual({ repas: 'dejeuner', heure: t(12, 30) });
    expect(prochainRepas(e, t(20))).toBeNull();
  });
});
