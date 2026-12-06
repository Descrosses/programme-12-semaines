/**
 * Les deux compteurs que la base ne sait pas (`regles-mesures-usage.md` §4) :
 * l'écart entre l'ouverture de l'appli et « Démarrer », et le nombre
 * d'ouvertures des écrans Progrès.
 *
 * `localStorage`, JAMAIS en base : ce ne sont pas des données
 * d'entraînement. Ils ne partent ni dans l'export ni dans la sauvegarde en
 * ligne, et restaurer une sauvegarde ne les fausse pas. On ne garde que des
 * ÉCARTS en minutes, jamais une heure.
 */
import { MESURES_USAGE } from '../engine/mesuresUsage';

const CLE = 'majk.mesuresUsage';

export interface CompteursUsage {
  /** Écarts ouverture → « Démarrer », en minutes (bornés, les plus récents). */
  delais: number[];
  progres: number;
}

const VIDE: CompteursUsage = { delais: [], progres: 0 };

/** L'heure où l'appli est devenue visible : le temps de la visite seulement. */
let ouverture: number | null = null;
/** Dernière ouverture d'un écran Progrès comptée (un double montage ne compte qu'une fois). */
let dernierProgres = 0;

export function lireCompteurs(): CompteursUsage {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut === null) return { ...VIDE, delais: [] };
    const v = JSON.parse(brut) as Partial<CompteursUsage>;
    return {
      delais: Array.isArray(v.delais)
        ? v.delais.filter((d): d is number => typeof d === 'number' && Number.isFinite(d) && d >= 0)
        : [],
      progres: typeof v.progres === 'number' && v.progres >= 0 ? Math.floor(v.progres) : 0,
    };
  } catch {
    return { ...VIDE, delais: [] };
  }
}

function ecrire(c: CompteursUsage): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(c));
  } catch {
    // Stockage refusé (navigation privée) : une mesure de moins, rien de grave.
  }
}

/** L'appli vient de s'ouvrir, ou de revenir au premier plan. */
export function noterOuverture(maintenant: number = Date.now()): void {
  ouverture = maintenant;
}

/**
 * Une séance vient de démarrer (« Démarrer », ou première série validée).
 * L'écart depuis l'ouverture, borné à 60 min et arrondi au dixième.
 */
export function noterDemarrage(maintenant: number = Date.now()): void {
  if (ouverture === null || maintenant < ouverture) return;
  const min = Math.min(MESURES_USAGE.delaiMaxMin, (maintenant - ouverture) / 60_000);
  const c = lireCompteurs();
  c.delais = [...c.delais, Math.round(min * 10) / 10].slice(-MESURES_USAGE.delaisGardes);
  ecrire(c);
}

/** Un écran Progrès vient de s'ouvrir. */
export function noterProgresOuvert(maintenant: number = Date.now()): void {
  // Le mode strict de React monte deux fois un écran en développement.
  if (maintenant - dernierProgres < 1000) return;
  dernierProgres = maintenant;
  const c = lireCompteurs();
  c.progres += 1;
  ecrire(c);
}

/** Pour les tests : oublie l'ouverture de la visite. */
export function oublierOuverture(): void {
  ouverture = null;
  dernierProgres = 0;
}

/** Note l'ouverture au lancement, puis à chaque retour au premier plan. */
export function suivreOuvertures(): void {
  noterOuverture();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') noterOuverture();
  });
}
