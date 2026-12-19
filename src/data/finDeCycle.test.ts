/**
 * Les textes de la fin de cycle sont ceux de `regles-fin-de-cycle.md` (§6),
 * mot pour mot : le .md fait foi.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conditionsDeFin, minimumDeSeances, testsPrincipaux } from '../engine/finDeCycle';
import { MASS4, moduleMass4 } from '../programmes/mass4/module';
import { MASS_FORCE } from '../programmes/massforce/module';
import { POWER12 } from '../programmes/power12';
import { conditionsLadies } from '../engine/finDeCycle';
import { ORDRE } from '../engine/femmes/avancement';
import { ordreFemmes } from '../engine/femmes/finDeCycle';
import { ordreDuProgramme } from '../programmes/ordreExercices';
import {
  LIGNES_VISIBLES,
  PART_DE_LA_BARRE,
  PART_MINIMALE_DES_SEANCES,
  PROGRAMMES_A_COMBINE_FINAL,
  TEXTES_FIN_DE_CYCLE,
  TEXTES_PROGRESSION,
} from './finDeCycle';

const md = readFileSync(new URL('../../regles-fin-de-cycle.md', import.meta.url), 'utf8');
/* Le .md se lit en lignes de 78 colonnes : on compare sans les retours. */
const plat = md.replace(/\s+/g, ' ');

describe('fin de cycle — les textes viennent du .md', () => {
  it('le lot 1 est validé', () => {
    expect(md).toMatch(/lot 1 VALIDÉ le 19 décembre/);
  });

  for (const [cle, texte] of Object.entries(TEXTES_FIN_DE_CYCLE)) {
    it(`« ${cle} » est écrit dans le .md`, () => {
      expect(plat).toContain(`« ${texte} »`);
    });
  }

  it('la plus grande mesure tient 80 % de la barre, comme l’écrit le §4.3', () => {
    expect(PART_DE_LA_BARRE).toBe(80);
    expect(plat).toContain('tient 80 % de la largeur');
  });

  it('le ton : ni confettis, ni étoiles, ni note', () => {
    const tout = Object.values(TEXTES_FIN_DE_CYCLE).join(' ');
    expect(tout).not.toMatch(/🎉|⭐|🏆|score|note \d|\/ ?20|\/ ?10/i);
  });
});

describe('§1.1 — les deux conditions pour terminer, relues dans le .md', () => {
  const debut = md.indexOf('### 1.1');
  const section = md.slice(debut, md.indexOf('### 1.2')).replace(/\s+/g, ' ');
  const prevues = (prog: {
    semaines: readonly number[];
    joursDeLaSemaine(w: number): readonly unknown[];
  }) => prog.semaines.reduce((n, w) => n + prog.joursDeLaSemaine(w).length, 0);

  it('la révision est validée : « go seuil 80 »', () => {
    expect(plat).toContain('« go seuil 80 »');
  });

  it('le seuil : 80 % des séances, arrondi vers le haut', () => {
    expect(PART_MINIMALE_DES_SEANCES).toBe(80);
    expect(section).toContain('Au moins 80 % des séances du programme sont faites.');
    expect(section).toContain('arrondi vers le haut');
  });

  it('les exemples du .md sont ceux que calcule le code, programme par programme', () => {
    expect(prevues(POWER12)).toBe(65);
    expect(minimumDeSeances(65)).toBe(52);
    expect(section).toContain('POWER, 52 séances sur 65');

    expect(prevues(MASS4)).toBe(16);
    expect(minimumDeSeances(16)).toBe(13);
    const cinq = moduleMass4([{ depuisSemaine: 1, accent: 'jambes' }]);
    expect(prevues(cinq)).toBe(20);
    expect(minimumDeSeances(20)).toBe(16);
    expect(section).toContain('MASS CONGESTION, 13 sur 16 (16 sur 20 à cinq séances)');
  });

  it('seul POWER a un combine final : ses cinq 1RM, nommés comme dans le .md', () => {
    expect([...PROGRAMMES_A_COMBINE_FINAL]).toEqual(['power12']);
    expect(section).toContain('Seul POWER en a un.');
    const noms = testsPrincipaux('power12').map((t) => t.libelle);
    expect(noms).toHaveLength(5);
    expect(section).toContain(`${noms.join(', ')}.`);
    for (const id of ['mass4', 'mass-force', 'perso-abc-1', 'femmes8'])
      expect(testsPrincipaux(id), id).toEqual([]);
  });

  it('MASS FORCE : aucune condition de combine, 80 % de ses séances', () => {
    const n = prevues(MASS_FORCE);
    const c = conditionsDeFin({
      prog: MASS_FORCE,
      programmeId: 'mass-force',
      seances: [],
      combineFinal: null,
    });
    expect(c.prevues).toBe(n);
    expect(c.minimum).toBe(Math.ceil(n * 0.8));
    expect(c.testsManquants).toEqual([]);
  });
});

describe('§8 — le lot 2, relu dans le .md', () => {
  const debut = md.indexOf('## 8. Lot 2');
  const section = md.slice(debut).replace(/\s+/g, ' ');
  const sous = (titre: string, fin: string) =>
    md.slice(md.indexOf(titre), md.indexOf(fin)).replace(/\s+/g, ' ');

  it('le lot 2 est validé, sans les barres', () => {
    expect(md).toContain('## 8. Lot 2 — VALIDÉ le 19 décembre');
    expect(section).toContain('« on reste sur ton premier choix, pas les barres comme Power »');
    expect(section).toContain('ni barre, ni note, ni classement');
    // La version à barres a été écartée : sa règle n'est plus dans le .md.
    expect(section).not.toContain('Une barre par exercice');
    expect(section).not.toContain('barre de synthèse');
  });

  for (const [cle, texte] of Object.entries(TEXTES_PROGRESSION)) {
    it(`« ${cle} » est écrit au §8.5`, () => {
      expect(sous('### 8.5', '### 8.6')).toContain(`« ${texte} »`);
    });
  }

  it('le ton : ni note, ni étoile, ni classement', () => {
    const tout = Object.values(TEXTES_PROGRESSION).join(' ');
    expect(tout).not.toMatch(/🎉|⭐|🏆|score|classement|note \d|\/ ?20|\/ ?10/i);
  });

  it('six lignes visibles au plus', () => {
    expect(LIGNES_VISIBLES).toBe(6);
    expect(sous('### 8.2', '### 8.3')).toContain('Six lignes au plus, visibles');
  });

  it('§8.2 — les ouvertures de MASS CONGESTION sont celles que nomme le .md', () => {
    const { ouvertures, ordre } = ordreDuProgramme(MASS4);
    expect(ouvertures).toEqual([
      'oiseau-machine',
      'tirage-vertical-supination',
      'ecarte-poulie-basse',
      'squat-smith',
    ]);
    expect(sous('### 8.2', '### 8.3')).toContain(
      'oiseau à la machine, tirage vertical prise supination, écarté poulie basse, squat Smith',
    );
    // L'ordre du programme : chaque exercice une fois.
    expect(new Set(ordre).size).toBe(ordre.length);
    expect(ordre).toHaveLength(30);
  });

  it('§8.2 — MASS FORCE : ses quatre mouvements évalués ouvrent ses séances', () => {
    const { ouvertures } = ordreDuProgramme(MASS_FORCE);
    expect(ouvertures).toHaveLength(4);
    expect(sous('### 8.2', '### 8.3')).toContain('ses quatre mouvements évalués');
  });

  it('§8.2 — une séance déplacée (5 séances) ne change pas les ouvertures', () => {
    const cinq = moduleMass4([{ depuisSemaine: 1, accent: 'jambes' }]);
    expect(cinq).not.toBe(MASS4);
    expect(ordreDuProgramme(cinq).ouvertures.sort()).toEqual(
      ordreDuProgramme(MASS4).ouvertures.sort(),
    );
  });

  it('§8.2 — LADIES : le premier exercice de chacune de ses trois phases', () => {
    expect(ordreFemmes().ouvertures).toHaveLength(6);
    expect(sous('### 8.2', '### 8.3')).toContain(
      'le premier exercice de chacune de ses trois phases',
    );
  });

  it('§8.4 — LADIES : 24 séances « faites » sur 30', () => {
    const regle = sous('### 8.4', '### 8.5');
    expect(ORDRE).toHaveLength(30);
    expect(conditionsLadies({ faites: 24, total: ORDRE.length })).toMatchObject({
      minimum: 24,
      remplies: true,
    });
    expect(conditionsLadies({ faites: 23, total: ORDRE.length }).remplies).toBe(false);
    expect(regle).toContain('24 séances « faites » sur 30');
    expect(regle).toContain('« non faite » ne compte pas');
    expect(regle).toContain('La clôture reste automatique');
  });
});
