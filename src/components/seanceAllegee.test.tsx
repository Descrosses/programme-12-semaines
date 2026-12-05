/**
 * La séance allégée à l'écran (`regles-seance-allegee.md`, variante B).
 *
 * Ce que ces tests figent : la ligne d'un exercice replié dit toujours où il
 * en est ; « Plus » range Remarque, Documenter et Remplacer mais « Consignes »
 * reste dehors ; l'échauffement et le readiness repliés ne cachent ni les
 * coches ni ce que le verdict change ; l'écran de séance n'ouvre qu'un bloc ;
 * la séance LADIES n'est pas touchée.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ResolvedExercise } from '../engine/getSession';
import type { ReadinessResult } from '../engine/types';
import { EMPTY_CONTEXT } from '../engine/types';
import { moduleParId } from '../programmes/registre';
import type { RestTimer } from '../state/useRestTimer';
import { ExerciseCard } from './ExerciseCard';
import { LigneBloc } from './LigneBloc';
import { ReadinessSection } from './ReadinessSection';
import { WarmupSection } from './WarmupSection';

const timer = { state: null, start: () => {} } as unknown as RestTimer;
const lire = (chemin: string) => readFileSync(chemin, 'utf8');
const seance = moduleParId('power12')!.getSession(1, 0, EMPTY_CONTEXT)!;
const squat = seance.exercises.find((e) => e.id === 'back-squat')!;

const carte = (ex: ResolvedExercise, remplacable = true) =>
  renderToStaticMarkup(
    <ExerciseCard
      ex={ex}
      savedSets={[]}
      overrideKg={null}
      timer={timer}
      history={undefined}
      media={{ week: 1, day: 0, date: '2026-11-02' }}
      note={{ week: 1, day: 0, date: '2026-11-02' }}
      {...(remplacable ? { onReplace: () => {} } : {})}
      onSaveSet={async () => {}}
      onOverride={() => {}}
    />,
  );

describe('la ligne d’un exercice replié', () => {
  const ligne = (etat: 'fait' | 'a-venir' | 'en-cours', record: string | null = null) =>
    renderToStaticMarkup(
      <LigneBloc
        numero="03"
        ligne={{
          titre: 'Back Squat',
          prescription: '5 × 5 × 97,5 kg',
          etat: etat === 'fait' ? 'fait' : etat === 'a-venir' ? 'à venir' : '2 / 5 séries',
        }}
        etat={etat}
        record={record}
        onOuvrir={() => {}}
      />,
    );

  it('toute la ligne est UN bouton, qui dit le nom, la prescription et l’état', () => {
    const h = ligne('a-venir');
    expect(h.match(/<button/g)).toHaveLength(1);
    expect(h).toContain('Back Squat');
    expect(h).toContain('5 × 5 × 97,5 kg');
    expect(h).toContain('à venir');
    expect(h).toContain('data-ligne-bloc="a-venir"');
    // Le numéro de l'exercice, tant qu'il n'est pas fait.
    expect(h).toContain('>03<');
  });

  it('fait : la coche remplace le numéro, et la ligne le dit en mots', () => {
    const h = ligne('fait');
    expect(h).not.toContain('>03<');
    expect(h).toContain('fait');
    expect(h).toContain('aria-label="Back Squat — 5 × 5 × 97,5 kg — fait — ouvrir"');
  });

  it('commencé hors de son tour : le compte des séries', () => {
    expect(ligne('en-cours')).toContain('2 / 5 séries');
  });

  it('un record de la séance reste écrit sur la ligne repliée', () => {
    expect(ligne('fait')).not.toContain('data-record');
    const h = ligne('fait', '100 kg × 5');
    expect(h).toContain('data-record');
    expect(h).toContain('100 kg × 5');
  });
});

describe('« Plus » (§3)', () => {
  const h = carte(squat);

  it('fermé : « Consignes » et « Plus » seulement — ni Remarque, ni Documenter, ni Remplacer', () => {
    expect(h).toContain('>Consignes<');
    expect(h).toContain('data-plus');
    expect(h).not.toContain('Remarque');
    expect(h).not.toContain('Documenter');
    expect(h).not.toContain('Remplacer cet exercice');
  });

  it('la ligne « Ensuite » n’est plus sur la carte', () => {
    expect(h).not.toContain('Ensuite');
    expect(lire('src/components/ExerciseCard.tsx')).not.toMatch(/styles\.ensuite|ensuite[=?:]/);
    expect(lire('src/screens/SessionScreen.tsx')).not.toMatch(/ensuite=|ensuiteDe/);
  });

  it('la feuille porte les trois gestes, et « Consignes » n’y entre pas', () => {
    const source = lire('src/components/ExerciseCard.tsx');
    const debut = source.indexOf('className={styles.plusFeuille}');
    expect(debut).toBeGreaterThan(-1);
    const feuille = source.slice(debut, source.indexOf('{openCues && (', debut));
    expect(feuille).toContain('Remarque');
    expect(feuille).toContain('Documenter');
    expect(feuille).toContain('Remplacer cet exercice');
    expect(feuille).not.toContain('Consignes');
    // Hors de la feuille, aucun de ces trois boutons.
    const reste = source.slice(0, debut) + source.slice(debut + feuille.length);
    expect(reste).not.toMatch(/>\s*Documenter\s*</);
    expect(reste).not.toContain('Remplacer cet exercice');
  });

  it('une remarque déjà écrite reste dite sur la carte, hors de « Plus »', () => {
    const source = lire('src/components/ExerciseCard.tsx');
    const tiroirs = source.slice(
      source.indexOf('<div className={styles.tiroirs}>'),
      source.indexOf('className={styles.plusFeuille}'),
    );
    expect(tiroirs).toContain('remarques > 0 &&');
    expect(tiroirs).toContain('data-remarques');
    // Le compte suit les ajouts et les suppressions faits dans le tiroir.
    expect(source).toContain('onNombre={(n) => setRemarques(n)}');
  });
});

describe('l’échauffement (§4)', () => {
  const warmup = seance.warmup!;
  const coches = warmup.items.slice(0, 2).map((i) => i.id);

  it('replié : une ligne, le compte des coches, plus aucun mouvement', () => {
    const h = renderToStaticMarkup(
      <WarmupSection
        warmup={warmup}
        checked={coches}
        onToggle={() => {}}
        replie
        onBasculer={() => {}}
      />,
    );
    expect(h).toContain(`Échauffement · 2 / ${String(warmup.items.length)} cochés`);
    expect(h).toContain('data-echauffement="replie"');
    expect(h.match(/<button/g)).toHaveLength(1);
    expect(h).not.toContain(warmup.items[0]!.label);
  });

  it('ouvert : la liste entière, comme avant', () => {
    const h = renderToStaticMarkup(
      <WarmupSection warmup={warmup} checked={coches} onToggle={() => {}} onBasculer={() => {}} />,
    );
    for (const item of warmup.items) expect(h).toContain(item.label);
    expect(h).toContain('data-echauffement="ouvert"');
  });

  it('sans bascule (séance LADIES), rien ne se replie jamais', () => {
    const h = renderToStaticMarkup(
      <WarmupSection warmup={warmup} checked={coches} onToggle={() => {}} replie />,
    );
    for (const item of warmup.items) expect(h).toContain(item.label);
  });
});

describe('le readiness (§4)', () => {
  const orange: ReadinessResult = {
    level: 'orange',
    pctDelta: -4.2,
    jumpCm: 240,
    baselineCm: 250,
    label: 'Fatigue nerveuse',
    effect: 'Charges principales allégées de 5 %.',
  } as ReadinessResult;
  const section = (result: ReadinessResult | null, replie: boolean) =>
    renderToStaticMarkup(
      <ReadinessSection
        baselineCm={250}
        attempts={[240, 238, 239]}
        result={result}
        onSave={() => {}}
        replie={replie}
        onBasculer={() => {}}
      />,
    );

  it('pas validé : il reste ouvert, même si on demande à le replier', () => {
    const h = section(null, true);
    expect(h).toContain('data-readiness="ouvert"');
    expect(h).toContain('Valider le readiness');
  });

  it('validé et replié : le verdict ET ce qu’il change restent écrits', () => {
    const h = section(orange, true);
    expect(h).toContain('data-readiness="replie"');
    expect(h).toContain('ORANGE');
    expect(h).toContain('−4,2 %'.replace('−', '-'));
    expect(h).toContain('Charges principales allégées de 5 %.');
    expect(h).not.toContain('Saut 1');
  });

  it('rouvert : les trois sauts reviennent, avec de quoi replier', () => {
    const h = section(orange, false);
    expect(h).toContain('Saut 1');
    expect(h).toContain('Mettre à jour le verdict');
    expect(h).toContain('Replier');
  });
});

describe('l’écran de séance n’ouvre qu’un bloc', () => {
  const ecran = lire('src/screens/SessionScreen.tsx');

  it('chaque bloc passe par la règle « en cours ou rouvert à la main »', () => {
    expect(ecran).toContain('blocEnCours(blocs, data.savedSets, enAttente)');
    expect(ecran).toContain('blocOuvert(av.id, enCoursId, ouvertsALaMain)');
    // Replié : la ligne. La carte n'est construite que pour un bloc ouvert.
    expect(ecran).toMatch(/\{ouvert \? \([\s\S]*?\{carteDuBloc\(\)\}[\s\S]*?\) : \(\s*<LigneBloc/);
  });

  it('la carte en cours n’a pas de « Replier »', () => {
    expect(ecran).toMatch(/\{av\.id !== enCoursId && \(\s*<button[\s\S]*?Replier/);
  });

  it('contraste : l’attente du saut est LUE dans les séries, jamais un état d’écran', () => {
    expect(ecran).toContain('explosifsEnAttente(data.session.exercises, data.savedSets)');
    expect(ecran).not.toMatch(
      /useState<ReadonlySet<string>>\(\(\) => new Set\(\)\);\s*const enCoursId/,
    );
    expect(ecran).not.toMatch(/onAttenteExplosif|signalerAttente|setEnAttente/);
    const source = lire('src/components/ExerciseCard.tsx');
    expect(source).not.toMatch(/onAttenteExplosif|setAttenteExplosif|setExplosifEnAttente/);
    expect(source).toContain('saved?.explosifFait === false');
    // Une série NOUVELLE seulement : une correction garde l'état du saut.
    expect(source).toContain('ex.contrast && saved === null ? { explosifAFaire: true as const }');
    expect(ecran).toContain('payload.explosifAFaire === true ? { explosifFait: false }');
    expect(ecran).toContain('await marquerExplosifFait(id, ex.id, setIndex);');
  });

  it('un bloc fini : l’écran se cale sur sa ligne, d’un saut net (jamais animé)', () => {
    const effet = ecran.slice(
      ecran.indexOf('useLayoutEffect(() => {'),
      ecran.indexOf('if (data.loading)'),
    );
    expect(effet).toContain("scrollIntoView({ block: 'start' })");
    expect(effet).not.toContain('smooth');
    // Seulement quand le bloc d'avant est FINI : remplacer un exercice ne fait rien défiler.
    expect(effet).toContain(".etat !== 'fait'");
    // La ligne s'arrête SOUS la barre d'avancement collée en haut.
    expect(lire('src/screens/Session.module.css')).toMatch(
      /\.blocSeance \{\s*scroll-margin-top: calc\(env\(safe-area-inset-top, 0px\) \+ 68px\);/,
    );
  });

  it('rien de tout cela n’est enregistré : aucun réglage, aucune table', () => {
    const moteur = lire('src/engine/seanceAllegee.ts');
    expect(moteur).not.toMatch(/from '\.\.\/db|from 'react'|localStorage/);
    expect(ecran).not.toMatch(/localStorage/);
  });
});

describe('ce qui ne bouge pas', () => {
  it('la séance LADIES garde ses écrans (second temps, §6 point 5)', () => {
    const ladies = lire('src/screens/femmes/SeanceFemmes.tsx');
    expect(ladies).not.toMatch(/LigneBloc|seanceAllegee|onBasculer/);
  });

  it('les styles nouveaux passent par les jetons, avant le bloc MASS', () => {
    const css = lire('src/screens/Session.module.css');
    const debut = css.indexOf('.blocSeance {');
    const fin = css.indexOf('/* « Dernière fois » tient sur une ligne');
    expect(debut).toBeGreaterThan(-1);
    expect(fin).toBeGreaterThan(debut);
    expect(css.slice(debut, fin)).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(fin).toBeLessThan(css.indexOf('SÉANCE MASS — d'));
  });
});
