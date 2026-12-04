/**
 * La carte « Bien démarrer » de l'Accueil — transcription du §7 de
 * `regles-premier-lancement.md` (VALIDÉ le 4 décembre). Aucune logique ici ;
 * `engine/bienDemarrer.test.ts` relit le .md.
 */

export type IdEtape = 'seance' | 'cible' | 'sauvegarde';

export interface EtapeBienDemarrer {
  id: IdEtape;
  titre: string;
  /** La précision sous le titre, tant que l'étape n'est pas faite. */
  precision: string;
}

export const TITRE_BIEN_DEMARRER = 'Bien démarrer';

export const ETAPES_BIEN_DEMARRER: readonly EtapeBienDemarrer[] = [
  {
    id: 'seance',
    titre: 'Faire ma première séance',
    precision: "Elle t'attend dans ton programme",
  },
  {
    id: 'cible',
    titre: 'Poser ma cible nutrition',
    precision: '5 minutes · calories et repas calculés',
  },
  {
    id: 'sauvegarde',
    titre: 'Faire ma première sauvegarde',
    precision: 'Un fichier à garder hors du téléphone',
  },
];
