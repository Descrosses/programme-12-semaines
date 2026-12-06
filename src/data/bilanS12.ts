/**
 * Le bilan de fin de cycle POWER (`regles-bilan-s12.md`, VALIDÉ le 6
 * décembre, lot 1 = §1 à §3). Transcription seulement : aucune logique.
 * `bilanS12.test.ts` relit le .md tableau par tableau, et le §13 du
 * programme pour les fourchettes.
 */

/** §1 — Les fourchettes du §13, test par test. */
export interface CibleS12 {
  id: string;
  /** Le nom du test dans le tableau du §1. */
  libelle: string;
  min: number;
  max: number;
  /** `pct` : % de la mesure S0 (lest, reps compris) ; `cm` : centimètres. */
  unite: 'pct' | 'cm';
}

export const CIBLES_S12: readonly CibleS12[] = [
  { id: 'test-squat-1rm', libelle: 'Back Squat 1RM', min: 7, max: 11, unite: 'pct' },
  { id: 'test-bench-1rm', libelle: 'Bench 1RM', min: 3, max: 6, unite: 'pct' },
  { id: 'test-deadlift-1rm', libelle: 'Deadlift 1RM', min: 4, max: 7, unite: 'pct' },
  {
    id: 'test-weighted-pullup-1rm',
    libelle: 'Tractions lestées 1RM',
    min: 3,
    max: 5,
    unite: 'pct',
  },
  { id: 'test-push-press-1rm', libelle: 'Push Press 1RM', min: 5, max: 8, unite: 'pct' },
  { id: 'test-strict-pullup-max', libelle: 'Tractions strictes', min: 11, max: 28, unite: 'pct' },
  { id: 'test-broad-jump', libelle: 'Broad Jump', min: 5, max: 8, unite: 'pct' },
  { id: 'test-vertical-jump', libelle: 'Vertical Jump', min: 4, max: 6, unite: 'cm' },
  { id: 'test-ab-wheel-max', libelle: 'Ab Wheel', min: 20, max: 30, unite: 'pct' },
];

/** §1, point 2 — Les tests sans cible au §13 : l'écart, sans verdict. */
export const SANS_CIBLE_S12 = ['test-leg-raise-max', 'test-sprint-20m'] as const;

/** §1, point 3 — Le sprint 10 m : un indicateur, jamais un verdict. */
export const SPRINT_INDICATEUR = 'test-sprint-10m';

/** §3 — Une qualité par test, dans l'ordre du tableau. */
export const QUALITES_S12: readonly { nom: string; tests: readonly string[] }[] = [
  { nom: 'Force du bas du corps', tests: ['test-squat-1rm', 'test-deadlift-1rm'] },
  { nom: 'Pousser (haut du corps)', tests: ['test-bench-1rm', 'test-push-press-1rm'] },
  {
    nom: 'Tirer (haut du corps)',
    tests: ['test-weighted-pullup-1rm', 'test-strict-pullup-max'],
  },
  { nom: 'Explosivité', tests: ['test-broad-jump', 'test-vertical-jump'] },
  { nom: 'Tronc', tests: ['test-ab-wheel-max', 'test-leg-raise-max'] },
];

/** §2 — Les 1RM et les sauts lus par les deux constats. */
export const UN_RM_S12 = [
  'test-squat-1rm',
  'test-bench-1rm',
  'test-deadlift-1rm',
  'test-weighted-pullup-1rm',
  'test-push-press-1rm',
] as const;
export const SAUTS_S12 = ['test-broad-jump', 'test-vertical-jump'] as const;

/** Les textes de l'écran, mot pour mot du .md quand il les écrit. */
export const TEXTES_BILAN_S12 = {
  titre: 'Mon bilan de fin de cycle',
  intro:
    'Chaque test lu contre la progression visée par le programme en 12 semaines. Un repère, jamais une note.',
  verdicts: {
    sous: 'Sous la cible',
    dans: 'Dans la cible',
    'au-dessus': 'Au-dessus de la cible',
  },
  nonMesure: 'non mesuré',
  sansCible: 'pas de cible',
  indicateur: 'indicateur, pas de cible',
  /** §2 — « Le vrai critère ». */
  constatForce: 'Tes charges ont monté, tes sauts non : ce cycle a surtout produit de la force.',
  /** §2 — Le transfert. */
  constatTransfert:
    'Ton squat, ton deadlift et tes sauts progressent, ton sprint 10 m non : le transfert vers la vitesse ne se fait pas. C’est une information, pas une note.',
  retard: 'À travailler',
  aucunRetard: 'Aucune qualité en retard : chaque test mesuré est dans la cible ou au-dessus.',
  sansVerdict:
    'Aucun test n’a ses deux mesures (combine initial et semaine 12) : rien à lire contre les cibles.',
  indicateurs: 'Indicateurs',
  /** §1 — La limite, une fois, en une phrase. */
  limite:
    'Un 1RM mesuré un seul jour varie avec le sommeil, l’échauffement et la motivation : un écart de 1 ou 2 % au bord d’une fourchette ne veut pas dire grand-chose.',
  /** §6 — Le renvoi depuis Aujourd'hui, en fin de cycle. */
  carteAujourdhui: 'Mon bilan de fin de cycle',
  carteAujourdhuiSous: 'Chaque test du combine final lu contre sa cible.',
} as const;
