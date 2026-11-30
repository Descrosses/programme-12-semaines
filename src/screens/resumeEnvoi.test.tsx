/**
 * Fin du questionnaire « Votre plan alimentaire » (Guillaume, 30 novembre,
 * « go résumé ») : quand l'appli CALCULE la cible, l'envoyer par WhatsApp ou
 * e-mail ne déclenche rien — et ce sont des données de santé. Les boutons
 * d'envoi ne restent que si la cible n'est PAS calculée (posée par
 * Guillaume, réponses incomplètes, programme sans calcul) ; sinon, le résumé
 * est replié, à copier seulement. Le texte du résumé, lui, ne change pas
 * (comparé au site par `questionnairePlanAlimentaire.test.ts`).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync(new URL('./QuestionnairePlanScreen.tsx', import.meta.url), 'utf8');
const debutFin = src.indexOf('function Fin(');
const finFin = src.indexOf('function EnvoiDuResume(');
const fin = src.slice(debutFin, finFin);
const replie = fin.slice(fin.indexOf("cas === 'proposee'"), fin.indexOf('<EnvoiDuResume'));
const envoi = src.slice(finFin, src.indexOf('\n}\n', finFin));

describe('le résumé à la fin du questionnaire', () => {
  it('cible calculée : replié, « Copier » seulement, aucun envoi', () => {
    expect(replie).toContain('<details');
    expect(replie).toContain('<summary>Mon résumé</summary>');
    expect(replie).toContain('TEXTES.copierSeulement');
    for (const interdit of ['wa.me', 'mailto:', 'envoyerWhatsapp', 'envoyerEmail', 'TEXTES.fin2'])
      expect(replie).not.toContain(interdit);
  });

  it('cible NON calculée : WhatsApp, e-mail et la consigne du site, comme avant', () => {
    expect(fin).toContain('cas !== null && <EnvoiDuResume');
    for (const attendu of [
      'TEXTES.fin2',
      'wa.me/',
      'mailto:',
      'TEXTES.envoyerWhatsapp',
      'TEXTES.envoyerEmail',
      'TEXTES.copierSeulement',
    ])
      expect(envoi).toContain(attendu);
  });

  it('ni l’un ni l’autre tant que le cas n’est pas connu', () => {
    expect(fin).toMatch(/useState<PropositionCible\['cas'\] \| null>\(null\)/);
    expect(fin).toContain('onCas={setCas}');
  });
});
