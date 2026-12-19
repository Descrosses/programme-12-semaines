/**
 * L'écran « Cycle terminé » et ses branchements (`regles-fin-de-cycle.md`,
 * lot 1 VALIDÉ le 19 décembre) : l'ordre des blocs (§4), ce que voient MASS
 * et les importés (§5), et où la clôture se déclenche (§1 à §3).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import { TEXTES_FIN_DE_CYCLE as T, TEXTES_PROGRESSION as TP } from '../data/finDeCycle';
import { bilanS12 } from '../engine/bilanS12';
import type { ConditionsDeFin } from '../engine/finDeCycle';
import { CloreCycle, phraseArriveAuBout } from '../components/CloreCycle';
import { parseRoute, routeToHash } from '../state/useRoute';
import { progressionDuCycle, type SerieDuCycle } from '../engine/progressionCycle';
import {
  VueFinDeCycle,
  type ProgressionAffichee,
  type VueFinDeCycleProps,
} from './FinDeCycleScreen';

const lire = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');

const S0 = {
  'test-squat-1rm': 100,
  'test-bench-1rm': 80,
  'test-deadlift-1rm': 130,
  'test-broad-jump': 240,
  'test-sprint-10m': 1.9,
};
const S12 = {
  'test-squat-1rm': 110,
  'test-bench-1rm': 78,
  'test-deadlift-1rm': 137.5,
  'test-broad-jump': 248,
  'test-sprint-10m': 1.86,
};

const base: VueFinDeCycleProps = {
  nom: 'POWER CYCLE 1',
  semaines: 12,
  debut: '2026-09-28',
  fin: '2026-12-20',
  chiffres: { faites: 54, prevues: 66, records: 23, tonnageKg: 182_400 },
  bilan: bilanS12(S0, S12),
  actif: true,
  aUnProgres: true,
  onProchainProgramme: () => {},
  onMesExercices: () => {},
  onEcranDuProgramme: () => {},
};

const rendre = (p: Partial<VueFinDeCycleProps> = {}) =>
  renderToStaticMarkup(<VueFinDeCycle {...base} {...p} />);
/** MASS, importés : aucun combine, donc pas de clé `bilan` du tout. */
const sansCombine = (p: Partial<VueFinDeCycleProps> = {}) => {
  const { bilan: _retire, ...reste } = base;
  return renderToStaticMarkup(
    <VueFinDeCycle {...reste} nom="MASS CONGESTION" semaines={4} {...p} />,
  );
};
const texte = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, '’')
    .replace(/\s+/g, ' ');

describe('« Cycle terminé » — POWER', () => {
  const html = rendre();
  const t = texte(html);

  it('les blocs, dans l’ordre du §4', () => {
    const ordre = [
      T.pastille,
      T.bravo,
      '12 semaines bouclées.',
      'POWER CYCLE 1',
      'Du 28 septembre au 20 décembre.',
      T.suite,
      T.rubriqueChiffres,
      T.rubriquePerfs,
      T.repere,
      T.rubriqueAxes,
      T.rubriqueSuite,
      T.prochainProgramme,
      T.partager,
      T.mesExercices,
      T.toutMonProgres,
    ];
    let depuis = -1;
    for (const morceau of ordre) {
      const ici = t.indexOf(morceau, depuis + 1);
      expect(ici, morceau).toBeGreaterThan(depuis);
      depuis = ici;
    }
  });

  it('les trois chiffres du cycle', () => {
    expect(html).toMatch(/data-tuile="seances"[^>]*><b[^>]*>54<small> \/ 66<\/small>/);
    expect(html).toMatch(/data-tuile="records"[^>]*><b[^>]*>23<\/b><span>records battus/);
    expect(html).toMatch(/data-tuile="tonnage"[^>]*><b[^>]*>182<small> t<\/small>/);
  });

  it('un seul record : au singulier ; aucune série chargée : « — », jamais « 0 t »', () => {
    expect(rendre({ chiffres: { ...base.chiffres, records: 1 } })).toContain(
      `<span>${T.recordBattu}</span>`,
    );
    const sans = rendre({ chiffres: { ...base.chiffres, tonnageKg: 0 } });
    expect(sans).toMatch(/data-tuile="tonnage"[^>]*><b>—<\/b><span>aucune série chargée/);
    expect(texte(sans)).not.toContain('0 t');
  });

  it('l’avant · après porte les verdicts du bilan de la semaine 12', () => {
    expect(html).toMatch(
      /data-test="test-squat-1rm"[\s\S]*?data-verdict="dans"[^>]*>Dans la cible/,
    );
    expect(html).toMatch(
      /data-test="test-broad-jump"[\s\S]*?data-verdict="sous"[^>]*>Sous la cible/,
    );
    // Le sprint reste un indicateur : jamais de verdict.
    expect(html).toMatch(
      /data-test="test-sprint-10m"[\s\S]*?data-verdict="aucun"[^>]*>indicateur, pas de cible/,
    );
    expect(t).toContain(TEXTES_BILAN_S12.limite);
  });

  it('un recul se dit sans rouge : même encre que le reste, barre hachurée', () => {
    expect(html).toMatch(/data-test="test-bench-1rm"[\s\S]*?data-sens="recul"/);
    const css = lire('src/screens/FinDeCycle.module.css');
    expect(css).not.toMatch(/--rouge|--danger|#f00|#ff0000|\bred\b/);
    expect(css).toMatch(
      /\.barreEcart\[data-sens='recul'\] \{\s*background: repeating-linear-gradient/,
    );
  });

  it('les tests jamais mesurés sont nommés', () => {
    expect(t).toMatch(/Non mesurés : .*Push Press 1RM.*Sprint 20 m\./);
  });

  it('l’axe : chaque qualité « À travailler », son test, sa cible ; le pluriel à deux', () => {
    expect(html.match(/data-axe/g)).toHaveLength(2);
    expect(t).toContain('Bench 1RM : −2,5 %, sous la cible (+3 à 6 %).');
    expect(t).toContain('Broad Jump : +3,3 %, sous la cible (+5 à 8 %).');
    expect(t).toContain(T.rubriqueAxes);
    const un = rendre({ bilan: bilanS12(S0, { ...S12, 'test-bench-1rm': 84 }) });
    expect(un.match(/data-axe/g)).toHaveLength(1);
    expect(texte(un)).toContain(T.rubriqueAxe);
    expect(texte(un)).not.toContain(T.rubriqueAxes);
  });

  it('les constats du bilan suivent l’axe, mot pour mot', () => {
    // Charges en hausse, saut sous la cible : « surtout produit de la force ».
    const force = rendre({ bilan: bilanS12(S0, { ...S12, 'test-bench-1rm': 84 }) });
    expect(texte(force)).toContain(TEXTES_BILAN_S12.constatForce);
  });

  it('aucune qualité en retard : la phrase du bilan, aucun axe', () => {
    const bien = rendre({
      bilan: bilanS12({ 'test-squat-1rm': 100 }, { 'test-squat-1rm': 109 }),
    });
    expect(bien).not.toContain('data-axe');
    expect(texte(bien)).toContain(TEXTES_BILAN_S12.aucunRetard);
  });

  it('sans mesure de la semaine 12 : le bloc le dit ; ni axe, ni partage', () => {
    const sans = rendre({ bilan: null });
    expect(texte(sans)).toContain(T.sansS12);
    expect(sans).not.toContain('data-avant-apres');
    expect(sans).not.toContain('data-rubrique-axe');
    expect(sans).not.toContain('data-suite="partager"');
    // POWER garde son questionnaire des remplacements.
    expect(sans).toContain('data-suite="exercices"');
  });

  it('sans date de début : la phrase seule, sans dates', () => {
    const sans = texte(rendre({ debut: '' }));
    expect(sans).toContain(T.suite);
    expect(sans).not.toContain('Du ');
  });

  it('ni confettis, ni étoiles, ni note', () => {
    expect(t).not.toMatch(/🎉|⭐|🏆|\/ ?20|score/i);
  });
});

describe('« Cycle terminé » — MASS et importés (§5)', () => {
  const html = sansCombine();
  const t = texte(html);

  it('féliciter, les chiffres, la suite — rien d’autre', () => {
    expect(t).toContain('4 semaines bouclées.');
    expect(t).toContain('MASS CONGESTION');
    expect(t).toContain(T.rubriqueChiffres);
    expect(t).toContain(T.prochainProgramme);
    expect(t).toContain(T.toutMonProgres);
  });

  it('ni cible, ni axe, ni combine : aucune règle n’existe pour eux', () => {
    expect(t).not.toContain(T.rubriquePerfs);
    expect(t).not.toContain(T.rubriqueAxe);
    expect(t).not.toContain(T.sansS12);
    expect(html).not.toContain('data-suite="partager"');
    expect(html).not.toContain('data-suite="exercices"');
    expect(t).not.toMatch(/cible/i);
  });

  it('un programme sans onglet Progrès n’a pas le bouton', () => {
    expect(sansCombine({ aUnProgres: false })).not.toContain('data-suite="progres"');
  });
});

describe('« Et maintenant » quand ce cycle n’est pas le programme affiché', () => {
  it('l’écran le dit AVANT le toucher', () => {
    expect(rendre({ actif: false })).toContain('data-autre-programme');
    expect(texte(rendre({ actif: false }))).toContain(T.autreProgramme);
    expect(rendre({ actif: true })).not.toContain('data-autre-programme');
  });

  it('rien à dire quand aucun bouton n’ouvre le programme', () => {
    expect(sansCombine({ actif: false, aUnProgres: false })).not.toContain('data-autre-programme');
  });
});

/** Les deux conditions du §1.1 remplies : 52 séances sur 65, cinq 1RM mesurés. */
const PRET: ConditionsDeFin = {
  faites: 52,
  prevues: 65,
  minimum: 52,
  seancesOk: true,
  testsManquants: [],
  remplies: true,
};
const carte = (conditions: ConditionsDeFin, avecOuvrir = false) =>
  renderToStaticMarkup(
    <CloreCycle
      nom="POWER CYCLE 1"
      semaines={12}
      conditions={conditions}
      onClore={() => {}}
      onArreter={() => {}}
      {...(avecOuvrir ? { onOuvrir: () => {} } : {})}
    />,
  );

describe('la carte du cycle arrivé au bout — conditions remplies', () => {
  it('le programme, sa durée, et UN bouton : la confirmation vient au premier toucher', () => {
    const html = carte(PRET);
    expect(html).toContain('data-clore-cycle="pret"');
    expect(texte(html)).toContain('POWER CYCLE 1 est arrivé au bout de ses 12 semaines.');
    expect(html).toContain('data-clore="demander"');
    expect(html).not.toContain('data-clore="confirmer"');
    expect(texte(html)).not.toContain(T.ouiClore);
  });

  it('rien ne manque : ni liste, ni « Arrêter ce cycle »', () => {
    const html = carte(PRET, true);
    expect(html).not.toContain('data-manque');
    expect(html).not.toContain('data-arreter');
    expect(html).not.toContain('data-clore="ouvrir"');
    expect(texte(html)).not.toContain(T.pourTerminer);
  });

  it('une seule semaine : au singulier', () => {
    expect(phraseArriveAuBout('Mon test', 1)).toBe('Mon test est arrivé au bout de sa semaine.');
  });

  it('la carte n’écrit rien elle-même, et un second appui ne clôt pas deux fois', () => {
    const src = lire('src/components/CloreCycle.tsx');
    expect(src).not.toMatch(/from '\.\.\/db\//);
    expect(src).toContain('if (parti.current) return;');
    expect(src).toContain('data-clore="confirmer"');
    // Clore et arrêter passent TOUS LES DEUX par le même garde.
    expect(src).toContain('onClick={() => void faire(onClore)}');
    expect(src).toContain('onClick={() => void faire(onArreter)}');
  });
});

describe('la carte du cycle arrivé au bout — conditions NON remplies (§1.3)', () => {
  const SEANCES: ConditionsDeFin = { ...PRET, faites: 41, seancesOk: false, remplies: false };
  const COMBINE: ConditionsDeFin = {
    ...PRET,
    testsManquants: ['Deadlift 1RM', 'Push Press 1RM'],
    remplies: false,
  };
  const LES_DEUX: ConditionsDeFin = { ...SEANCES, testsManquants: COMBINE.testsManquants };

  it('JAMAIS le bouton « Clore » : la carte dit ce qui manque', () => {
    for (const c of [SEANCES, COMBINE, LES_DEUX]) {
      const html = carte(c);
      expect(html).toContain('data-clore-cycle="manque"');
      expect(html).not.toContain('data-clore="demander"');
      expect(html).not.toContain('data-clore="confirmer"');
      expect(texte(html)).not.toContain(T.clore);
      expect(texte(html)).toContain(T.pourTerminer);
      expect(texte(html)).toContain(T.seancesOuvertes);
    }
  });

  it('les séances : les chiffres réels, et le minimum', () => {
    const html = carte(SEANCES);
    expect(texte(html)).toContain('41 séances faites sur 65 : il en faut 52.');
    expect(html).toContain('data-manque="seances"');
    expect(html).not.toContain('data-manque="combine"');
  });

  it('le combine : les tests qui manquent, par leur nom, et où les saisir', () => {
    const html = carte(COMBINE);
    expect(texte(html)).toContain('Combine final à mesurer : Deadlift 1RM, Push Press 1RM.');
    expect(texte(html)).toContain(T.ouSaisir);
    expect(html).toContain('data-manque="combine"');
    expect(html).not.toContain('data-manque="seances"');
  });

  it('les deux manquent : les deux lignes, séances d’abord', () => {
    const html = carte(LES_DEUX);
    expect(html.indexOf('data-manque="seances"')).toBeGreaterThan(-1);
    expect(html.indexOf('data-manque="combine"')).toBeGreaterThan(
      html.indexOf('data-manque="seances"'),
    );
  });

  it('« Arrêter ce cycle » : toujours là, et il se CONFIRME avant d’écrire', () => {
    const html = carte(SEANCES);
    expect(html).toContain('data-arreter="demander"');
    expect(texte(html)).toContain(T.arreter);
    expect(html).not.toContain('data-arreter="confirmer"');
    expect(texte(html)).not.toContain(T.ouiArreter);
    const src = lire('src/components/CloreCycle.tsx');
    // Le premier toucher n'appelle rien : il ouvre la confirmation.
    const demander = src.slice(src.indexOf('data-arreter="demander"'));
    expect(demander.slice(0, demander.indexOf('</button>'))).toContain(
      'onClick={() => setConfirme(true)}',
    );
    expect(src).toContain('{pret ? T.confirmer : T.confirmerArret}');
  });

  it('« Ouvrir ce programme » : seulement quand l’écran le propose (Accueil)', () => {
    expect(carte(SEANCES)).not.toContain('data-clore="ouvrir"');
    const html = carte(SEANCES, true);
    expect(html).toContain('data-clore="ouvrir"');
    expect(texte(html)).toContain(T.ouvrirProgramme);
  });

  it('la confirmation dit que rien n’est effacé, et qu’il n’y aura pas de bilan', () => {
    expect(T.confirmerArret).toContain('Rien n’est effacé');
    expect(T.confirmerArret).toContain('sans bilan de fin');
  });
});

describe('la route', () => {
  it('`#/fin-de-cycle/<numéro>` désigne un cycle, aller et retour', () => {
    expect(parseRoute('#/fin-de-cycle/7')).toEqual({ name: 'fin-de-cycle', cycleId: 7 });
    expect(routeToHash({ name: 'fin-de-cycle', cycleId: 7 })).toBe('#/fin-de-cycle/7');
  });

  it('sans numéro valable : l’Accueil, on ne devine pas', () => {
    for (const h of [
      '#/fin-de-cycle',
      '#/fin-de-cycle/abc',
      '#/fin-de-cycle/0',
      '#/fin-de-cycle/-3',
    ])
      expect(parseRoute(h), h).toEqual({ name: 'accueil' });
  });
});

describe('où la clôture se déclenche', () => {
  const seance = lire('src/screens/SessionScreen.tsx');
  const app = lire('src/App.tsx');
  const accueil = lire('src/screens/AccueilScreen.tsx');
  const today = lire('src/screens/TodayScreen.tsx');
  const parcours = lire('src/screens/ParcoursScreen.tsx');

  it('« Séance terminée » clôt le cycle si c’était la dernière, AVANT la sauvegarde', () => {
    const clos = seance.indexOf('await cloreApresSeance(week, day)');
    expect(clos).toBeGreaterThan(-1);
    expect(clos).toBeGreaterThan(seance.indexOf("status: finishing ? 'done' : 'planned'"));
    expect(clos).toBeLessThan(seance.indexOf('sauvegardeAuto();'));
    // Seulement en TERMINANT : décocher une séance ne clôt rien.
    const bloc = seance.slice(seance.indexOf('if (finishing) {'), clos);
    expect(bloc).not.toContain('await data.reload();');
  });

  it('une clôture qui échoue ne retient personne sur la séance', () => {
    expect(seance).toContain('await cloreApresSeance(week, day).catch(() => null)');
  });

  it('« Continuer » du bilan ouvre « Cycle terminé » quand le cycle vient de se clore', () => {
    expect(seance).toContain(
      'cycleClos !== null && onCycleTermine ? () => onCycleTermine(cycleClos) : onBack',
    );
    expect(app).toMatch(
      /onCycleTermine=\{\(cycleId\) => \{\s*refresh\(\);\s*ouvrirFinDeCycle\(cycleId\);/,
    );
  });

  it('rien d’autre ne clôt : `cloreCycle` n’est appelé que par un bouton confirmé', () => {
    for (const [nom, src] of [
      ['Accueil', accueil],
      ['Aujourd’hui', today],
    ] as const) {
      const appels = src.split('await cloreCycle(').length - 1;
      expect(appels, nom).toBe(1);
      const ici = src.indexOf('await cloreCycle(');
      expect(src.lastIndexOf('onClore={async () => {', ici), nom).toBeGreaterThan(-1);
      expect(src.slice(src.lastIndexOf('onClore={async () => {', ici), ici), nom).not.toContain(
        '/>',
      );
    }
    expect(parcours).not.toContain('cloreCycle(');
    expect(app).not.toContain('cloreCycle(');
  });

  it('l’Accueil : « Terminé » mène au bilan, et la carte à clore est proposée', () => {
    expect(accueil).toContain("data-carte-cycle={termine ? 'termine' : 'en-cours'}");
    expect(accueil).toContain(
      'idTermine !== undefined && onFinDeCycle ? onFinDeCycle(idTermine) : onReprendre()',
    );
    expect(accueil).toContain('const finis = await cyclesAuBout().catch(() => [])');
    expect(accueil).toContain('conditions={conditions}');
    // L'ancienne phrase renvoyait à une clôture qui n'existait pas.
    expect(accueil).not.toContain('Clôture ce cycle dans Mon parcours');
  });

  it('l’Accueil : « Terminé » est jugé par la règle du moteur — jamais un cycle arrêté', () => {
    expect(accueil).toContain('const termine = etat.cycle !== null && aUnBilanDeFin(etat.cycle);');
  });

  it('l’écran est un écran de la plateforme : son menu, pas celui d’un programme', () => {
    const debut = app.indexOf('const dansPlateforme =');
    const liste = app.slice(debut, app.indexOf(';', debut));
    expect(liste).toContain("route.name === 'fin-de-cycle'");
  });

  it('Aujourd’hui : la carte « Cycle terminé », ou la carte du cycle arrivé au bout', () => {
    expect(today).toContain('href={`#/fin-de-cycle/${finDuCycle.id}`}');
    expect(today).toContain("finDuCycle?.etat === 'auBout'");
    expect(today).toContain('conditions={finDuCycle.conditions}');
  });

  it('une clôture REFUSÉE en base n’ouvre pas l’écran « Cycle terminé »', () => {
    expect(today).toContain('if (clos) onFinDeCycle?.(id);');
    expect(accueil).toContain('if (await cloreCycle(id)) onFinDeCycle?.(id);');
  });

  it('« Arrêter ce cycle » : le geste en base, depuis la carte confirmée seulement', () => {
    for (const [nom, src] of [
      ['Accueil', accueil],
      ['Aujourd’hui', today],
    ] as const) {
      expect(src.split('await arreterCycle(').length - 1, nom).toBe(1);
      const ici = src.indexOf('await arreterCycle(');
      const debut = src.lastIndexOf('onArreter={async () => {', ici);
      expect(debut, nom).toBeGreaterThan(-1);
      expect(src.slice(debut, ici), nom).not.toContain('/>');
    }
    expect(parcours).not.toContain('arreterCycle(');
    expect(app).not.toContain('arreterCycle(');
    expect(seance).not.toContain('arreterCycle(');
  });

  it('un cycle ARRÊTÉ resté affiché : « Arrêté » sur l’Accueil, sans jauge ni prochaine séance', () => {
    expect(accueil).toContain("const arrete = etat.cycle?.statut === 'arrete';");
    expect(accueil).toContain('const fini = termine || arrete;');
    expect(accueil).toContain('data-badge-arrete');
    expect(accueil).toContain('{TEXTES_FIN_DE_CYCLE.arrete}');
    expect(accueil).toContain('{pret && fini && (');
    expect(accueil).toContain(
      '{pret && !fini && etat.cycle !== null && etat.prochaine !== null && (',
    );
    // Jamais « Terminé », jamais « Voir mon bilan » : la règle du moteur le refuse.
    expect(accueil).toContain('const idTermine = termine ? etat.cycle?.id : undefined;');
  });

  it('un cycle ARRÊTÉ resté affiché : « Cycle arrêté » sur Aujourd’hui, vers le catalogue', () => {
    expect(today).toContain("? { id: cycle.id, etat: 'arrete' }");
    expect(today).toContain(
      '<a className={styles.finCycle} href="#/catalogue" data-carte-cycle-arrete>',
    );
    expect(today).toContain('{TEXTES_FIN_DE_CYCLE.carteArrete}');
  });

  it('Aujourd’hui, calendrier fini : « Programme terminé » jamais pour un cycle arrêté ou incomplet', () => {
    expect(today).toContain(
      "finDuCycle?.etat === 'arrete'\n      ? TEXTES_FIN_DE_CYCLE.carteArrete",
    );
    expect(today).toContain(
      "finDuCycle?.etat === 'auBout' && !finDuCycle.conditions.remplies\n        ? TEXTES_FIN_DE_CYCLE.calendrierTermine",
    );
    expect(today).toMatch(
      /: finNonTerminee !== null\s+\? \{ titre: finNonTerminee, sous: undefined \}\s+: \{ titre: textes\.fin, sous: 'Programme terminé' \};/,
    );
    // Les deux titres ne disent ni « terminé » du programme, ni « bouclé ».
    for (const titre of [T.calendrierTermine, T.carteArrete])
      expect(titre).not.toMatch(/programme terminé|bouclé/i);
    expect(T.calendrierTermine).toBe('Calendrier terminé');
    // Le renvoi vers « tes trois combines » ne vaut que pour un cycle terminé.
    expect(today).toMatch(/textes\.comparerCombines &&\s+finNonTerminee === null &&/);
  });

  it('l’Accueil : « Ouvrir ce programme » refait de ce cycle le programme affiché', () => {
    expect(app).toContain(
      "onOuvrirCycle={(cycleId) => ouvrirDansCycle(cycleId, { name: 'today' })}",
    );
    expect(app).toContain('onDonneesChangees={refresh}');
    expect(accueil).toContain('{...(onOuvrirCycle ? { onOuvrir: () => onOuvrirCycle(id) } : {})}');
  });

  it('Parcours : « Voir mon bilan » sous un cycle terminé seulement', () => {
    expect(parcours).toContain(
      'aUnBilanDeFin(v.cycle) && v.cycle.id !== undefined && onFinDeCycle',
    );
  });

  it('l’écran prend le thème de la famille DU cycle, affiché ou non', () => {
    expect(app).toContain(
      "const finDeCycleId = route.name === 'fin-de-cycle' ? route.cycleId : null;",
    );
    expect(app).toContain('familleVisuelle(clos.programmeId)');
  });

  it('ouvrir un écran du programme pose son module AVANT de changer d’adresse', () => {
    const f = app.slice(app.indexOf('const ouvrirDansCycle = useCallback('));
    const corps = f.slice(0, f.indexOf('[navigate, refresh],'));
    expect(corps.indexOf('setProgramme(moduleDuCycle(cycle));')).toBeGreaterThan(-1);
    expect(corps.indexOf('setProgramme(moduleDuCycle(cycle));')).toBeLessThan(
      corps.indexOf('navigate(vers);'),
    );
  });

  it('l’écran ne lit que par `lireFinDeCycle` : il n’écrit rien', () => {
    const ecran = lire('src/screens/FinDeCycleScreen.tsx');
    expect(ecran.match(/from '\.\.\/db\/[^']+'/g)).toEqual(["from '../db/finDeCycle'"]);
    expect(ecran).not.toMatch(/cloreCycle|\.put\(|\.add\(|\.update\(|localStorage/);
  });
});

/* ══════════════════════════════════ lot 2 — « Ta progression » (§8) ══════ */

let tic = 0;
const serieDe = (
  exerciseId: string,
  sessionId: number,
  week: number,
  kg: number | null,
  reps: number,
): SerieDuCycle => ({
  sessionId,
  exerciseId,
  week,
  doneAt: sessionId * 1_000_000 + ++tic,
  actualKg: kg,
  actualReps: reps,
  measureValue: null,
  failed: false,
});
const deux = (id: string, a: [number | null, number], b: [number | null, number]) => [
  serieDe(id, 1, 1, a[0], a[1]),
  serieDe(id, 2, 4, b[0], b[1]),
];
const NOMS: Record<string, string> = {
  oiseau: 'Oiseau à la machine',
  tirage: 'Tirage vertical prise supination',
  curl: 'Curl barre EZ',
  dips: 'Dips',
  leg: 'Leg curl allongé',
};
const progression = (series: SerieDuCycle[], repere: string = TP.repere): ProgressionAffichee => ({
  bloc: progressionDuCycle({
    series,
    ordre: ['oiseau', 'curl', 'tirage', 'dips', 'leg'],
    ouvertures: ['oiseau', 'tirage'],
  }),
  nom: (id) => NOMS[id] ?? id,
  repere,
});
const MASS = progression([
  ...deux('oiseau', [40, 12], [47.5, 12]),
  ...deux('tirage', [60, 10], [60, 12]),
  ...deux('curl', [25, 10], [25, 10]),
  ...deux('dips', [null, 12], [null, 10]),
  ...deux('leg', [30, 12], [35, 10]),
]);

describe('« Ta progression » — MASS et importés (§8.1, §8.2)', () => {
  const html = sansCombine({ progression: MASS });
  const t = texte(html);

  it('le bloc se place entre « Ton cycle en chiffres » et « Et maintenant »', () => {
    const rangs = [T.rubriqueChiffres, TP.rubrique, T.rubriqueSuite].map((x) => t.indexOf(x));
    expect(rangs.every((r) => r >= 0)).toBe(true);
    expect([...rangs].sort((a, b) => a - b)).toEqual(rangs);
  });

  it('le compte, en une phrase', () => {
    expect(t).toContain('5 exercices comparés : 3 en hausse, 1 stable, 1 en baisse.');
  });

  it('visibles : l’exercice qui ouvre chaque séance ; le reste replié sous un bouton', () => {
    const visibles = html.slice(
      html.indexOf('data-lignes="visibles"'),
      html.indexOf('data-autres'),
    );
    expect(visibles).toContain('Oiseau à la machine');
    expect(visibles).toContain('Tirage vertical prise supination');
    expect(visibles).not.toContain('Curl barre EZ');
    const replies = html.slice(html.indexOf('data-autres'));
    expect(html).toMatch(/<details[^>]*data-autres/);
    expect(texte(replies)).toContain('Voir les 3 autres exercices');
    expect(texte(replies)).toContain(TP.replier);
    expect(replies).toContain('Curl barre EZ');
    // Replié au départ : jamais ouvert d'office.
    expect(html).not.toMatch(/<details[^>]*\sopen/);
  });

  it('chaque ligne montre les DEUX séries, leurs semaines et l’écart', () => {
    expect(t).toContain('40 kg × 12 → 47,5 kg × 12');
    expect(t).toContain('sem. 1 → sem. 4');
    expect(t).toContain('+7,5 kg');
    // Au poids du corps : des répétitions.
    expect(t).toContain('12 reps → 10 reps');
    expect(t).toContain('−2 reps');
    // « +5 kg » ne cache pas les répétitions en moins.
    expect(t).toContain('30 kg × 12 → 35 kg × 10');
  });

  it('hausse en vert ; une baisse dans la même encre que le reste — jamais en rouge', () => {
    expect(html).toMatch(/data-sens="progres"[^>]*>\+7,5 kg/);
    expect(html).toMatch(/data-sens="recul"[^>]*>−2 reps/);
    expect(html).toMatch(/data-sens="egal"[^>]*>=/);
    const css = lire('src/screens/FinDeCycle.module.css');
    // Seul le progrès a une couleur à lui.
    expect(css).toMatch(/\.ecart\[data-sens='progres'\]\s*\{\s*color: var\(--vert\)/);
    expect(css).not.toMatch(/\.ecart\[data-sens='(recul|egal)'\]/);
    const bloc = css.slice(css.indexOf('« Ta progression »'), css.indexOf('------ axe'));
    expect(bloc).not.toMatch(/--rouge|--accent|red\b/);
  });

  it('ni barre, ni note, ni classement (« pas les barres comme Power »)', () => {
    const bloc = html.slice(html.indexOf('data-progression'), html.indexOf(T.rubriqueSuite));
    expect(bloc).not.toMatch(/class="[^"]*barre/i);
    expect(bloc).not.toContain('style="width');
    expect(texte(bloc)).not.toMatch(/\d ?%|\/ ?20|\/ ?10|score|classement|🏆|⭐/i);
    // L'ordre est celui du programme : une baisse n'est ni remontée ni reléguée.
    const noms = ['Curl barre EZ', 'Dips', 'Leg curl allongé'].map((n) => bloc.indexOf(n));
    expect([...noms].sort((a, b) => a - b)).toEqual(noms);
  });

  it('le repère dit ce qui est comparé, sous la liste', () => {
    expect(t).toContain(TP.repere);
    expect(t.indexOf(TP.repere)).toBeGreaterThan(t.indexOf('Voir les 3 autres exercices'));
  });

  it('un seul exercice replié : « Voir l’autre exercice »', () => {
    const h = sansCombine({
      progression: progression([
        ...deux('oiseau', [40, 12], [45, 12]),
        ...deux('curl', [25, 10], [27.5, 10]),
      ]),
    });
    expect(texte(h)).toContain(TP.voirLAutre);
  });

  it('tout est stable : une phrase à la place de la liste', () => {
    const h = sansCombine({
      progression: progression([
        ...deux('oiseau', [40, 12], [40, 12]),
        ...deux('curl', [25, 10], [25, 10]),
      ]),
    });
    expect(h).toContain('data-progression="stable"');
    expect(texte(h)).toContain('2 exercices comparés : 2 stables.');
    expect(texte(h)).toContain(TP.toutStable);
    expect(h).not.toContain('data-lignes');
  });

  it('rien à comparer : une phrase, ni compte ni liste', () => {
    const h = sansCombine({ progression: progression([serieDe('oiseau', 1, 1, 40, 12)]) });
    expect(h).toContain('data-progression="rien"');
    expect(texte(h)).toContain(TP.rienAComparer);
    expect(h).not.toContain('data-compte');
    expect(h).not.toContain('data-lignes');
  });

  it('POWER n’a pas ce bloc : il a son avant · après contre la semaine 12', () => {
    const h = rendre({ progression: MASS });
    expect(h).not.toContain('data-progression');
    expect(texte(h)).not.toContain(TP.rubrique);
    expect(h).toContain('data-avant-apres');
    const source = lire('src/screens/FinDeCycleScreen.tsx');
    expect(source).toContain('{!power && p.progression !== undefined && <TaProgression');
  });

  it('sans le bloc (rien de lu), l’écran reste celui du lot 1', () => {
    expect(sansCombine()).not.toContain('data-progression');
  });
});

describe('« Cycle terminé » — LADIES (§8.3)', () => {
  const { bilan: _retire, ...reste } = base;
  const html = renderToStaticMarkup(
    <VueFinDeCycle
      {...reste}
      nom="LADIES CYCLE 1"
      semaines={8}
      chiffres={{ faites: 26, prevues: 30, records: 9, tonnageKg: 0 }}
      progression={progression(
        [...deux('oiseau', [null, 12], [null, 15]), ...deux('tirage', [10, 12], [12, 12])],
        TP.repereLadies,
      )}
      ladies
    />,
  );
  const t = texte(html);

  it('le même écran : bravo, 8 semaines, ses trois chiffres', () => {
    for (const x of [T.pastille, T.bravo, '8 semaines bouclées.', 'LADIES CYCLE 1']) {
      expect(t).toContain(x);
    }
    expect(t).toMatch(/26\s*\/ 30/);
    // Tout au poids du corps : « aucune série chargée », jamais « 0 kg ».
    expect(t).toContain(T.aucuneCharge);
  });

  it('« Ta progression » avec SON repère : le tour, et le gainage non comparé', () => {
    expect(t).toContain(TP.rubrique);
    expect(t).toContain(TP.repereLadies);
    expect(t).not.toContain(TP.repere);
    expect(t).toContain('12 reps → 15 reps');
  });

  it('la suite : son prochain programme et son Progrès — ni combine, ni « Mes exercices »', () => {
    expect(html).toContain('data-suite="programme"');
    expect(html).toContain('data-suite="progres"');
    expect(html).not.toContain('data-suite="partager"');
    expect(html).not.toContain('data-suite="exercices"');
    expect(html).not.toContain('data-avant-apres');
  });
});

describe('la carte du cycle arrivé au bout — LADIES (§8.4)', () => {
  const MANQUE: ConditionsDeFin = {
    faites: 20,
    prevues: 30,
    minimum: 24,
    seancesOk: false,
    testsManquants: [],
    remplies: false,
  };
  const ladies = renderToStaticMarkup(
    <CloreCycle
      nom="LADIES CYCLE 1"
      semaines={8}
      conditions={MANQUE}
      onClore={() => {}}
      onArreter={() => {}}
      ladies
    />,
  );

  it('ses séances « non faites » se rouvrent depuis Semaine : SA phrase, pas « même en retard »', () => {
    expect(texte(ladies)).toContain(TP.ladiesNonFaites);
    expect(texte(ladies)).not.toContain(T.seancesOuvertes);
  });

  it('les autres programmes gardent leur phrase', () => {
    const power = carte({ ...MANQUE, prevues: 65, minimum: 52 });
    expect(texte(power)).toContain(T.seancesOuvertes);
    expect(texte(power)).not.toContain(TP.ladiesNonFaites);
  });

  it('les chiffres, et « Arrêter ce cycle » — jamais « Clore »', () => {
    expect(texte(ladies)).toContain('20 séances faites sur 30 : il en faut 24.');
    expect(texte(ladies)).toContain(T.arreter);
    expect(ladies).not.toContain('data-clore="demander"');
  });
});
