/**
 * Accueil — la carte d'une famille qui se retourne (Guillaume, 26 novembre).
 *
 * Ces tests figent :
 * - le verso ne dit QUE ce que le catalogue dit (résumé, objectifs écrits) :
 *   aucun texte inventé, et un programme sans objectifs n'en reçoit pas ;
 * - toucher une tuile la retourne ; « Voir les programmes » mène, comme
 *   avant, au catalogue sur cette famille ;
 * - la carte passe devant tout (rendue dans `body`), se ferme par Échap, et
 *   respecte le mouvement réduit ;
 * - le bouton reste lisible pour les quatre familles.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAMILLES } from '../data/catalogue';
import { HABILLAGE } from '../data/famillesVisuel';
import { DUREE_RETOURNEMENT, qualitesDe, rectangleOuvert } from './FamilleRetournee';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const famille = (id: string) => FAMILLES.find((f) => f.id === id)!;

describe('le verso : le catalogue, mot pour mot', () => {
  it('POWER : les objectifs écrits de POWER CYCLE 1, et rien d’autre', () => {
    const power12 = famille('power').programmes.find((p) => p.id === 'power12')!;
    expect(qualitesDe(famille('power'))).toEqual([
      { nom: 'POWER CYCLE 1', objectifs: power12.objectifs },
    ]);
    expect(power12.objectifs.length).toBeGreaterThan(0);
  });

  it('MASS : FORCE puis CONGESTION, chacun sous son nom (la force n’est pas absente de MASS)', () => {
    const q = qualitesDe(famille('mass'));
    expect(q.map((x) => x.nom)).toEqual(['MASS FORCE', 'MASS CONGESTION']);
    // Les mots de Guillaume pour le cycle de force.
    expect(q[0]!.objectifs).toEqual([
      'Devenir plus fort et continuer de progresser, sans se blesser',
    ]);
    // MASS HYPERTROPHIE est à venir : aucun objectif écrit, il n'en reçoit pas.
    expect(famille('mass').programmes.find((p) => p.id === 'mass8')!.objectifs).toEqual([]);
  });

  it('POWER : aucun objectif personnel (« c’était uniquement pour moi »)', () => {
    const tous = FAMILLES.flatMap((f) => f.programmes.flatMap((p) => p.objectifs)).join(' | ');
    expect(tous).not.toMatch(/chaîne postérieure|Rattraper l’écart/);
    expect(qualitesDe(famille('power'))[0]!.objectifs).toHaveLength(2);
  });

  it('chaque liste d’objectifs porte le NOM de son programme, même seule', () => {
    const src = lire('./FamilleRetournee.tsx');
    expect(src).toMatch(/<h4 className=\{local\.nomProgramme\}>\s*<span>\{p\.nom\}<\/span>/);
    expect(src).not.toMatch(/decrits\.length > 1 &&/);
  });

  it('LADIES : LADIES CYCLE 1 ; ME, MYSELF & I : son résumé seul', () => {
    expect(qualitesDe(famille('femmes')).map((x) => x.nom)).toEqual(['LADIES CYCLE 1']);
    expect(qualitesDe(famille('perso'))).toEqual([]);
  });

  it('le composant n’écrit aucun texte de programme à la main', () => {
    const src = lire('./FamilleRetournee.tsx');
    expect(src).toContain('{famille.resume}');
    expect(src).toContain('{famille.sousTitre}');
    // Les seuls mots propres à la carte : la rubrique, la pastille du programme
    // suivi, le bouton de repli, « Fermer ». Les boutons d'accès direct et le
    // lien sont composés par `engine/accesDirect.ts`, depuis le catalogue.
    const textes = [...src.matchAll(/>\s*([A-ZÀ-Ý][^<>{}]{3,})\s*</g)].map((m) => m[1]!.trim());
    expect(textes.sort()).toEqual(['Ce que tu développes', 'En cours', 'Voir les programmes']);
  });
});

describe('le geste', () => {
  it('la carte ouverte occupe presque tout l’écran, sous l’encoche', () => {
    expect(rectangleOuvert(402, 874, 0)).toEqual({ top: 14, left: 14, width: 374, height: 846 });
    expect(rectangleOuvert(402, 874, 47)).toEqual({ top: 61, left: 14, width: 374, height: 799 });
  });

  it('toucher une tuile la retourne ; le verso mène au catalogue de la famille', () => {
    const accueil = lire('../screens/AccueilScreen.tsx');
    expect(accueil).not.toMatch(/onClick=\{\(\) => onFamille\(famille\.id\)\}/);
    expect(accueil).toMatch(/setRetournee\(\{\s*famille,/);
    expect(accueil).toContain('onVoir={() => onFamille(retournee.famille.id)}');
  });

  it('devant tout, fermée par Échap, focus sur « Fermer », mouvement réduit respecté', () => {
    const src = lire('./FamilleRetournee.tsx');
    expect(src).toContain('createPortal(');
    expect(src).toContain('document.body');
    expect(src).toContain("e.key === 'Escape'");
    expect(src).toContain('fermer.current?.focus');
    expect(src).toContain('aria-modal="true"');
    const css = lire('./FamilleRetournee.module.css');
    expect(css).toMatch(/backface-visibility: hidden/);
    // Une seule durée, portée par le composant ; assez lente pour se lire.
    expect(DUREE_RETOURNEMENT).toBeGreaterThanOrEqual(900);
    expect(DUREE_RETOURNEMENT).toBeLessThanOrEqual(1200);
    expect(css).not.toMatch(/0\.56s/);
    expect(src).toContain("'--duree': `${String(DUREE_RETOURNEMENT)}ms`");
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/);
  });
});

describe('l’écriture ne bouge pas pendant le demi-tour (vidéo de Guillaume, 26 novembre)', () => {
  it('le verso est dessiné à sa taille FINALE, puis mis à l’échelle de la carte', () => {
    const src = lire('./FamilleRetournee.tsx');
    expect(src).toContain('const echelle = cible.width / final.width;');
    expect(src).toMatch(/width: final\.width,\s*height: final\.height,/);
    expect(src).toContain('transform: `scale(${String(echelle)})`');
    const css = lire('./FamilleRetournee.module.css');
    const interieur = css.slice(css.indexOf('\n.versoInterieur {'));
    expect(interieur).toMatch(/transform-origin: 0 0;/);
    // Même durée et même courbe que la carte : l'échelle suit sa largeur.
    expect(interieur).toMatch(
      /transition: transform var\(--duree, 950ms\) cubic-bezier\(0\.45, 0, 0\.2, 1\)/,
    );
    expect(css).toMatch(/width var\(--duree, 950ms\) cubic-bezier\(0\.45, 0, 0\.2, 1\)/);
  });

  it('les photos de la carte se chargent tout de suite (jamais noires pendant le pivot)', () => {
    const src = lire('./FamilleRetournee.tsx');
    const photos = [...src.matchAll(/<Visuel [^>]*\/>/g)].map((m) => m[0]);
    expect(photos).toHaveLength(2);
    for (const v of photos) expect(v).toContain('prioritaire');
  });
});

describe('le bouton « Voir les programmes » se lit pour les quatre familles', () => {
  const lum = (r: number, g: number, b: number) => {
    const c = [r, g, b].map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  it('blanc sur la teinte assombrie de 22 % : 4,5:1 au moins', () => {
    const css = lire('./FamilleRetournee.module.css');
    expect(css).toContain('color-mix(in srgb, var(--teinte) 78%, #000 22%) 50%');
    for (const id of ['power', 'mass', 'femmes', 'perso'] as const) {
      const h = HABILLAGE[id].teinte;
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) * 0.78);
      const contraste = 1.05 / (lum(r!, g!, b!) + 0.05);
      expect(contraste, `${id} ${h}`).toBeGreaterThan(4.5);
    }
  });
});
