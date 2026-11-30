/**
 * Poser ou effacer un maximum, sans jamais écrire de zéro.
 *
 * Deux écrans saisissent les 1RM — le parcours d'accueil et les Réglages — et
 * les deux doivent les ranger de la même façon, sinon l'un laisserait des
 * valeurs que l'autre croit effacées.
 *
 * Un `Stepper` vidé renvoie `null`. Écrire `{ 'back-squat': null }` ferait
 * croire au moteur qu'un maximum existe et ne vaut rien ; `oneRM` est un
 * `Record<string, number>`, une valeur absente s'exprime par l'absence de clé.
 * On la retire donc pour de bon.
 *
 * Un zéro est refusé pour la même raison, en pire : zéro est une PERFORMANCE
 * aux yeux du moteur, et les jours de readiness rouge prescrivent 65 % du
 * maximum. Un zéro donnerait une barre vide présentée comme un plan.
 */
export function poseMaximum(
  actuel: Record<string, number>,
  id: string,
  valeur: number | null,
): Record<string, number> {
  const suite = { ...actuel };
  if (valeur === null || !Number.isFinite(valeur) || valeur <= 0) delete suite[id];
  else suite[id] = valeur;
  return suite;
}

/** Du test du combine vers le maximum qu'il mesure (`settings.oneRM`). */
export const MAXIMUM_DU_TEST: Readonly<Record<string, string>> = {
  'test-squat-1rm': 'back-squat',
  'test-bench-1rm': 'bench-press',
  'test-deadlift-1rm': 'deadlift',
  'test-weighted-pullup-1rm': 'weighted-pullup',
  'test-push-press-1rm': 'push-press',
};

/**
 * Les maxima après le combine INITIAL : chaque 1RM mesuré remplace celui des
 * réglages — une estimation d'avant combine comme une ancienne valeur. Le
 * tableau du §9 se calcule sur le maximum MESURÉ au combine initial ; un
 * test non fait laisse la valeur en place.
 *
 * Le combine ne recopiait rien : il fallait retaper ses 1RM dans les
 * Réglages, et celui qui ne le savait pas gardait son estimation pendant
 * douze semaines.
 */
export function maximaApresCombine(
  actuel: Record<string, number>,
  mesures: Readonly<Record<string, number | null | undefined>>,
): Record<string, number> {
  let suite = { ...actuel };
  for (const [test, lift] of Object.entries(MAXIMUM_DU_TEST)) {
    const v = mesures[test];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) suite = poseMaximum(suite, lift, v);
  }
  return suite;
}
