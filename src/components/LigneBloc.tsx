import type { EtatBloc, LigneRepliee } from '../engine/seanceAllegee';
import { Icon } from './Icon';
import styles from '../screens/Session.module.css';

/**
 * Un exercice REPLIÉ, sur une ligne (`regles-seance-allegee.md` §2).
 *
 * Toute la ligne est le bouton : la toucher rouvre la carte — pour corriger
 * une série faite, ou pour faire un exercice à venir avant son tour. Elle dit
 * toujours où en est l'exercice (« fait », « 1 / 3 séries », « à venir ») :
 * replier ne doit jamais faire oublier un exercice en bas de séance.
 */
export function LigneBloc({
  numero,
  ligne,
  etat,
  record = null,
  onOuvrir,
}: {
  /** « 03 » : la place de l'exercice dans la séance. */
  numero: string;
  ligne: LigneRepliee;
  etat: EtatBloc;
  /** Le record de la séance sur cet exercice, s'il y en a un : il reste dit. */
  record?: string | null;
  onOuvrir: () => void;
}) {
  const fait = etat === 'fait';
  return (
    <button
      type="button"
      className={`${styles.ligneBloc} ${fait ? styles.ligneBlocFaite : ''}`}
      onClick={onOuvrir}
      data-ligne-bloc={etat}
      aria-expanded={false}
      aria-label={`${ligne.titre} — ${ligne.prescription} — ${ligne.etat} — ouvrir`}
    >
      <span className={styles.ligneBlocRepere} aria-hidden="true">
        {fait ? <Icon name="check" size="16px" /> : numero}
      </span>
      <span className={styles.ligneBlocTexte}>
        <span className={styles.ligneBlocTitre}>{ligne.titre}</span>
        <span className={`${styles.ligneBlocPrescription} tnum`}>{ligne.prescription}</span>
        {record !== null && (
          <span className={styles.ligneBlocRecord} data-record>
            <b>Record</b> {record}
          </span>
        )}
      </span>
      <span className={`${styles.ligneBlocEtat} tnum`}>{ligne.etat}</span>
      <Icon name="chevron-down" size="16px" />
    </button>
  );
}
