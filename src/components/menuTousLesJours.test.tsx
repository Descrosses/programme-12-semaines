/**
 * Retours de Guillaume du 30 novembre sur la semaine de repas :
 * 1. « Ce menu tous les jours de la semaine » sous les repas du jour, qui se
 *    confirme ; une fois les 7 jours identiques, une phrase le dit à sa place ;
 * 2. la quantité d'un aliment SE VOIT touchable : un cadre et le crayon de la
 *    pesée (« pas très clair […] qu'il faut cliquer dessus »).
 * Le geste lui-même (confirmer, copier) est rejoué par `copierJour.test.ts`.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FOOD_LIBRARY } from '../data/foodLibrary';
import { composerSemaine, copierJourSurSemaine, type SemaineRepas } from '../engine/semaineRepas';
import { LigneAliment } from './PlanPerso';
import { SemaineRepasSection } from './SemaineRepasSection';

const noop = () => {};
const section = (semaine: SemaineRepas) =>
  renderToStaticMarkup(
    <SemaineRepasSection
      semaine={semaine}
      cibleActuelle={semaine.cible}
      jourInitial={0}
      aujourdhui="2026-11-30"
      cible={null}
      preferes={[]}
      catalogue={FOOD_LIBRARY}
      customs={[]}
      onCreateCustom={noop}
      onChange={noop}
      onRecomposer={noop}
      onQuitter={noop}
    />,
  );
const SEMAINE = composerSemaine({ kcal: 3300, proteinG: 140 }, [], FOOD_LIBRARY, '2026-11-30');

describe('« Ce menu tous les jours de la semaine »', () => {
  it('proposé sous les repas tant que les jours diffèrent', () => {
    const h = section(SEMAINE);
    expect(h).toContain('data-copier-jour');
    expect(h).toContain('Ce menu tous les jours de la semaine');
    expect(h).not.toContain('data-menu-identique');
    // Sous les repas du jour, avant « + Ajouter un repas ».
    expect(h.indexOf('data-copier-jour')).toBeLessThan(h.indexOf('data-ajouter-repas'));
  });

  it('les 7 jours identiques : la phrase remplace le bouton', () => {
    const h = section(copierJourSurSemaine(SEMAINE, 0, FOOD_LIBRARY));
    expect(h).not.toContain('data-copier-jour');
    expect(h).toContain('Les 7 jours suivent ce menu.');
  });
});

describe('la quantité se voit touchable', () => {
  const ligne = (qty: number | null, ouverte = false) =>
    renderToStaticMarkup(
      <ul>
        <LigneAliment
          food={FOOD_LIBRARY['skyr']!}
          qty={qty}
          kcal={130}
          horsListe={false}
          ouverte={ouverte}
          ouvertEnRemplacement={false}
          customs={[]}
          onToggle={noop}
          onQty={noop}
          onRetirer={noop}
          onRemplacer={noop}
          onChoisi={noop}
          onCreateCustom={noop}
          onFermerRemplacement={noop}
        />
      </ul>,
    );

  it('un cadre et le crayon, DANS la ligne-bouton, posée ou « à poser »', () => {
    for (const h of [ligne(200), ligne(null)]) {
      const bouton = h.match(/<button[\s\S]*?<\/button>/)![0];
      expect(bouton).toContain('data-quantite-reglable');
      expect(bouton).toMatch(/aria-hidden="true"><svg/);
    }
    expect(ligne(null)).toContain('à poser');
  });

  it('la ligne ouverte le dit sur le cadre', () => {
    expect(ligne(200)).toContain('data-ouverte="false"');
    expect(ligne(200, true)).toContain('data-ouverte="true"');
  });
});
