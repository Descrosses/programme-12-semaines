/**
 * Le gabarit de ME, MYSELF & I (`regles-gabarit-programme.md`, VALIDÉ le 5
 * décembre, « go consigne »).
 *
 * Ce que ces tests figent :
 * - la consigne copiée est celle du §3, au caractère près, et les textes de
 *   l'écran ceux du §2 ;
 * - l'exemple du §4 est ACCEPTÉ par le validateur, en suivi partiel (une
 *   ligne laissée sans prescription), sans durée ;
 * - la consigne nomme CHAQUE champ que le validateur accepte, et aucun qu'il
 *   refuserait — sinon l'assistant écrirait un fichier refusé ;
 * - une réponse collée : le bloc entre la première « { » et la dernière
 *   « } », rien de réparé ; le MÊME validateur que pour un fichier ;
 * - MAJK n'envoie rien : aucun appel réseau, aucune marque, aucun lien.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { CollerReponse, GabaritProgramme } from '../components/perso/GabaritProgramme';
import { extraireJson, texteDesErreurs } from '../engine/perso/reponseCollee';
import { validerProgramme } from '../engine/perso/valider';
import { CONSIGNE_PROGRAMME, TEXTES_GABARIT } from './gabaritProgramme';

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
      // 5 décembre, après l'essai réel : l'orthographe est corrigée hors de « texteOriginal ».
      "corrige l'orthographe, les accents, les majuscules et la ponctuation",
      'Ne change JAMAIS un mouvement, un chiffre ni le sens',
      "c'est la preuve",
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

describe('la consigne et l’écran, transcrits du .md', () => {
  const plat = md.replace(/^>\s?/gm, '').replace(/\s+/g, ' ');
  const droit = (t: string) => t.replace(/’/g, "'");

  it('la consigne copiée est celle du §3, au caractère près', () => {
    expect(CONSIGNE_PROGRAMME).toBe(CONSIGNE);
    expect(CONSIGNE_PROGRAMME.length).toBeGreaterThan(4000);
  });

  it('les textes de l’écran sont ceux du §2', () => {
    for (const t of [
      TEXTES_GABARIT.titre,
      ...TEXTES_GABARIT.etapes,
      TEXTES_GABARIT.copier,
      TEXTES_GABARIT.prudence,
      TEXTES_GABARIT.coller,
      TEXTES_GABARIT.lire,
      TEXTES_GABARIT.voir,
      TEXTES_GABARIT.copierErreurs,
      TEXTES_GABARIT.enteteErreurs,
      TEXTES_GABARIT.copieImpossible,
      TEXTES_GABARIT.sansJson,
    ]) {
      expect(plat, t).toContain(droit(t));
    }
  });

  it('le bloc : trois étapes, un bouton, la prudence, la consigne à lire', () => {
    const h = renderToStaticMarkup(createElement(GabaritProgramme, { ouvert: true }));
    expect(h).toMatch(
      /<details[^>]*open=""[^>]*data-gabarit|<details[^>]*data-gabarit[^>]*open=""/,
    );
    expect(h.match(/<li>/g)).toHaveLength(3);
    expect(h).toContain('>Copier la consigne<');
    expect(h).toContain('Ton document part chez l’assistant que tu choisis, pas chez MAJK.');
    expect(h).toContain('<textarea readOnly=""');
    // Replié une fois un programme importé ; la zone de collage, elle, est toujours là.
    const ferme = renderToStaticMarkup(createElement(GabaritProgramme, { ouvert: false }));
    expect(ferme).not.toMatch(/<details[^>]*data-gabarit[^>]*open=""|open=""[^>]*data-gabarit/);
    const coller = renderToStaticMarkup(createElement(CollerReponse, { onLire: () => {} }));
    expect(coller).toContain('>Coller la réponse<');
    expect(coller).toMatch(/<button[^>]*disabled=""[^>]*>Lire la réponse</);
  });
});

describe('une réponse collée', () => {
  it('le bloc entre la première « { » et la dernière « } », le reste est écarté', () => {
    const entouree = `Voici ton fichier :\n\`\`\`json\n${EXEMPLE}\n\`\`\`\nBonne séance !`;
    const extrait = extraireJson(entouree)!;
    expect(extrait).toBe(EXEMPLE.trim());
    expect(validerProgramme(extrait).ok).toBe(true);
  });

  it('sans accolade : rien ; un texte abîmé n’est pas réparé', () => {
    expect(extraireJson('Je ne peux pas lire ce PDF.')).toBeNull();
    expect(extraireJson('} à l’envers {')).toBeNull();
    // Une virgule en trop : extrait tel quel, et refusé par le validateur.
    const abime = EXEMPLE.replace('"schemaVersion": 1,', '"schemaVersion": 1,,');
    expect(validerProgramme(extraireJson(abime)!).ok).toBe(false);
  });

  it('« Copier les erreurs » : la phrase, puis une ligne par erreur avec son chemin', () => {
    const v = validerProgramme(EXEMPLE.replace('"exemplegabarit01"', '"avec-tiret"'));
    if (v.ok) throw new Error('attendu : refus');
    const t = texteDesErreurs(TEXTES_GABARIT.enteteErreurs, v.erreurs);
    expect(t.split('\n')[0]).toBe('Corrige ces erreurs et redonne le fichier complet :');
    expect(t).toContain('- L’uid compte 8 à 24 minuscules ou chiffres. (programme.uid)');
  });
});

describe('le branchement, et ce que MAJK ne fait pas', () => {
  const lire = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const page = lire('../components/perso/ImportProgramme.tsx');

  it('la page d’import : le bloc au-dessus du fichier, la réponse collée, les erreurs à copier', () => {
    expect(page.indexOf('<GabaritProgramme')).toBeGreaterThan(-1);
    expect(page.indexOf('<GabaritProgramme')).toBeLessThan(page.indexOf('type="file"'));
    expect(page).toContain('<GabaritProgramme ouvert={lireMemoire().programmes.length === 0} />');
    expect(page).toContain('<CollerReponse onLire={lireTexte} />');
    // Le texte collé passe par le MÊME validateur, et rien n'est enregistré à la lecture.
    const lireTexte = page.slice(
      page.indexOf('function lireTexte('),
      page.indexOf('async function importer('),
    );
    expect(lireTexte).toContain('validerProgramme(texte)');
    expect(lireTexte).not.toMatch(/importerProgramme|completerIllustrations/);
    expect(page).toContain('texteDesErreurs(TEXTES_GABARIT.enteteErreurs, refus)');
  });

  it('MAJK n’envoie rien : ni réseau, ni marque, ni lien', () => {
    for (const f of [
      '../components/perso/GabaritProgramme.tsx',
      '../engine/perso/reponseCollee.ts',
      './gabaritProgramme.ts',
    ]) {
      const src = lire(f);
      expect(src, f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|https?:\/\//);
      expect(src, f).not.toMatch(/chatgpt|openai|gemini|copilot|mistral|claude/i);
    }
  });
});
