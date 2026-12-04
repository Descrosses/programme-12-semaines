/**
 * Protection du stockage par le navigateur (audit du 4 décembre, P0).
 *
 * Tout l'historique vit dans IndexedDB. Par défaut, un navigateur peut VIDER
 * ce stockage quand le téléphone manque de place : c'est le mode « au mieux ».
 * `navigator.storage.persist()` lui demande de ne plus le faire sans l'accord
 * de la personne. La demande ne coûte rien et ne change aucune donnée.
 *
 * Règles :
 * - ne JAMAIS lever d'erreur (un navigateur sans cette interface continue
 *   comme avant) : l'état est alors « inconnu », jamais deviné ;
 * - ne demander que s'il y a quelque chose à protéger (un cycle existe) :
 *   Firefox pose la question à la personne, autant qu'elle ait un sens ;
 * - la protection ne remplace PAS l'export : un téléphone perdu ou cassé
 *   emporte les données, protégées ou non. L'écran le dit.
 */

export type EtatStockage = 'protege' | 'non-protege' | 'inconnu';

function gestionnaire(): StorageManager | null {
  if (typeof navigator === 'undefined') return null;
  const s = navigator.storage as StorageManager | undefined;
  return s !== undefined && typeof s.persisted === 'function' ? s : null;
}

/** L'état actuel, sans rien demander. */
export async function etatStockage(): Promise<EtatStockage> {
  const s = gestionnaire();
  if (s === null) return 'inconnu';
  try {
    return (await s.persisted()) ? 'protege' : 'non-protege';
  } catch {
    return 'inconnu';
  }
}

/** Demande la protection si elle n'est pas déjà acquise, et rend l'état obtenu. */
export async function demanderProtection(): Promise<EtatStockage> {
  const s = gestionnaire();
  if (s === null) return 'inconnu';
  try {
    if (await s.persisted()) return 'protege';
    if (typeof s.persist !== 'function') return 'non-protege';
    return (await s.persist()) ? 'protege' : 'non-protege';
  } catch {
    return 'inconnu';
  }
}

/**
 * Au lancement : demande la protection seulement s'il existe des données
 * (`aDesDonnees`), et ne laisse jamais une erreur remonter jusqu'au démarrage.
 */
export async function protegerSiDonnees(
  aDesDonnees: () => Promise<boolean>,
): Promise<EtatStockage> {
  try {
    if (!(await aDesDonnees())) return await etatStockage();
    return await demanderProtection();
  } catch {
    return 'inconnu';
  }
}
