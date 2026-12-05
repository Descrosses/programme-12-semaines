/**
 * La réponse d'un assistant, collée dans MAJK (`regles-gabarit-programme.md`
 * §2). Pur : aucun React, aucune base.
 *
 * Rien n'est réparé ni deviné : on isole le bloc JSON, et c'est le
 * validateur qui juge — le même que pour un fichier.
 */
import type { ErreurValidation } from './types';

/**
 * Le bloc entre la PREMIÈRE « { » et la DERNIÈRE « } » du texte collé : un
 * assistant entoure volontiers sa réponse d'une phrase ou de ``` . `null`
 * s'il n'y en a pas.
 */
export function extraireJson(texte: string): string | null {
  const debut = texte.indexOf('{');
  const fin = texte.lastIndexOf('}');
  if (debut === -1 || fin <= debut) return null;
  return texte.slice(debut, fin + 1);
}

/** Ce que « Copier les erreurs » met dans le presse-papiers. */
export function texteDesErreurs(entete: string, erreurs: readonly ErreurValidation[]): string {
  return [entete, ...erreurs.map((e) => `- ${e.message} (${e.chemin})`)].join('\n');
}
