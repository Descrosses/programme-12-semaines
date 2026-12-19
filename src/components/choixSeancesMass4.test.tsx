/**
 * Le choix « 4 ou 5 séances » de MASS CONGESTION, à l'écran
 * (`regles-mass-cinq-seances.md` §5) :
 * - 4 séances : aucune question d'accent ;
 * - 5 séances : les quatre groupes en deux rangées de deux ; le groupe CHOISI
 *   dit ses deux jours et ce que la 2e séance n'a plus, UNE fois, dessous
 *   (lu dans le moteur, jamais écrit en dur) ; tant qu'aucun n'est choisi, le
 *   choix est incomplet et la semaine n'est pas annoncée ; le choix fait, la
 *   grille « Ma semaine » (§7) montre la semaine, repos compris ;
 * - le composant n'écrit rien : seuls le démarrage et les Réglages enregistrent ;
 * - la carte des Réglages est REPLIÉE (ce qui est en place, « Modifier ») ;
 *   ouverte, elle dit la semaine d'effet AVANT le bouton ; elle ne s'affiche
 *   que sous MASS CONGESTION.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ACCENTS_MASS4, phraseDeLAccent } from '../programmes/mass4/cinqSeances';
import { TEXTES_MA_SEMAINE } from '../programmes/mass4/maSemaine';
import { DERNIERE_SEMAINE, MODIFIER, SeancesRepliees, formeCourte } from './ReglageSeancesMass4';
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

  it('5 séances sans groupe : les quatre groupes, aucune phrase, choix incomplet, semaine pas annoncée', () => {
    const choix: ChoixSeances = { seances: 5, accent: null };
    const html = rendu(choix);
    expect(html).toContain('Sur quel groupe veux-tu mettre l’accent ?');
    for (const a of ACCENTS_MASS4) {
      expect(html).toContain(`data-accent="${a.id}"`);
      expect(html).not.toContain(phraseDeLAccent(a.id));
    }
    expect(html).not.toContain('data-phrase-accent');
    expect(html).not.toContain('data-ma-semaine');
    expect(choixComplet(choix)).toBe(false);
    expect(accentDuChoix(choix)).toBeNull();
  });

  it('les quatre groupes tiennent en deux rangées de deux, sans phrase dans le bouton', () => {
    const source = readFileSync('src/components/ChoixSeancesMass4.tsx', 'utf8');
    const css = readFileSync('src/components/ChoixSeancesMass4.module.css', 'utf8');
    const groupes = source.slice(source.indexOf('aria-labelledby="mass4-q-accent"') - 200);
    expect(groupes.slice(0, 200)).toContain('${styles.choix} ${styles.deux}');
    expect(css).toMatch(/\.deux \{\s*grid-template-columns: 1fr 1fr;/);
    // Le bouton d'un groupe ne porte que son nom : la phrase est dessous.
    const html = rendu({ seances: 5, accent: 'jambes' });
    for (const b of html.match(/<button[^>]*data-accent[^>]*>.*?<\/button>/g) ?? []) {
      expect(b).not.toContain('Lundi');
    }
  });

  it('le groupe choisi dit ses deux jours UNE fois, sous les quatre groupes', () => {
    for (const a of ACCENTS_MASS4) {
      const html = rendu({ seances: 5, accent: a.id });
      const phrases = html.match(/<p[^>]*data-phrase-accent[^>]*>(.*?)<\/p>/g) ?? [];
      expect(phrases).toHaveLength(1);
      expect(phrases[0]).toContain(phraseDeLAccent(a.id));
      // La phrase vient APRÈS le dernier groupe, AVANT « Ma semaine ».
      expect(html.indexOf('data-phrase-accent')).toBeGreaterThan(html.lastIndexOf('data-accent='));
      expect(html.indexOf('data-phrase-accent')).toBeLessThan(html.indexOf('data-ma-semaine'));
      // Le lecteur d'écran la rattache au groupe choisi, et à lui seul.
      expect(html).toMatch(
        new RegExp(`aria-describedby="mass4-phrase-accent"[^>]*data-accent="${a.id}"`),
      );
      expect(html.match(/aria-describedby="mass4-phrase-accent"/g)).toHaveLength(1);
      for (const autre of ACCENTS_MASS4) {
        if (phraseDeLAccent(autre.id) !== phraseDeLAccent(a.id)) {
          expect(html).not.toContain(phraseDeLAccent(autre.id));
        }
      }
    }
  });

  it('la phrase suit la semaine PLACÉE par la personne', () => {
    const places = { jambes: 0, dos: 1, pecs: 2, deuxieme: 3, epaules: 5 } as const;
    const html = rendu({ seances: 5, accent: 'jambes', places });
    expect(html).toContain(phraseDeLAccent('jambes', places));
    expect(phraseDeLAccent('jambes', places)).toContain('Jeudi');
    expect(html).not.toContain(phraseDeLAccent('jambes'));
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

  it('à la dernière semaine, la carte le dit et n’offre plus « Modifier »', () => {
    expect(DERNIERE_SEMAINE).toContain('il n’y a plus de semaine à changer');
    const html = renderToStaticMarkup(
      <SeancesRepliees accent="dos" places={undefined} ferme onModifier={() => {}} />,
    );
    expect(html).toContain(DERNIERE_SEMAINE);
    expect(html).not.toContain('<button');
    expect(CARTE).toContain('desactive={ferme}');
  });

  it('la carte est REPLIÉE à l’ouverture : ce qui est en place, la semaine, « Modifier »', () => {
    expect(CARTE).toContain('const [ouverte, setOuverte] = useState(false);');
    expect(formeCourte(null)).toBe('4 séances');
    expect(formeCourte('jambes')).toBe('5 séances · accent Jambes');
    const html = renderToStaticMarkup(
      <SeancesRepliees accent="jambes" places={undefined} ferme={false} onModifier={() => {}} />,
    );
    expect(html).toContain('5 séances · accent Jambes');
    expect(semaineLue(html)).toEqual([
      'lundi : Jambes, complète',
      'mardi : Dos',
      'mercredi : Pecs',
      'jeudi : repos',
      'vendredi : Jambes, 2e',
      'samedi : Épaules',
      'dimanche : repos',
    ]);
    // UN bouton, « Modifier » : ni les deux nombres, ni les groupes, ni la grille.
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toMatch(/<button[^>]*data-modifier-seances[^>]*>Modifier<\/button>/);
    expect(MODIFIER).toBe('Modifier');
    expect(html).not.toContain('data-seances');
    expect(html).not.toContain('data-grille');
  });

  it('repliée, elle montre la semaine PLACÉE par la personne', () => {
    const html = renderToStaticMarkup(
      <SeancesRepliees
        accent={null}
        places={{ epaules: 0, dos: 2, pecs: 4, jambes: 5 }}
        ferme={false}
        onModifier={() => {}}
      />,
    );
    expect(html).toContain('4 séances');
    expect(semaineLue(html)).toEqual([
      'lundi : Épaules',
      'mardi : repos',
      'mercredi : Dos',
      'jeudi : repos',
      'vendredi : Pecs',
      'samedi : Jambes',
      'dimanche : repos',
    ]);
  });

  it('un changement prévu se lit carte repliée, et enregistrer la replie', () => {
    const prevu = CARTE.indexOf('data-prevu');
    expect(prevu).toBeGreaterThan(-1);
    expect(prevu).toBeLessThan(CARTE.indexOf('{!ouverte ? ('));
    const enregistrer = CARTE.slice(CARTE.indexOf('async function enregistrer'));
    expect(enregistrer.slice(0, enregistrer.indexOf('onChange();'))).toContain(
      'setOuverte(false);',
    );
  });

  it('les textes de la carte repliée sont ceux du .md', () => {
    // Le .md est écrit sur des lignes de 78 caractères : les retours à la ligne ne comptent pas.
    const md = readFileSync('regles-mass-cinq-seances.md', 'utf8').replace(/\s+/g, ' ');
    for (const t of [formeCourte('jambes'), `« ${MODIFIER} »`, DERNIERE_SEMAINE]) {
      expect(md).toContain(t);
    }
  });

  it('enregistrer prévient l’appli : le calendrier se recharge', () => {
    const enregistrer = CARTE.slice(CARTE.indexOf('async function enregistrer'));
    expect(enregistrer.slice(0, enregistrer.indexOf('\n  }\n'))).toContain('onChange();');
  });
});
