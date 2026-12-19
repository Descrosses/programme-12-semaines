/**
 * La carte « Clore ce cycle » (`regles-fin-de-cycle.md` §1, cas 2, et §2) :
 * un cycle encore « en cours » dont le calendrier est arrivé au bout.
 *
 * Le premier toucher demande confirmation (un cycle terminé ne se rouvre
 * pas) ; le second clôt. La carte n'écrit rien elle-même : `onClore` porte
 * le geste en base et la suite (ouvrir l'écran « Cycle terminé »).
 */

import { useRef, useState } from 'react';
import { TEXTES_FIN_DE_CYCLE as T } from '../data/finDeCycle';
import styles from './CloreCycle.module.css';

/** « POWER CYCLE 1 est arrivé au bout de ses 12 semaines. » */
export function phraseArriveAuBout(nom: string, semaines: number): string {
  return semaines === 1
    ? `${nom} ${T.arriveAuBoutUne}`
    : `${nom} ${T.arriveAuBout} ${semaines} semaines.`;
}

export function CloreCycle({
  nom,
  semaines,
  onClore,
}: {
  nom: string;
  semaines: number;
  onClore: () => Promise<void> | void;
}) {
  const [confirme, setConfirme] = useState(false);
  const [occupe, setOccupe] = useState(false);
  /* Un second appui pendant l'écriture ne clôt pas deux fois. */
  const parti = useRef(false);

  async function clore() {
    if (parti.current) return;
    parti.current = true;
    setOccupe(true);
    try {
      await onClore();
    } finally {
      parti.current = false;
      setOccupe(false);
    }
  }

  return (
    <section className={styles.carte} data-clore-cycle aria-label={T.clore}>
      <p className={styles.phrase}>{phraseArriveAuBout(nom, semaines)}</p>
      {!confirme ? (
        <button
          type="button"
          className={styles.bouton}
          data-clore="demander"
          onClick={() => setConfirme(true)}
        >
          {T.clore}
        </button>
      ) : (
        <>
          <p className={styles.confirmation} role="alert">
            {T.confirmer}
          </p>
          <div className={styles.choix}>
            <button
              type="button"
              className={styles.bouton}
              data-clore="confirmer"
              disabled={occupe}
              onClick={() => void clore()}
            >
              {T.ouiClore}
            </button>
            <button
              type="button"
              className={styles.annuler}
              disabled={occupe}
              onClick={() => setConfirme(false)}
            >
              {T.pasMaintenant}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
