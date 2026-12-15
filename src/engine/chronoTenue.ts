/**
 * Le chrono de tenue (`regles-chrono-tenue.md`, VALIDÉ le 14 décembre).
 * Pur : aucun React, aucune horloge. Tout se calcule sur le temps écoulé
 * depuis le départ, pour que l'écran retombe juste après une mise en veille.
 */

export const CHRONO_TENUE = {
  /** §4.1 — mise en place avant la tenue. */
  miseEnPlaceSec: 3,
  /** §4.2 — changement de côté. */
  changementSec: 10,
} as const;

export type PhaseTenue =
  | { type: 'mise-en-place'; sec: number }
  | { type: 'cote'; rang: 1 | 2 | null; sec: number }
  | { type: 'changement'; sec: number };

/** Les phases, dans l'ordre : mise en place, côté(s), changement entre eux. */
export function phasesTenue(secondes: number, parCote: boolean): PhaseTenue[] {
  const s = Math.max(0, Math.round(secondes));
  const debut: PhaseTenue = { type: 'mise-en-place', sec: CHRONO_TENUE.miseEnPlaceSec };
  if (!parCote) return [debut, { type: 'cote', rang: null, sec: s }];
  return [
    debut,
    { type: 'cote', rang: 1, sec: s },
    { type: 'changement', sec: CHRONO_TENUE.changementSec },
    { type: 'cote', rang: 2, sec: s },
  ];
}

export interface EtatTenue {
  /** `null` une fois tout fini. */
  phase: PhaseTenue | null;
  /** Secondes restantes dans la phase, arrondies au-dessus (0 à la fin). */
  restant: number;
  /** 0 à 1, dans la phase en cours. */
  ratio: number;
  fini: boolean;
}

export function etatTenue(phases: readonly PhaseTenue[], ecouleMs: number): EtatTenue {
  let t = Math.max(0, ecouleMs) / 1000;
  for (const p of phases) {
    if (t < p.sec) {
      return {
        phase: p,
        restant: Math.ceil(p.sec - t),
        ratio: p.sec > 0 ? t / p.sec : 1,
        fini: false,
      };
    }
    t -= p.sec;
  }
  return { phase: null, restant: 0, ratio: 1, fini: true };
}

/**
 * §2.6 — « Arrêter » : le temps tenu, celui du côté le plus faible parmi les
 * côtés commencés. `null` = rien à écrire (arrêt pendant la mise en place).
 */
export function tempsTenu(phases: readonly PhaseTenue[], ecouleMs: number): number | null {
  let t = Math.max(0, ecouleMs) / 1000;
  const tenus: number[] = [];
  for (const p of phases) {
    const dans = Math.min(t, p.sec);
    if (p.type === 'cote') tenus.push(Math.floor(dans));
    t -= p.sec;
    if (t <= 0) break;
  }
  return tenus.length === 0 ? null : Math.min(...tenus);
}

/** Le libellé de la phase : « Mets-toi en place », « 1er côté »… */
export function libellePhase(p: PhaseTenue): string {
  if (p.type === 'mise-en-place') return 'Mets-toi en place';
  if (p.type === 'changement') return 'Change de côté';
  if (p.rang === 1) return '1er côté';
  if (p.rang === 2) return '2e côté';
  return 'Tiens';
}
