/**
 * « Recommencer à zéro » dans Parcours (Guillaume, 1er décembre, maquettes
 * validées, « go nouveau parcours ») : le câblage de l'écran. La base est
 * figée par `db/recommencerCycle.test.ts` ; le parcours complet a été joué au
 * navigateur (garder, effacer, annuler).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync(new URL('./ParcoursScreen.tsx', import.meta.url), 'utf8');
const plat = src.replace(/\s+/g, ' ');

describe('Recommencer à zéro — écran Parcours', () => {
  it('le bouton n’existe que sur un cycle qui porte déjà quelque chose (vierge : « Supprimer »)', () => {
    expect(plat).toMatch(
      /\{!v\.vierge && v\.cycle\.id !== undefined && recommencement\?\.cycleId !== v\.cycle\.id && \(/,
    );
    expect(plat).toContain('Recommencer à zéro');
  });

  it('« Effacer » passe par une SECONDE confirmation qui chiffre ce qui part', () => {
    // Le choix « Effacer ce début » ne fait qu'ouvrir l'étape suivante…
    expect(plat).toContain('onVersEffacer={() => void versEffacer(v.cycle.id!)}');
    expect(plat).toMatch(
      /async function versEffacer\(cycleId: number\) \{ setRecommencement\(\{ cycleId, etape: 'effacer', bilan: await bilanAEffacer\(cycleId\) \}\);/,
    );
    // …et seul le bouton rouge de cette étape efface.
    const etape = src.slice(
      src.indexOf("if (recommencement.etape === 'effacer')"),
      src.indexOf('const semaine = vue.semaine'),
    );
    expect(etape).toContain('onClick={onEffacer}');
    expect(etape).toContain('Effacer et recommencer');
    expect(etape).toContain('Séances faites');
    expect(etape).toContain('Séries enregistrées');
  });

  it('« Garder » écrit tout de suite, l’historique dit « Arrêté » et la semaine de l’arrêt', () => {
    expect(plat).toContain("onGarder={() => void recommencer(v.cycle, 'garder')}");
    expect(plat).toContain("v.cycle.statut === 'termine' || v.cycle.statut === 'arrete'");
    expect(plat).toContain(
      "avecArretes ? 'Mes cycles terminés et arrêtés' : 'Mes cycles terminés'",
    );
    expect(plat).toContain('arrêté en semaine ${v.semaineArret}');
  });

  it('l’annonce du nouveau départ survit au rechargement de l’écran, hors de la carte', () => {
    expect(plat).toContain('departAnnonce = { id: neuf.id, fin, le: Date.now() };');
    expect(plat).toContain('${local.nouveauDepart} ${local.horsCarte}');
  });
});
