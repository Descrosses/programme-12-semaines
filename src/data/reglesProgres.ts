/**
 * Les règles du progrès — transcription de `regles-progres.md` (VALIDÉ par
 * Guillaume le 4 décembre). Le .md fait foi : `engine/progres.test.ts` relit
 * ses tableaux. Aucune logique ici.
 */

/** §2.1 — colonne « Type d'exercice », dans l'ordre du tableau. */
export const TYPES_DE_RECORD = [
  'Chargé (kg × reps)',
  'Poids du corps (reps seules)',
  'Saut (cm)',
  'Sprint (s)',
  'Test 1RM du combine',
] as const;

/** §3 — colonne « Ligne » du bilan de fin de séance, dans l'ordre. */
export const LIGNES_DU_BILAN = [
  'Durée',
  'Séries',
  'Tonnage',
  'Records',
  'Par rapport à la dernière fois',
] as const;
