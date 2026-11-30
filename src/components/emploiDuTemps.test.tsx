/**
 * La frise de l'emploi du temps et son effet sur « Utiliser cette cible »
 * (§1 de `regles-repas-automatiques.md`, VALIDÉ le 30 novembre).
 */
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { proposerEmploiDuTemps } from '../engine/emploiDuTemps';
import { EmploiDuTempsCarte } from './EmploiDuTemps';

const texte = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const t = (hh: number, mm = 0) => hh * 60 + mm;
const E = proposerEmploiDuTemps({
  lever: t(6, 45),
  pdej: t(7, 30),
  dejeuner: t(12, 30),
  diner: t(19, 30),
  coucher: t(23),
});

describe('la frise', () => {
  it('vide : elle demande le premier repère, aucun bouton de validation', () => {
    const h = renderToStaticMarkup(
      <EmploiDuTempsCarte initial={null} nombreMax={6} onValider={() => {}} />,
    );
    expect(texte(h)).toContain('Touche la frise pour poser ton lever');
    expect(h).not.toContain('Valider mon emploi du temps');
  });

  it('remplie : les cinq repères, les collations et leur raison, le nombre de repas', () => {
    const h = texte(
      renderToStaticMarkup(<EmploiDuTempsCarte initial={E} nombreMax={6} onValider={() => {}} />),
    );
    for (const x of [
      'Lever 06 h 45',
      'Petit-déjeuner 07 h 30',
      'Déjeuner 12 h 30',
      'Dîner 19 h 30',
      'Coucher 23 h 00',
    ])
      expect(h).toContain(x);
    expect(h).toContain('Collation du matin 2 h 30 après ton petit-déjeuner');
    expect(h).toContain('10 h 00');
    expect(h).toContain('5 repas par jour.');
    expect(h).toContain('Valider mon emploi du temps');
  });

  it('enregistré : il le dit au lieu de reproposer le bouton', () => {
    const h = texte(
      renderToStaticMarkup(
        <EmploiDuTempsCarte initial={E} nombreMax={6} enregistre onValider={() => {}} />,
      ),
    );
    expect(h).toContain('Ton emploi du temps est enregistré');
    expect(h).not.toContain('Valider mon emploi du temps');
  });
});

describe('le câblage', () => {
  const src = readFileSync(new URL('./CibleCalculee.tsx', import.meta.url), 'utf8').replace(
    /\s+/g,
    ' ',
  );

  it('OBLIGATOIRE : « Utiliser cette cible » fermé tant qu’il n’est pas validé', () => {
    expect(src).toContain('{...(emploi === null ? { bloque:');
    expect(src).toContain('disabled={bloque !== undefined}');
  });

  it('le nombre de repas de la semaine composée vient de l’emploi du temps', () => {
    expect(src).toContain('nombreDeRepasDe(emploi)');
  });

  it('jamais dans le résumé envoyé au coach', () => {
    const q = readFileSync(
      new URL('../engine/questionnairePlanAlimentaire.ts', import.meta.url),
      'utf8',
    );
    expect(q).not.toMatch(/emploi|horaire|collation du matin/i);
  });
});
