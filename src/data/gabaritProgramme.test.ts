/**
 * Le gabarit de ME, MYSELF & I (`regles-gabarit-programme.md`, BROUILLON).
 *
 * Tant que le texte n'est pas validé, rien n'est codé. Mais deux choses se
 * vérifient déjà, pour que le brouillon ne mente pas :
 * - l'exemple du §4 est ACCEPTÉ par le validateur, en suivi partiel (une
 *   ligne laissée sans prescription), sans durée ;
 * - la consigne du §3 nomme CHAQUE champ que le validateur accepte, et
 *   aucun qu'il refuserait — sinon l'assistant écrirait un fichier refusé.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validerProgramme } from '../engine/perso/valider';

const md = readFileSync(new URL('../../regles-gabarit-programme.md', import.meta.url), 'utf8');
const bloc = (langue: string) => {
  const debut = md.indexOf('```' + langue + '\n');
  return md.slice(debut + langue.length + 4, md.indexOf('\n```', debut + 4));
};
const CONSIGNE = bloc('text');
const EXEMPLE = bloc('json');

describe('le gabarit de programme', () => {
  it('l’exemple du §4 passe le validateur : 6 lignes, 5 suivies, durée à demander', () => {
    const v = validerProgramme(EXEMPLE);
    if (!v.ok) throw new Error(JSON.stringify(v.erreurs, null, 1));
    expect(v.rapport.lignes).toBe(6);
    expect(v.rapport.compatibles).toBe(5);
    expect(v.rapport.consultables.map((l) => l.exerciceId)).toEqual(['etirements']);
    expect(v.rapport.dureeADemander).toBe(true);
    expect(v.programme.semaines[0]!.seances.map((s) => s.jour)).toEqual([0, 3]);
    // La pyramide garde ses trois séries, chacune sa charge.
    const squat = v.programme.semaines[0]!.seances[1]!.lignes[0]!;
    expect(squat.prescription!.series.map((s) => s.chargeKg)).toEqual([40, 50, 60]);
  });

  it('la consigne nomme chaque champ du validateur, et aucun autre', () => {
    const source = readFileSync(new URL('../engine/perso/valider.ts', import.meta.url), 'utf8');
    // Les clés admises : les listes passées à `objetStrict` (la 1re de chaque appel).
    const admises = new Set<string>(['format', 'schemaVersion']);
    for (const m of source.matchAll(/objetStrict\(\s*[^[]*?\[([^\]]*)\]/gs)) {
      for (const cle of m[1]!.matchAll(/'([a-zA-Z]+)'/g)) admises.add(cle[1]!);
    }
    expect(admises.size).toBeGreaterThanOrEqual(35);
    for (const cle of admises) expect(CONSIGNE, cle).toContain(`"${cle}"`);
    // Et rien d'inventé : toute clé écrite "ainsi" suivie de deux-points ou
    // d'une parenthèse d'explication est une clé du format.
    for (const m of CONSIGNE.matchAll(/"([a-zA-Z]+)"\s*(?::|\((?:obligatoire|facultatif)\))/g)) {
      expect(admises.has(m[1]!), m[1]).toBe(true);
    }
  });

  it('la consigne dit les bornes du validateur, et interdit d’inventer', () => {
    for (const phrase of [
      '8 à 24 caractères',
      '40 caractères au plus',
      'de 1 à 12',
      '1 à 40 lignes',
      '2 000 caractères',
      '0 = lundi',
      '6 = dimanche',
      '"jours", "exclusion", "identite", "convention", "texte"',
      "N'invente rien",
      'POSE-MOI la question',
    ]) {
      expect(CONSIGNE, phrase).toContain(phrase);
    }
    // Aucune marque d'assistant, aucun lien.
    expect(md).not.toMatch(/chatgpt|openai|gemini|copilot|mistral|https?:\/\//i);
  });

  it('un fichier que la consigne interdit est bien refusé', () => {
    const casse = (modifier: (o: any) => void) => {
      const o = JSON.parse(EXEMPLE);
      modifier(o);
      return validerProgramme(JSON.stringify(o)).ok;
    };
    // Une clé hors consigne, un repos manquant dans un superset, deux séances le même jour.
    expect(casse((o) => (o.programme.niveau = 'débutant'))).toBe(false);
    expect(casse((o) => delete o.semaines[0].seances[0].lignes[1].prescription.reposSec)).toBe(
      false,
    );
    expect(casse((o) => (o.semaines[0].seances[1].jour = 0))).toBe(false);
    expect(casse((o) => (o.programme.uid = 'avec-tiret'))).toBe(false);
    expect(casse((o) => (o.semaines[0].numeros = [1]))).toBe(false);
  });
});
