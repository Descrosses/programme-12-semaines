/**
 * Réglages → Sauvegarde : le navigateur protège-t-il les données ?
 *
 * Une ligne, sous les boutons d'export. « Protégé » ne veut PAS dire
 * « sauvegardé » : un téléphone perdu emporte tout, d'où la seconde phrase.
 * Sans réponse du navigateur (interface absente), rien ne s'affiche : on
 * n'annonce pas un état qu'on ne connaît pas.
 */
import { useEffect, useState } from 'react';
import { demanderProtection, etatStockage, type EtatStockage } from '../state/stockagePersistant';
import styles from '../screens/Screens.module.css';

export function EtatDuStockage() {
  const [etat, setEtat] = useState<EtatStockage | null>(null);
  const [demande, setDemande] = useState(false);

  useEffect(() => {
    let vivant = true;
    void etatStockage().then((e) => {
      if (vivant) setEtat(e);
    });
    return () => {
      vivant = false;
    };
  }, []);

  if (etat === null || etat === 'inconnu') return null;

  return (
    <div data-etat-stockage={etat} style={{ marginTop: 14 }}>
      {etat === 'protege' ? (
        <p className={styles.cardSub} role="status">
          ✓ Stockage protégé : le navigateur ne videra pas tes données pour faire de la place. Si le
          téléphone est perdu ou cassé, seul ton fichier exporté te les rend.
        </p>
      ) : (
        <>
          <p className={styles.cardSub} role="status">
            Stockage non protégé : si le téléphone manque de place, le navigateur peut effacer tes
            données. Exporte régulièrement.
          </p>
          <button
            type="button"
            className={styles.secondary}
            style={{ width: '100%', margin: '10px 0 0' }}
            onClick={() => {
              setDemande(true);
              void demanderProtection().then(setEtat);
            }}
          >
            Demander la protection
          </button>
          {demande && (
            <p className={styles.cardSub} role="status">
              Le navigateur n’a pas accordé la protection. Installer l’appli sur l’écran d’accueil
              et l’utiliser régulièrement l’y aide.
            </p>
          )}
        </>
      )}
    </div>
  );
}
