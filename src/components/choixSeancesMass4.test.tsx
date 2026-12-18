/**
 * Le choix « 4 ou 5 séances » de MASS CONGESTION, à l'écran
 * (`regles-mass-cinq-seances.md` §3) :
 * - 4 séances : aucune question d'accent ;
 * - 5 séances : les quatre groupes, CHACUN avec le jour où sa séance revient
 *   (lu dans le moteur, jamais écrit en dur) ; tant qu'aucun n'est choisi, le
 *   choix est incomplet et la semaine n'est pas annoncée ;
 * - le composant n'écrit rien : seuls le démarrage et les Réglages enregistrent ;
 * - la carte des Réglages dit la semaine d'effet AVANT le bouton, et ne
 *   s'affiche que sous MASS CONGESTION.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ACCENTS_MASS4,
  jourRepete,
  nomDuJour,
  titreDeLAccent,
} from '../programmes/mass4/cinqSeances';
import {
  ChoixSeancesMass4,
  accentDuChoix,
  choixComplet,
  choixDepuisAccent,
  type ChoixSeances,
} from './ChoixSeancesMass4';

const rendu = (choix: ChoixSeances, desactive = false) =>
  renderToStaticMarkup(
    <ChoixSeancesMass4 choix={choix} onChange={() => {}} desactive={desactive} />,
  );

describe('« Combien de séances par semaine ? »', () => {
  it('4 séances : pas de question d’accent, la semaine d’origine', () => {
    const html = rendu({ seances: 4 });
    expect(html).toContain('Combien de séances par semaine ?');
    expect(html).not.toContain('mettre l’accent');
    expect(html).toContain('Ta semaine : lundi, mardi, jeudi, samedi.');
  });

  it('5 séances sans groupe : les quatre groupes avec leur jour, choix incomplet, semaine pas annoncée', () => {
    const choix: ChoixSeances = { seances: 5, accent: null };
    const html = rendu(choix);
    expect(html).toContain('Sur quel groupe veux-tu mettre l’accent ?');
    for (const a of ACCENTS_MASS4) {
      expect(html).toContain(`data-accent="${a.id}"`);
      expect(html).toContain(
        `La séance « ${titreDeLAccent(a.id)} » revient le ${nomDuJour(jourRepete(a.id)!)}.`,
      );
    }
    expect(html).not.toContain('Ta semaine');
    expect(choixComplet(choix)).toBe(false);
    expect(accentDuChoix(choix)).toBeNull();
  });

  it('5 séances, Épaules : le groupe est marqué, la semaine compte le mercredi', () => {
    const html = rendu({ seances: 5, accent: 'epaules' });
    expect(html).toMatch(/aria-pressed="true"[^>]*data-accent="epaules"/);
    expect(html).toMatch(/aria-pressed="false"[^>]*data-accent="dos"/);
    expect(html).toContain('Ta semaine : lundi, mardi, mercredi, jeudi, samedi.');
    expect(html).toContain('revient le mercredi');
  });

  it('désactivé (dernière semaine) : plus aucun bouton ne se touche', () => {
    const html = rendu({ seances: 5, accent: 'dos' }, true);
    const boutons = html.match(/<button[^>]*>/g) ?? [];
    expect(boutons.length).toBe(6);
    for (const b of boutons) expect(b).toContain('disabled');
  });

  it('aller-retour entre l’accent en base et le choix à l’écran', () => {
    expect(choixDepuisAccent(null)).toEqual({ seances: 4 });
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
    const bouton = CARTE.indexOf('Enregistrer\n');
    expect(effet).toBeGreaterThan(-1);
    expect(bouton).toBeGreaterThan(effet);
    expect(CARTE).toContain('etat.semaineDEffet');
    expect(CARTE).toContain('Les semaines déjà commencées gardent leur forme.');
    // C'est la base qui calcule la semaine : l'écran ne la passe jamais au geste.
    expect(CARTE).toMatch(/choisirFormuleMass4\(accentDuChoix\(choix\), isoDuJour\(\)\)/);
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
