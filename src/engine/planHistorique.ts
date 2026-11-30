/**
 * Le plan alimentaire historique — celui de l'auteur, du temps où POWER était
 * son programme — n'est plus montré à PERSONNE (Guillaume, 30 novembre :
 * « adapte à l'utilisateur »). Chacun passe par le questionnaire « Votre plan
 * alimentaire » : sa cible, puis sa semaine de repas.
 *
 * Le drapeau `legacyNutritionPlan` reste en base (on n'efface pas une donnée
 * saisie, et une vieille sauvegarde le porte encore) mais plus aucun écran ne
 * le lit : tous passent par cette fonction.
 */
export function planHistoriqueAffiche(_row: { legacyNutritionPlan: boolean }): false {
  return false;
}
