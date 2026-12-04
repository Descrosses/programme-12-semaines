/**
 * Fin du questionnaire « Votre plan alimentaire » : RIEN ne s'envoie
 * (Guillaume, 4 décembre : l'utilisateur est autonome, plus de coach —
 * `regles-premier-lancement.md` §8). Le résumé reste, replié, à copier.
 *
 * Avant : WhatsApp et e-mail vers Guillaume quand la cible n'était pas
 * calculée, avec son numéro et son adresse écrits dans l'appli.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as DONNEES from '../data/questionnairePlanAlimentaire';

const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const src = lire('./QuestionnairePlanScreen.tsx');
const fin = src.slice(src.indexOf('function Fin('), src.indexOf('export function DansMonPlan('));

describe('le résumé à la fin du questionnaire', () => {
  it('replié, « Copier » seulement, dans tous les cas', () => {
    expect(fin).toContain('{cas !== null && (');
    expect(fin).toContain('<details');
    expect(fin).toContain('<summary>Mon résumé</summary>');
    expect(fin).toContain('TEXTES.copierSeulement');
    expect(fin).toContain('Rien n’est envoyé : tes réponses restent sur ton téléphone.');
  });

  it('aucun envoi nulle part : ni WhatsApp, ni e-mail, ni coordonnées', () => {
    for (const f of [
      './QuestionnairePlanScreen.tsx',
      '../data/questionnairePlanAlimentaire.ts',
      '../engine/questionnairePlanAlimentaire.ts',
    ]) {
      // Sans les commentaires : ils racontent ce qui existait avant.
      const texte = lire(f)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      for (const interdit of ['wa.me', 'mailto:', 'WhatsApp', '@hotmail', '336999'])
        expect(texte, `${f} : ${interdit}`).not.toContain(interdit);
    }
    expect(src).not.toContain('EnvoiDuResume');
    expect('ENVOI' in DONNEES).toBe(false);
  });

  it('rien tant que le cas de la cible n’est pas connu', () => {
    expect(fin).toMatch(/useState<PropositionCible\['cas'\] \| null>\(null\)/);
    expect(fin).toContain('onCas={setCas}');
  });

  it('les textes de sécurité ne renvoient plus vers Guillaume', () => {
    expect(DONNEES.CHAPEAUX_PROFIL.p3).toBe(
      'Quelques questions pour votre sécurité. Vos réponses restent sur votre téléphone.',
    );
    expect(DONNEES.NOTE_SECURITE).toContain('professionnel de santé');
    expect(DONNEES.MENTION_SECURITE).toContain('PROFESSIONNEL DE SANTÉ');
    const tout = JSON.stringify(DONNEES);
    expect(tout).not.toMatch(/Guillaume|coach/i);
  });
});
