/**
 * La fin d'un cycle LADIES à l'écran (`regles-fin-de-cycle.md` §8.3 et §8.4,
 * lot 2 VALIDÉ le 19 décembre) : les cartes d'Aujourd'hui, et où l'écran
 * « Cycle terminé » s'ouvre.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { FemmesSeanceRow } from '../../db/db';
import { TEXTES_FIN_DE_CYCLE as T, TEXTES_PROGRESSION as TP } from '../../data/finDeCycle';
import { ORDRE, avancement } from '../../engine/femmes/avancement';
import { conditionsLadies } from '../../engine/finDeCycle';
import { EMPTY_CONTEXT } from '../../engine/femmes/types';
import { ETAT_INITIAL, FemmesAujourdhui, type FinDuCycleFemmes } from './FemmesScreens';

const lire = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');

/** Les `faites` premières séances terminées, les `nonFaites` suivantes « non faites ». */
const seances = (faites: number, nonFaites: number): FemmesSeanceRow[] =>
  ORDRE.slice(0, faites + nonFaites).map(
    (c, i) =>
      ({
        cycleId: 1,
        semaine: c.semaine,
        jour: c.jour,
        version: 'maison',
        date: '2026-11-02',
        terminee: i < faites,
        sautee: i >= faites,
        exercices: [],
      }) as FemmesSeanceRow,
  );

function ecran(lignes: FemmesSeanceRow[], fin?: FinDuCycleFemmes, gestes = true) {
  const html = renderToStaticMarkup(
    <FemmesAujourdhui
      etat={{ ...ETAT_INITIAL, semaine: 8, jour: 3 }}
      donnees={{
        ctx: EMPTY_CONTEXT,
        seances: lignes,
        avance: avancement(lignes),
        depuis: '2026-11-02',
        ...(fin !== undefined ? { fin } : {}),
      }}
      onAller={() => {}}
      onCommencer={() => {}}
      onNonFaite={() => {}}
      {...(gestes ? { onVoirBilan: () => {}, onClore: () => {}, onArreter: () => {} } : {})}
    />,
  );
  const texte = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, '’')
    .replace(/\s+/g, ' ');
  return { html, texte };
}

const auBout = (faites: number): FinDuCycleFemmes => ({
  etat: 'au-bout',
  nom: 'LADIES CYCLE 1',
  semaines: 8,
  conditions: conditionsLadies({ faites, total: 30 }),
});

describe('Aujourd’hui LADIES — la fin du cycle (§8.4)', () => {
  it('cycle en cours, des séances attendent : aucune carte de fin', () => {
    const { html } = ecran(seances(10, 2));
    expect(html).not.toContain('data-fin-ladies');
    expect(html).not.toContain('data-clore-cycle');
  });

  it('cycle TERMINÉ : « Cycle terminé » et « Voir mon bilan »', () => {
    const { html, texte } = ecran(seances(26, 4), { etat: 'termine' });
    expect(html).toContain('data-fin-ladies="termine"');
    expect(texte).toContain(T.carteAujourdhui);
    expect(texte).toContain(T.carteAujourdhuiSous);
    expect(texte).toContain(T.voirMonBilan);
  });

  it('plus rien n’attend, 20 faites : ce qui manque EN CHIFFRES, et « Arrêter ce cycle »', () => {
    const { html, texte } = ecran(seances(20, 10), auBout(20));
    expect(html).toContain('data-clore-cycle="manque"');
    expect(texte).toContain('LADIES CYCLE 1 est arrivé au bout de ses 8 semaines.');
    expect(texte).toContain('20 séances faites sur 30 : il en faut 24.');
    expect(texte).toContain(T.arreter);
    // Jamais le bouton « Clore », jamais « Bravo ».
    expect(html).not.toContain('data-clore="demander"');
    expect(texte).not.toContain(T.clore);
    expect(html).not.toContain('data-fin-ladies="termine"');
  });

  it('la phrase est celle de LADIES : ses « non faites » se rouvrent depuis Semaine', () => {
    const { texte } = ecran(seances(20, 10), auBout(20));
    expect(texte).toContain(TP.ladiesNonFaites);
    // LADIES n'a pas de calendrier : rien n'est « en retard ».
    expect(texte).not.toContain(T.seancesOuvertes);
    expect(texte).not.toContain(T.ouvrirProgramme);
  });

  it('cycle ARRÊTÉ : « Cycle arrêté », ni « Bravo », ni bilan', () => {
    const { html, texte } = ecran(seances(20, 10), { etat: 'arrete' });
    expect(html).toContain('data-fin-ladies="arrete"');
    expect(texte).toContain(T.carteArrete);
    expect(texte).toContain(TP.ladiesArrete);
    expect(texte).not.toContain(T.voirMonBilan);
    expect(html).not.toContain('data-clore-cycle');
  });

  it('« Programme terminé — Les 30 séances sont faites… » n’existe plus', () => {
    for (const fin of [undefined, { etat: 'termine' } as const, auBout(0)]) {
      const { texte } = ecran(seances(0, 30), fin);
      expect(texte).not.toContain('Programme terminé');
      expect(texte).not.toContain('séances sont faites');
      expect(texte).not.toMatch(/transition 1|cycle 2/i);
    }
    const source = lire('screens/femmes/FemmesScreens.tsx');
    expect(source).not.toContain('s’ouvrent au catalogue');
  });
});

describe('LADIES — où la fin de cycle se branche', () => {
  const ecrans = lire('screens/femmes/EcransFemmes.tsx');
  const repo = lire('db/femmesRepo.ts');
  const app = lire('App.tsx');
  const fin = lire('screens/FinDeCycleScreen.tsx');

  it('la clôture automatique passe par `cloreCycle` : c’est la base qui juge les 24 séances', () => {
    expect(repo).toMatch(/async function clotSiFini[\s\S]{0,120}return cloreCycle\(cycleId\)/);
    // L'ancienne clôture, sans seuil, n'est plus appelée par LADIES.
    expect(repo).not.toContain('terminerCycle');
  });

  it('l’état de fin vient du STATUT du cycle, jamais du seul « plus rien n’attend »', () => {
    expect(ecrans).toMatch(/cycle\.statut === 'termine'\s*\?\s*\{ etat: 'termine' \}/);
    expect(ecrans).toMatch(/cycle\.statut === 'en-cours' && avance\.termine/);
    expect(ecrans).toContain('conditionsLadies(avance)');
  });

  it('après la dernière séance : le bilan de séance, « Continuer », puis « Cycle terminé »', () => {
    expect(ecrans).toMatch(
      /if \(fin && onFinDeCycle\) onFinDeCycle\(cycleId\);\s*else onNaviguer\('aujourdhui'\)/,
    );
    expect(app).toMatch(/<EcransFemmes[\s\S]{0,400}onFinDeCycle=\{ouvrirFinDeCycle\}/);
  });

  it('« Arrêter ce cycle » : le geste en base, puis l’écran relit', () => {
    expect(ecrans).toMatch(
      /onArreter=\{async \(\) => \{\s*await arreterCycle\(cycleId\);\s*await relire\(\);/,
    );
  });

  it('une clôture refusée en base n’ouvre pas « Cycle terminé »', () => {
    expect(ecrans).toMatch(
      /const clos = await cloreCycle\(cycleId\);[\s\S]{0,120}if \(clos\) onFinDeCycle\?\.\(cycleId\)/,
    );
  });

  it('« Voir tout mon progrès » ouvre SON onglet Progrès, pas la vue commune', () => {
    expect(fin).toContain("p.ladies === true ? 'progres-ladies' : 'progress'");
    expect(app).toMatch(/ecran === 'progres-ladies' \? \{ name: 'femmes', vue: 'progres' \}/);
  });

  it('l’écran LADIES lit SES séances : chiffres et progression de `femmesSeances`', () => {
    expect(fin).toContain('chiffresFemmes(femmes.duCycle, femmes.toutes)');
    expect(fin).toContain('progressionFemmes(femmes.duCycle)');
    expect(fin).toContain('repere: TP.repereLadies');
    expect(fin).toContain('semaines: SEMAINES_LADIES.length');
  });

  it('l’Accueil : la carte du cycle LADIES arrivé au bout dit SA durée et SA phrase', () => {
    const accueil = lire('screens/AccueilScreen.tsx');
    expect(accueil).toMatch(/semaines=\{semaines\}/);
    expect(accueil).toContain('ladies={c.programmeId === FEMMES_PROGRAMME_ID}');
  });
});
