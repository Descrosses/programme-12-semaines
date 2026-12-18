/**
 * Le choix « 4 ou 5 séances » de MASS CONGESTION, à l'écran
 * (`regles-mass-cinq-seances.md` §5) :
 * - 4 séances : aucune question d'accent ;
 * - 5 séances : les quatre groupes, CHACUN avec ses deux jours et ce que la
 *   2e séance n'a plus (lu dans le moteur, jamais écrit en dur) ; tant
 *   qu'aucun n'est choisi, le choix est incomplet et la semaine n'est pas
 *   annoncée ; le choix fait, la grille « Ma semaine » (§7) montre la
 *   semaine, repos compris ;
 * - le composant n'écrit rien : seuls le démarrage et les Réglages enregistrent ;
 * - la carte des Réglages dit la semaine d'effet AVANT le bouton, et ne
 *   s'affiche que sous MASS CONGESTION.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ACCENTS_MASS4, phraseDeLAccent } from '../programmes/mass4/cinqSeances';
import { TEXTES_MA_SEMAINE } from '../programmes/mass4/maSemaine';
import {
  ChoixSeancesMass4,
  accentDuChoix,
  choixComplet,
  choixDepuisAccent,
  type ChoixSeances,
} from './ChoixSeancesMass4';

/** Le résumé de « Ma semaine », tel que le lecteur d'écran le dit. */
const semaineLue = (html: string): string[] =>
  [...html.matchAll(/<li[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]!);

const rendu = (choix: ChoixSeances, desactive = false) =>
  renderToStaticMarkup(
    <ChoixSeancesMass4 choix={choix} onChange={() => {}} desactive={desactive} />,
  );

describe('« Combien de séances par semaine ? »', () => {
  it('4 séances : pas de question d’accent, la semaine d’origine', () => {
    const html = rendu({ seances: 4 });
    expect(html).toContain('Combien de séances par semaine ?');
    expect(html).not.toContain('mettre l’accent');
    expect(semaineLue(html)).toEqual([
      'lundi : Épaules',
      'mardi : Dos',
      'mercredi : repos',
      'jeudi : Pecs',
      'vendredi : repos',
      'samedi : Jambes',
      'dimanche : repos',
    ]);
  });

  it('5 séances sans groupe : les quatre groupes avec leurs deux jours, choix incomplet, semaine pas annoncée', () => {
    const choix: ChoixSeances = { seances: 5, accent: null };
    const html = rendu(choix);
    expect(html).toContain('Sur quel groupe veux-tu mettre l’accent ?');
    for (const a of ACCENTS_MASS4) {
      expect(html).toContain(`data-accent="${a.id}"`);
      expect(html).toContain(phraseDeLAccent(a.id));
    }
    expect(html).not.toContain('data-ma-semaine');
    expect(choixComplet(choix)).toBe(false);
    expect(accentDuChoix(choix)).toBeNull();
  });

  it('5 séances, Épaules : le groupe est marqué, la semaine se lit dans « Ma semaine »', () => {
    const html = rendu({ seances: 5, accent: 'epaules' });
    expect(html).toMatch(/aria-pressed="true"[^>]*data-accent="epaules"/);
    expect(html).toMatch(/aria-pressed="false"[^>]*data-accent="dos"/);
    expect(html).toContain('sans les triceps ni les biceps');
    expect(semaineLue(html)).toEqual([
      'lundi : Épaules, complète',
      'mardi : Dos',
      'mercredi : Pecs',
      'jeudi : repos',
      'vendredi : Épaules, 2e',
      'samedi : Jambes',
      'dimanche : repos',
    ]);
  });

  it('des jours placés par la personne : c’est SA semaine qui s’affiche', () => {
    const html = rendu({
      seances: 5,
      accent: 'jambes',
      places: { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 },
    });
    expect(semaineLue(html)).toEqual([
      'lundi : Jambes, complète',
      'mardi : Dos',
      'mercredi : repos',
      'jeudi : Épaules',
      'vendredi : Jambes, 2e',
      'samedi : Pecs',
      'dimanche : repos',
    ]);
  });

  it('changer de nombre ou de groupe repose la semaine proposée (les places ne suivent pas)', () => {
    const source = readFileSync('src/components/ChoixSeancesMass4.tsx', 'utf8');
    expect(source).toContain('onChange(n === 4 ? { seances: 4 } : { seances: 5, accent: null })');
    expect(source).toContain('onChange({ seances: 5, accent: a.id })');
    expect(source).toContain("key={accent ?? 'quatre'}");
  });

  it('désactivé (dernière semaine) : plus aucun bouton ne se touche', () => {
    const html = rendu({ seances: 5, accent: 'dos' }, true);
    const boutons = html.match(/<button[^>]*>/g) ?? [];
    // 2 nombres, 4 groupes ; plus rien à changer : ni grille ni « Modifier ma semaine ».
    expect(boutons.length).toBe(6);
    expect(html).toContain('data-resume');
    for (const b of boutons) expect(b).toContain('disabled');
  });

  it('aller-retour entre l’accent en base et le choix à l’écran', () => {
    expect(choixDepuisAccent(null)).toEqual({ seances: 4 });
    expect(choixDepuisAccent('dos', { dos: 0 })).toEqual({
      seances: 5,
      accent: 'dos',
      places: { dos: 0 },
    });
    expect(accentDuChoix(choixDepuisAccent('pecs'))).toBe('pecs');
    expect(choixComplet({ seances: 4 })).toBe(true);
  });

  it('le composant n’écrit rien en base', () => {
    const source = readFileSync('src/components/ChoixSeancesMass4.tsx', 'utf8');
    expect(source).not.toMatch(/from '\.\.\/db\//);
  });
});

describe('Réglages — « Séances par semaine »', () => {
  const CARTE = readFileSync('src/components/ReglageSeancesMass4.tsx', 'utf8');
  const REGLAGES = readFileSync('src/screens/SettingsScreen.tsx', 'utf8');

  it('la carte n’existe que sous MASS CONGESTION', () => {
    expect(REGLAGES).toContain("programme.id === 'mass4' && <ReglageSeancesMass4");
  });

  it('la semaine d’effet est dite AVANT le bouton, et vient de la base', () => {
    const effet = CARTE.indexOf('Le changement vaudra à partir de la semaine');
    const bouton = CARTE.indexOf('{TEXTES_MA_SEMAINE.enregistrer}');
    expect(TEXTES_MA_SEMAINE.enregistrer).toBe('Enregistrer ma semaine');
    expect(effet).toBeGreaterThan(-1);
    expect(bouton).toBeGreaterThan(effet);
    expect(CARTE).toContain('etat.semaineDEffet');
    expect(CARTE).toContain('Les semaines déjà commencées gardent leur forme.');
    // C'est la base qui calcule la semaine : l'écran ne la passe jamais au geste.
    expect(CARTE).toMatch(
      /choisirFormuleMass4\(accentDuChoix\(choix\), isoDuJour\(\), choix\.places\)/,
    );
  });

  it('rien à enregistrer tant que le choix n’a pas changé ou n’est pas complet', () => {
    expect(CARTE).toContain('disabled={!change || !choixComplet(choix)}');
  });

  it('à la dernière semaine, la carte le dit et le choix ne se touche plus', () => {
    expect(CARTE).toContain('il n’y a plus de semaine à changer');
    expect(CARTE).toContain('desactive={ferme}');
  });

  it('enregistrer prévient l’appli : le calendrier se recharge', () => {
    const enregistrer = CARTE.slice(CARTE.indexOf('async function enregistrer'));
    expect(enregistrer.slice(0, enregistrer.indexOf('\n  }\n'))).toContain('onChange();');
  });
});
