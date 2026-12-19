/**
 * L'accès direct à un programme (Guillaume, 19 décembre : « ceux qui
 * connaissent déjà n'ont pas 4-5 clics à faire pour accéder au programme » ;
 * « go » sur les deux maquettes).
 *
 * La règle : le bouton du programme est au premier niveau, l'explication
 * reste un toucher derrière.
 *
 * - Accueil, carte retournée : un bouton par programme qu'on peut ouvrir, le
 *   programme SUIVI en premier ; deux au plus ; un programme terminé ne se
 *   recommence pas d'ici (il se confirme au catalogue).
 * - Catalogue : le bouton est SUR la ligne, plus au bas du détail.
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FAMILLES, type FamilleId, type ProgrammeDefinition } from '../data/catalogue';
import type { CycleRow } from '../db/db';
import { CatalogueScreen } from './CatalogueScreen';
import {
  BOUTONS_AU_PLUS,
  LIBELLE_LIGNE,
  boutonsDirects,
  lienDuCatalogue,
} from '../engine/accesDirect';

const famille = (id: FamilleId) => FAMILLES.find((f) => f.id === id)!;
const cycle = (programmeId: string, statut: CycleRow['statut']) =>
  ({ programmeId, statut }) as unknown as CycleRow;
const textes = (id: FamilleId, cycles: CycleRow[]) =>
  boutonsDirects(famille(id).programmes, cycles).map((b) => b.texte);
const lire = (chemin: string) => readFileSync(chemin, 'utf8');

describe('carte retournée — les boutons d’accès direct', () => {
  it('POWER, rien de commencé : un seul bouton, le cycle 1 (les étapes à venir n’en ont pas)', () => {
    expect(textes('power', [])).toEqual(['Commencer POWER CYCLE 1']);
  });

  it('MASS, CONGESTION en cours : le programme suivi d’abord, puis celui à commencer', () => {
    expect(textes('mass', [cycle('mass4', 'en-cours')])).toEqual([
      'Reprendre MASS CONGESTION',
      'Commencer MASS FORCE',
    ]);
  });

  it('MASS, rien de commencé : l’ordre du catalogue (FORCE, puis CONGESTION)', () => {
    expect(textes('mass', [])).toEqual(['Commencer MASS FORCE', 'Commencer MASS CONGESTION']);
  });

  it('un cycle prévu se reprend ; un cycle d’un AUTRE programme ne change rien', () => {
    expect(textes('power', [cycle('power12', 'prevu')])).toEqual(['Reprendre POWER CYCLE 1']);
    expect(textes('power', [cycle('mass4', 'en-cours')])).toEqual(['Commencer POWER CYCLE 1']);
  });

  it('un programme terminé ou arrêté n’a PAS de bouton : recommencer se confirme au catalogue', () => {
    expect(textes('power', [cycle('power12', 'termine')])).toEqual([]);
    expect(textes('power', [cycle('power12', 'arrete')])).toEqual([]);
    // Terminé ET repris : il se reprend.
    expect(textes('power', [cycle('power12', 'termine'), cycle('power12', 'en-cours')])).toEqual([
      'Reprendre POWER CYCLE 1',
    ]);
  });

  it('un programme « à venir » n’a jamais de bouton, même avec un vieux cycle', () => {
    const aVenir = FAMILLES.flatMap((f) => f.programmes).filter((p) => p.statut !== 'disponible');
    expect(aVenir.length).toBeGreaterThan(5);
    for (const p of aVenir) {
      expect(boutonsDirects([p], [cycle(p.id, 'en-cours')]), p.nom).toEqual([]);
    }
  });

  it('deux boutons au plus : au-delà, la barre mangerait l’explication', () => {
    expect(BOUTONS_AU_PLUS).toBe(2);
    const modele = famille('mass').programmes.find((p) => p.id === 'mass4')!;
    const cinq = [1, 2, 3, 4, 5].map(
      (n): ProgrammeDefinition => ({ ...modele, id: `p${String(n)}`, nom: `P${String(n)}` }),
    );
    // Le programme suivi passe devant, même s'il est le dernier de la liste.
    expect(boutonsDirects(cinq, [cycle('p5', 'en-cours')]).map((b) => b.texte)).toEqual([
      'Reprendre P5',
      'Commencer P1',
    ]);
  });

  it('chaque famille écrite a son bouton dès l’installation', () => {
    expect(textes('femmes', [])).toEqual(['Commencer LADIES CYCLE 1']);
    // ME, MYSELF & I n'a aucun programme écrit : rien tant que rien n'est importé.
    expect(textes('perso', [])).toEqual([]);
  });

  it('le lien du dessous compte les programmes de la famille, et dit « parcours » ou « détail »', () => {
    expect(lienDuCatalogue(famille('power'), famille('power').programmes)).toBe(
      'Tout le parcours POWER · 6 étapes',
    );
    expect(lienDuCatalogue(famille('femmes'), famille('femmes').programmes)).toBe(
      'Tout le parcours LADIES · 8 étapes',
    );
    expect(lienDuCatalogue(famille('mass'), famille('mass').programmes)).toBe(
      'Tout le détail de MASS · 3 programmes',
    );
    expect(lienDuCatalogue(famille('perso'), [])).toBe('Importer ou gérer mes programmes');
  });
});

describe('carte retournée — l’écran', () => {
  const src = lire('src/components/FamilleRetournee.tsx');
  const css = lire('src/components/FamilleRetournee.module.css');

  it('les boutons viennent du moteur, sur TOUS les cycles du téléphone', () => {
    expect(src).toContain('const boutons = boutonsDirects(programmes, cycles);');
    expect(src).toContain('const programmes = programmesDeLaFamille(famille);');
    expect(src).toContain('onClick={() => ouvrir(b.programme.id)}');
    const accueil = lire('src/screens/AccueilScreen.tsx');
    expect(accueil).toContain('tousLesCycles(),');
    expect(accueil).toContain('cycles={cycles}');
    expect(accueil).toContain('onProgramme={onProgramme}');
  });

  it('le geste est celui du catalogue : aucun second chemin pour ouvrir un programme', () => {
    expect(lire('src/App.tsx')).toContain('onProgramme={commencerProgramme}');
    // La carte n'écrit rien en base elle-même.
    expect(src).not.toMatch(/demarrerCycle|activerCycle|db\/repo/);
  });

  it('un second appui pendant l’écriture n’ouvre pas deux cycles', () => {
    expect(src).toMatch(/if \(parti\.current\) return;\s*parti\.current = true;\s*onProgramme\(/);
  });

  it('sans bouton direct, « Voir les programmes » reste ; avec, le lien mène au catalogue', () => {
    const actions = src.slice(src.indexOf('data-actions'));
    expect(actions).toMatch(/boutons\.length > 0 \? \(/);
    expect(actions).toContain('data-lien-catalogue onClick={onVoir}');
    expect(actions).toMatch(/\) : \([\s\S]*onClick=\{onVoir\}>\s*Voir les programmes/);
    expect(actions).toContain('{lienDuCatalogue(famille, programmes)}');
  });

  it('le programme suivi dit « En cours » à côté de son nom, avec sa durée', () => {
    expect(src).toMatch(/actionPour\(p, cycles\) === 'reprendre' && \(\s*<span[^>]*data-en-cours/);
    expect(src).toContain('{p.dureeSemaines} semaines');
    const regle = css.slice(css.indexOf('\n.enCours {'));
    expect(regle.slice(0, regle.indexOf('}'))).toContain('background: var(--accent);');
    expect(regle.slice(0, regle.indexOf('}'))).toContain('color: var(--ink-on-accent);');
  });

  it('le premier bouton est plein, le suivant en contour ; le lien fait la taille d’un doigt', () => {
    expect(src).toContain("${rang > 0 ? local.voirSecond : ''}");
    const second = css.slice(css.indexOf('\n.voirSecond {'));
    expect(second.slice(0, second.indexOf('}'))).toContain('background: none;');
    const lien = css.slice(css.indexOf('\n.lien {'));
    expect(lien.slice(0, lien.indexOf('}'))).toContain('min-height: var(--tap);');
  });
});

describe('catalogue — le bouton est sur la ligne', () => {
  const rien = () => {};
  const section = (id: FamilleId) => {
    const html = renderToStaticMarkup(
      <CatalogueScreen familleOuverte={id} onOuvrirProgramme={rien} onDataChanged={rien} />,
    );
    const debut = html.indexOf(`id="famille-${id}"`);
    return html.slice(debut, html.indexOf('</section>', debut));
  };
  const lignes = (html: string) => html.split('<li class="_ligne_').slice(1);

  it('POWER : « Commencer » sur la ligne du cycle 1, SANS la déplier ; rien sur les étapes à venir', () => {
    const l = lignes(section('power'));
    expect(l).toHaveLength(6);
    expect(l[0]).toContain('data-action-ligne="commencer"');
    expect(l[0]).toContain(`>${LIBELLE_LIGNE.commencer}</span></button>`);
    // La ligne n'est pas dépliée : ni objectifs ni prérequis à l'écran.
    expect(l[0]).toContain('aria-expanded="false"');
    expect(l[0]).not.toContain('Objectifs');
    for (const ligne of l.slice(1)) {
      expect(ligne).not.toContain('data-action-ligne');
      expect(ligne).toContain('À venir');
      expect(ligne).toContain('Se débloque après');
    }
  });

  it('« Disponible » n’est plus écrit, ni en pastille ni sous la ligne : le bouton le dit', () => {
    for (const id of ['power', 'mass', 'femmes'] as const) {
      expect(section(id), id).not.toContain('Disponible');
    }
  });

  it('MASS et LADIES : un bouton par programme disponible, aucun sur un programme à venir', () => {
    const mass = lignes(section('mass'));
    expect(mass.map((x) => x.includes('data-action-ligne'))).toEqual([false, true, true]);
    const ladies = lignes(section('femmes'));
    expect(ladies.filter((x) => x.includes('data-action-ligne'))).toHaveLength(1);
    expect(ladies[0]).toContain('data-action-ligne="commencer"');
  });

  it('jamais un bouton dans un bouton : le nom, le bouton et le chevron sont voisins', () => {
    for (const ligne of lignes(section('mass'))) {
      const titre = ligne.slice(ligne.indexOf('_titreLigne_'));
      expect(titre.slice(0, titre.indexOf('</button>'))).not.toContain('<button');
    }
  });

  it('le détail n’a plus de bouton en bas ; « Recommencer » déplie sa confirmation', () => {
    const src = lire('src/screens/CatalogueScreen.tsx');
    expect(src.match(/onClick=\{\(\) => void agir\(p, action\)\}/g)).toHaveLength(1);
    expect(src).toContain('{LIBELLE_LIGNE[action]}');
    expect(src).toMatch(
      /action === 'recommencer' && aConfirmer\?\.id !== programme\.id\) \{\s*setAConfirmer\(programme\);\s*setDeplie\(programme\.id\);/,
    );
    expect(src).toContain('Ouvrir un nouveau cycle');
  });

  it('le programme suivi garde sa pastille « En cours », sous son nom', () => {
    const src = lire('src/screens/CatalogueScreen.tsx');
    expect(src).toMatch(/action !== 'aucune' && pastille\.ton === 'cours' && \(/);
    expect(src).toContain('className={`${local.etat} ${local.enCours}`}');
  });

  it('un second appui pendant l’écriture n’ouvre pas deux cycles', () => {
    const src = lire('src/screens/CatalogueScreen.tsx');
    expect(src).toContain("if (action === 'aucune' || occupe.current) return;");
    expect(src).toContain('occupe.current = true;');
  });

  it('« Commencer », « Reprendre », « Recommencer » : la même pastille, de taille fixe', () => {
    // Guillaume, 19 décembre : « un peu gros », et « la même taille, même
    // longueur pour chaque bouton ».
    const css = lire('src/screens/Catalogue.module.css');
    const regle = (nom: string) => {
      const r = css.slice(css.indexOf(`\n${nom} {`));
      return r.slice(0, r.indexOf('}'));
    };
    const pastille = regle('.pastilleAction');
    const largeur = Number(/\n  width: (\d+)px;/.exec(pastille)?.[1]);
    const hauteur = Number(/\n  height: (\d+)px;/.exec(pastille)?.[1]);
    // Fixes, donc égales pour les trois mots ; plus petites que la zone de toucher.
    expect(largeur).toBeGreaterThanOrEqual(90);
    expect(largeur).toBeLessThanOrEqual(104);
    expect(hauteur).toBeGreaterThanOrEqual(30);
    expect(hauteur).toBeLessThan(40);
    // Le bouton lui-même n'a plus ni fond ni marge : sa taille ne suit pas le mot.
    expect(regle('.actionLigne')).toContain('padding: 0;');
    expect(regle('.actionLigne')).not.toContain('background: var(--accent)');
    // Le mot est DANS la pastille, pour les trois actions.
    expect(lire('src/screens/CatalogueScreen.tsx')).toContain(
      '<span className={local.pastilleAction}>{LIBELLE_LIGNE[action]}</span>',
    );
  });

  it('le bouton de la ligne fait la taille d’un doigt', () => {
    const css = lire('src/screens/Catalogue.module.css');
    for (const nom of ['.actionLigne', '.chevronLigne', '.titreLigne']) {
      const regle = css.slice(css.indexOf(`\n${nom} {`));
      expect(regle.slice(0, regle.indexOf('}')), nom).toContain('min-height: var(--tap);');
    }
  });
});
