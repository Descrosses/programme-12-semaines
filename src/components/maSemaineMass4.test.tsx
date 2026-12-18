/**
 * « Ma semaine » à l'écran (`regles-mass-cinq-seances.md` §7) :
 * - le résumé, puis la grille : une ligne par séance, sept cases, chacune
 *   « ici », « ouverte » ou « fermée » comme le moteur le dit ;
 * - les règles se lisent dessous, celles de la formule ;
 * - « Annuler » et « Revenir à la semaine proposée » n'existent que s'il y a
 *   quelque chose à défaire ;
 * - le composant n'écrit rien en base, et ne porte aucune règle de thème ;
 * - les cases gardent 48 px de haut (leur largeur est l'écart du §7.7).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ACCENTS_MASS4,
  clesDe,
  type AccentMass4,
  type PlacesMass4,
} from '../programmes/mass4/cinqSeances';
import {
  REGLES_MA_SEMAINE,
  TEXTES_MA_SEMAINE,
  jourOuvert,
  placesProposees,
  reglesAffichees,
} from '../programmes/mass4/maSemaine';
import { MaSemaineMass4 } from './MaSemaineMass4';

/** La grille OUVERTE (« Modifier ma semaine » touché), sauf mention contraire. */
const rendu = (
  accent: AccentMass4 | null,
  places?: PlacesMass4,
  desactive = false,
  ouverte = true,
) =>
  renderToStaticMarkup(
    <MaSemaineMass4
      accent={accent}
      places={places}
      onChange={() => {}}
      desactive={desactive}
      ouverteAuDepart={ouverte}
    />,
  );

describe('« Ma semaine » — placer ses séances est FACULTATIF', () => {
  it('d’abord la semaine de l’appli : le résumé, la question, pas de grille', () => {
    for (const accent of [null, ...ACCENTS_MASS4.map((a) => a.id)]) {
      const html = rendu(accent, undefined, false, false);
      expect(html).toContain('data-resume');
      expect(html).toContain(TEXTES_MA_SEMAINE.proposeeParAppli);
      // La question de Guillaume, mot pour mot, puis le bouton qui y répond.
      expect(TEXTES_MA_SEMAINE.question).toBe('Souhaites-tu organiser ta semaine toi-même ?');
      expect(html).toContain(`>${TEXTES_MA_SEMAINE.question}</p>`);
      expect(html).toContain(`>${TEXTES_MA_SEMAINE.organiser}</button>`);
      expect(html.indexOf('data-resume')).toBeLessThan(html.indexOf(TEXTES_MA_SEMAINE.question));
      expect(html).not.toContain(TEXTES_MA_SEMAINE.modifier);
      expect(html).not.toContain('data-grille');
      expect(html).not.toContain(TEXTES_MA_SEMAINE.consigne);
      expect(html).not.toContain('data-cle=');
      // Les règles restent lisibles sans ouvrir la grille.
      expect(html).toContain('data-regles');
    }
  });

  it('repliée par défaut : sans rien demander, la grille n’est pas rendue', () => {
    const html = renderToStaticMarkup(
      <MaSemaineMass4 accent="jambes" places={undefined} onChange={() => {}} />,
    );
    expect(html).not.toContain('data-grille');
    expect(html).toContain('data-modifier');
    const source = readFileSync('src/components/MaSemaineMass4.tsx', 'utf8');
    expect(source).toContain('ouverteAuDepart = false');
    expect(source).toContain('useState(ouverteAuDepart)');
  });

  it('une semaine déjà placée se dit, et se retrouve sans ouvrir la grille', () => {
    const placee = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 } as PlacesMass4;
    const html = rendu('jambes', placee, false, false);
    expect(html).toContain(TEXTES_MA_SEMAINE.placeeParToi);
    expect(html).not.toContain(TEXTES_MA_SEMAINE.proposeeParAppli);
    // Déjà organisée : plus de question, le bouton dit « Modifier ».
    expect(html).not.toContain(TEXTES_MA_SEMAINE.question);
    expect(html).toContain(`>${TEXTES_MA_SEMAINE.modifier}</button>`);
    expect(html).toContain('aria-label="jeudi : Épaules"');
    expect(html).toContain(TEXTES_MA_SEMAINE.proposee);
    expect(html).not.toContain('data-grille');
  });

  it('grille ouverte : la consigne remplace la phrase, le bouton « Modifier » s’efface', () => {
    const html = rendu('jambes');
    expect(html).toContain('data-grille');
    expect(html).toContain(TEXTES_MA_SEMAINE.consigne);
    expect(html).not.toContain('data-modifier');
    expect(html).not.toContain(TEXTES_MA_SEMAINE.proposeeParAppli);
    expect(html).not.toContain(TEXTES_MA_SEMAINE.question);
  });
});

/** Les cases de la grille : clé de séance, jour, état. */
const cases = (html: string) =>
  [
    ...html.matchAll(
      /<button[^>]*data-cle="([^"]*)"[^>]*data-jour="(\d)"[^>]*data-etat="([^"]*)"/g,
    ),
  ].map((m) => ({ cle: m[1]!, jour: Number(m[2]), etat: m[3]! }));

describe('« Ma semaine » — la grille', () => {
  it('une ligne par séance, sept cases, l’état que dit le moteur', () => {
    for (const accent of [null, ...ACCENTS_MASS4.map((a) => a.id)]) {
      const lues = cases(rendu(accent));
      const cles = clesDe(accent);
      expect(lues.length).toBe(cles.length * 7);
      const proposees = placesProposees(accent);
      for (const c of lues) {
        const attendu =
          proposees[c.cle as keyof PlacesMass4] === c.jour
            ? 'ici'
            : jourOuvert(accent, c.cle as never, c.jour)
              ? 'ouvert'
              : 'ferme';
        expect(c.etat, `${accent} ${c.cle} ${c.jour}`).toBe(attendu);
      }
      expect(lues.filter((c) => c.etat === 'ici').length).toBe(cles.length);
    }
    expect(cases(rendu(null)).filter((c) => c.etat === 'ferme').length).toBe(0);
    expect(cases(rendu('jambes')).filter((c) => c.etat === 'ferme').length).toBe(16);
  });

  it('chaque case se dit au lecteur d’écran : la séance, le jour, fermé ou non', () => {
    const html = rendu('jambes');
    expect(html).toContain('aria-pressed="true" aria-label="Jambes, complète, lundi"');
    expect(html).toContain('aria-pressed="false" aria-label="Jambes, 2e, jeudi"');
    expect(html).toContain('aria-label="Épaules, dimanche : jour fermé"');
    expect(html).toContain('aria-label="vendredi : Jambes, 2e"');
    expect(html).toContain('aria-label="jeudi : repos"');
  });

  it('les places de la personne s’affichent ; fausses, c’est la semaine proposée', () => {
    const placee: PlacesMass4 = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 };
    const ici = (html: string) =>
      cases(html)
        .filter((c) => c.etat === 'ici')
        .map((c) => `${c.cle}:${c.jour}`);
    expect(ici(rendu('jambes', placee))).toEqual([
      'jambes:0',
      'deuxieme:4',
      'dos:1',
      'pecs:5',
      'epaules:3',
    ]);
    expect(ici(rendu('jambes', { ...placee, epaules: 6 }))).toEqual(ici(rendu('jambes')));
  });

  it('rien à défaire tant que rien n’a bougé ; la semaine proposée se retrouve si elle a changé', () => {
    const html = rendu('jambes');
    expect(html).not.toContain(TEXTES_MA_SEMAINE.annuler);
    expect(html).not.toContain(TEXTES_MA_SEMAINE.proposee);
    expect(html).not.toContain('data-annonce');
    const placee = rendu('jambes', { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 });
    expect(placee).toContain(TEXTES_MA_SEMAINE.proposee);
  });

  it('désactivée : plus rien à changer — le résumé seul, ni grille ni bouton', () => {
    const placee = { dos: 0, pecs: 2, jambes: 1, deuxieme: 4, epaules: 5 } as PlacesMass4;
    for (const ouverte of [false, true]) {
      const html = rendu('dos', placee, true, ouverte);
      expect(html).toContain('data-resume');
      expect(html).not.toContain('<button');
      expect(html).not.toContain('data-grille');
      expect(html).not.toContain(TEXTES_MA_SEMAINE.consigne);
      expect(html).not.toContain(TEXTES_MA_SEMAINE.proposee);
      expect(html).toContain(TEXTES_MA_SEMAINE.placeeParToi);
    }
    // Rien de placé, rien à changer : ni phrase ni question.
    expect(rendu('dos', undefined, true, false)).not.toContain(TEXTES_MA_SEMAINE.proposeeParAppli);
    expect(rendu('dos', undefined, true, false)).not.toContain(TEXTES_MA_SEMAINE.question);
  });
});

describe('« Ma semaine » — les règles à l’écran', () => {
  it('repliées, sous la grille : les règles de la formule et leur dernière phrase', () => {
    for (const accent of [null, 'epaules'] as const) {
      const html = rendu(accent);
      const bloc = html.slice(html.indexOf('data-regles'));
      expect(html.indexOf('data-grille')).toBeLessThan(html.indexOf('data-regles'));
      expect(bloc).toContain(`<summary>${REGLES_MA_SEMAINE.titre}</summary>`);
      expect(html).not.toContain('<details open');
      expect((bloc.match(/<li>/g) ?? []).length).toBe(reglesAffichees(accent).length);
      for (const r of reglesAffichees(accent)) {
        expect(bloc).toContain(`<b>${r.regle}</b>`);
        if (r.pourquoi !== null) expect(bloc).toContain(r.pourquoi);
      }
      expect(bloc.includes(REGLES_MA_SEMAINE.deuxieme)).toBe(accent !== null);
      expect(bloc).toContain(
        accent === null ? REGLES_MA_SEMAINE.fin.quatre : REGLES_MA_SEMAINE.fin.cinq,
      );
    }
  });

  it('à 4 séances : ni légende ni aide du jour fermé (aucun ne l’est)', () => {
    const html = rendu(null);
    expect(html).not.toContain(TEXTES_MA_SEMAINE.ferme);
    expect(html).not.toContain(TEXTES_MA_SEMAINE.aide);
    expect(rendu('pecs')).toContain(TEXTES_MA_SEMAINE.aide);
  });
});

describe('« Ma semaine » — ce que le composant ne fait pas', () => {
  const SOURCE = readFileSync('src/components/MaSemaineMass4.tsx', 'utf8');
  const CSS = readFileSync('src/components/MaSemaineMass4.module.css', 'utf8');

  it('il n’écrit rien en base : il rend les places à l’écran qui l’héberge', () => {
    expect(SOURCE).not.toMatch(/from '\.\.\/db\//);
    expect(SOURCE).not.toMatch(/localStorage|fetch\(/);
  });

  it('un jour fermé écrit sa raison, il ne déplace rien', () => {
    const toucher = SOURCE.slice(
      SOURCE.indexOf('function toucher'),
      SOURCE.indexOf('function annuler'),
    );
    expect(toucher.indexOf('raisonJourFerme')).toBeLessThan(toucher.indexOf('placer('));
    // Entre le « jour fermé » et le placement : la raison est écrite, puis on sort.
    const fermeture = toucher.slice(
      toucher.indexOf('if (ferme !== null)'),
      toucher.indexOf('placer('),
    );
    expect(fermeture).toContain('setRaison(');
    expect(fermeture).toContain('return;');
    expect(fermeture).not.toContain('onChange');
  });

  it('aucune règle de thème, des jetons seulement ; les cases gardent 48 px de haut', () => {
    expect(CSS).not.toContain('data-theme');
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    const cellule = CSS.slice(CSS.indexOf('.cellule {'));
    expect(cellule.slice(0, cellule.indexOf('}'))).toContain('height: var(--tap);');
  });
});
