/**
 * Le calendrier souple à l'écran (`regles-calendrier-souple.md`).
 *
 * Ce que ces tests figent :
 * - la carte « Tu reprends ? » écrit l'exemple du .md MOT POUR MOT : le
 *   constat d'abord, puis les deux boutons avec leurs conséquences ;
 * - la phrase de prudence et le lien « recommencer » dès 3 semaines, jamais
 *   avant ; aucun kilo, aucun pourcentage nulle part ;
 * - « En retard cette semaine » : deux gestes par séance, rien sans retard ;
 * - Réglages : seule la pause retirable porte « Retirer » ;
 * - TOUS les écrans qui lisent le calendrier lui passent les pauses du cycle
 *   (sinon deux vérités pour la même séance) ;
 * - la carte n'écrit qu'au bouton.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { schedule, type PauseCalendrier } from '../engine/calendar';
import { etatDesSeances, repriseProposee } from '../engine/calendrierSouple';
import { MODULES } from '../programmes/registre';
import {
  BlocPauseEnCours,
  BlocReprise,
  LignePause,
  ListeEnRetard,
  ListePauses,
} from './CalendrierSouple';

const POWER = MODULES.find((m) => m.id === 'power12')!;
const DEBUT = '2026-11-02';
const PLAN = schedule(DEBUT, POWER);
const texte = (h: string) =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
/** Le .md écrit des apostrophes droites, l'écran des typographiques. */
const droit = (t: string) => t.replace(/’/g, "'");

const faites = (week: number, day: number) =>
  PLAN.filter((s) => s.week < week || (s.week === week && s.day <= day)).map((s) => ({
    week: s.week,
    day: s.day,
    status: 'done',
  }));

function carte(todayIso: string, jusqua: [number, number] = [5, 2]) {
  const reprise = repriseProposee(PLAN, todayIso, etatDesSeances(faites(...jusqua), []))!;
  return renderToStaticMarkup(
    <BlocReprise
      reprise={reprise}
      todayIso={todayIso}
      onReprendre={() => {}}
      onContinuer={() => {}}
    />,
  );
}

const md = readFileSync(new URL('../../regles-calendrier-souple.md', import.meta.url), 'utf8');

describe('la carte « Tu reprends ? »', () => {
  it('écrit l’exemple du .md mot pour mot', () => {
    const debut = md.indexOf('> **Tu reprends ?**');
    const bloc = md
      .slice(debut, md.indexOf('### « Reprendre où j', debut))
      .replace(/^>\s?/gm, '')
      .replace(/\*\*/g, '')
      .replace(/ — /g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    expect(bloc).toContain('Les 13 séances passées sont marquées « non faites ».');
    // L'exemple est une pause de 3 semaines : la carte y ajoute la prudence.
    const ecran = droit(texte(carte('2026-12-28')));
    expect(ecran.startsWith(bloc)).toBe(true);
  });

  it('le constat avant la proposition, deux boutons, la reprise mise en avant', () => {
    const h = carte('2026-12-28');
    expect(h.indexOf('Ta dernière séance')).toBeLessThan(h.indexOf('<button'));
    expect(h.match(/<button/g)).toHaveLength(2);
    expect(h).toMatch(/<button[^>]*data-premier[^>]*><b>Reprendre où j’en étais<\/b>/);
    expect(h).toMatch(/<button type="button" class="[^"]*"><b>Continuer au calendrier<\/b>/);
  });

  it('prudence et lien « recommencer » dès 3 semaines de pause, jamais avant', () => {
    const deux = carte('2026-12-25');
    expect(deux).not.toContain('data-prudence');
    expect(texte(deux)).not.toContain('trop lourdes');
    const trois = carte('2026-12-28');
    expect(trois).toContain('data-prudence');
    const phrase = md
      .slice(
        md.indexOf('> Après plus de 2 semaines sans séance'),
        md.indexOf('Le nombre suit la pause'),
      )
      .replace(/^\s*>\s?/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
    expect(droit(texte(trois))).toContain(phrase);
    expect(trois).toContain('href="#/parcours"');
    // Pause de 5 semaines (31 jours de retard) : la phrase suit, sans arrondir vers le haut.
    expect(texte(carte('2027-01-11'))).toContain('Après plus de 4 semaines sans séance');
  });

  it('aucun kilo, aucun pourcentage : rien n’est baissé ni chiffré', () => {
    for (const jour of ['2026-12-18', '2026-12-28', '2027-03-01']) {
      expect(texte(carte(jour))).not.toMatch(/\bkg\b|%|1RM/);
    }
  });

  it('une seule séance passée, aucune séance commencée, calendrier terminé', () => {
    // Reprise le lundi S6 (14 décembre), retour le mardi 22 : S6 lundi… dimanche = 5, puis S7 lundi.
    const une = repriseProposee(PLAN, '2026-11-09', etatDesSeances([], []))!;
    const h = texte(
      renderToStaticMarkup(
        <BlocReprise
          reprise={une}
          todayIso="2026-11-09"
          onReprendre={() => {}}
          onContinuer={() => {}}
        />,
      ),
    );
    expect(h).toContain('Tu n’as pas encore commencé de séance.');
    expect(h).toContain('Depuis, 5 séances sont passées au calendrier.');
    expect(h).toContain('Lundi, semaine de test, le lundi 09 novembre.');
    expect(h).toContain('Semaine 1 dès aujourd’hui.');

    const fini = texte(carte('2027-03-01', [11, 6]));
    expect(fini).toContain('Le calendrier du programme est terminé.');
    // Un jour de repos : la suite du calendrier est datée, pas « dès aujourd'hui ».
    expect(texte(carte('2026-12-29'))).toContain('Semaine 8, à partir du mercredi 30 décembre.');
  });

  it('pendant une pause posée : la date de reprise, et où la retirer', () => {
    const h = texte(
      renderToStaticMarkup(
        <BlocPauseEnCours reprise={{ week: 5, day: 4, date: '2027-01-01', label: 'Vendredi' }} />,
      ),
    );
    expect(h).toContain('Reprise vendredi 01 janvier');
    expect(h).toContain('Vendredi, semaine 5.');
    expect(h).toContain('se retire dans Réglages');
  });
});

describe('« En retard cette semaine », Semaine et Réglages', () => {
  it('rien sans retard ; sinon deux gestes par séance', () => {
    expect(
      renderToStaticMarkup(<ListeEnRetard lignes={[]} onOpen={() => {}} onNonFaite={() => {}} />),
    ).toBe('');
    const h = renderToStaticMarkup(
      <ListeEnRetard
        lignes={[
          { seance: PLAN.find((s) => s.week === 5 && s.day === 2)!, titre: 'Haut du corps' },
          { seance: PLAN.find((s) => s.week === 5 && s.day === 4)!, titre: '' },
        ]}
        onOpen={() => {}}
        onNonFaite={() => {}}
      />,
    );
    expect(texte(h)).toContain('En retard cette semaine');
    expect(texte(h)).toContain('Mercredi Haut du corps');
    expect(h.match(/<button/g)).toHaveLength(4);
    expect(h.match(/>Ouvrir</g)).toHaveLength(2);
    expect(h.match(/>Non faite</g)).toHaveLength(2);
  });

  it('Réglages : seule la pause retirable porte « Retirer »', () => {
    const a: PauseCalendrier = { semaine: 3, jour: 0, semaines: 1, poseLe: '2026-11-30' };
    const b: PauseCalendrier = { semaine: 5, jour: 4, semaines: 3, poseLe: '2026-12-28' };
    expect(
      renderToStaticMarkup(<ListePauses pauses={[]} retirable={null} onRetirer={() => {}} />),
    ).toBe('');
    const h = renderToStaticMarkup(
      <ListePauses pauses={[a, b]} retirable={b} onRetirer={() => {}} />,
    );
    expect(texte(h)).toContain('Pause de 1 semaine avant Lundi, semaine 3');
    expect(texte(h)).toContain('Pause de 3 semaines avant Vendredi, semaine 5');
    expect(h.match(/<button/g)).toHaveLength(1);
    expect(h.indexOf('Vendredi, semaine 5')).toBeLessThan(h.indexOf('<button'));
    const fige = renderToStaticMarkup(
      <ListePauses pauses={[a, b]} retirable={null} onRetirer={() => {}} />,
    );
    expect(fige).not.toContain('<button');
    expect(texte(fige)).toContain('cette pause ne se retire plus');
  });

  it('Semaine : la ligne « Pause de 3 semaines »', () => {
    expect(texte(renderToStaticMarkup(<LignePause semaines={3} />))).toBe('Pause de 3 semaines');
    const semaine = readFileSync(new URL('../screens/WeekScreen.tsx', import.meta.url), 'utf8');
    expect(semaine).toContain('<LignePause key=');
    expect(semaine).toContain('p.semaine === week && p.jour === day');
  });
});

describe('le branchement', () => {
  const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

  it('tous les écrans qui lisent le calendrier lui passent les pauses du cycle', () => {
    const fichiers = [
      '../App.tsx',
      '../components/VisualTracking.tsx',
      '../state/useSessionData.ts',
      '../db/repo.ts',
      '../screens/WeekScreen.tsx',
      '../screens/ParcoursScreen.tsx',
      '../screens/AccueilScreen.tsx',
      '../screens/TodayScreen.tsx',
    ];
    let appels = 0;
    for (const f of fichiers) {
      const src = lire(f);
      // Chaque appel, jusqu'à SA parenthèse fermante (les arguments en ouvrent d'autres).
      for (const m of src.matchAll(/\b(schedule|locateToday|dateFor|currentWeek)\(/g)) {
        let fin = m.index + m[0].length;
        for (let ouvertes = 1; ouvertes > 0; fin += 1) {
          if (src[fin] === '(') ouvertes += 1;
          else if (src[fin] === ')') ouvertes -= 1;
        }
        const appel = src.slice(m.index, fin);
        appels += 1;
        expect(appel, `${f} : ${appel.slice(0, 80)}`).toMatch(/[pP]auses/);
      }
    }
    expect(appels).toBeGreaterThanOrEqual(12);
    // Réglages : les dates de FIN, seules à pouvoir glisser, les reçoivent.
    const reglages = lire('../screens/SettingsScreen.tsx');
    expect(reglages).toContain('dateFor(start, 12, 6, programme, pauses)');
    expect(reglages).toContain('dateFor(start, derniereSemaine, dernierJour, programme, pauses)');
    expect(reglages).toContain('<PausesDuCycle');
  });

  it('Aujourd’hui : la carte en tête, les retards sous la séance du jour', () => {
    const src = lire('../screens/TodayScreen.tsx');
    const entete = src.indexOf('</ScreenHeader>');
    const carte = src.indexOf('<CarteReprise');
    const retards = src.indexOf('<SeancesEnRetard');
    expect(carte).toBeGreaterThan(entete);
    expect(carte).toBeLessThan(src.indexOf('<PeseeDuJour'));
    expect(retards).toBeGreaterThan(src.indexOf('Ouvrir la prochaine séance'));
    expect(retards).toBeLessThan(src.indexOf('id="apercu-titre"'));
  });

  it('rien ne glisse seul : la carte n’écrit qu’au bouton', () => {
    const src = lire('./CalendrierSouple.tsx');
    // Les quatre gestes qui écrivent ne sont appelés que depuis un `onClick` ou sa suite.
    expect(src.match(/reprendreOuJEnEtais\b/g)).toHaveLength(2); // import + bouton
    expect(src.match(/continuerAuCalendrier\b/g)).toHaveLength(2);
    expect(src.match(/retirerDernierePause\b/g)).toHaveLength(2);
    expect(src.match(/marquerNonFaite\b/g)).toHaveLength(2);
    const effets = [...src.matchAll(/useEffect\(\(\) => \{(.*?)\n  \}, \[/gs)].map((m) => m[1]!);
    expect(effets.length).toBe(3);
    for (const e of effets) {
      expect(e).not.toMatch(
        /reprendreOuJEnEtais|continuerAuCalendrier|retirerDernierePause|marquerNonFaite/,
      );
    }
    // Et LADIES n'est pas concernée : aucun écran femmes ne l'importe.
    expect(lire('../screens/femmes/EcransFemmes.tsx')).not.toContain('CalendrierSouple');
  });
});
