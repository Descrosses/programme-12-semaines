/**
 * La carte du cycle ARRIVÉ AU BOUT (`regles-fin-de-cycle.md` §1 et §2) : un
 * cycle encore « en cours » dont la dernière séance est passée ou faite.
 *
 * - Conditions remplies (80 % des séances, combine final) : « Clore ce cycle
 *   et voir mon bilan ». Le premier toucher demande confirmation (un cycle
 *   terminé ne se rouvre pas) ; le second clôt.
 * - Conditions non remplies : la carte dit ce qui manque, en chiffres, puis
 *   propose d'ouvrir le programme (les séances restent faisables) ou
 *   d'« Arrêter ce cycle », qui se confirme aussi.
 *
 * La carte n'écrit rien elle-même : `onClore` et `onArreter` portent le geste
 * en base et la suite.
 */

import { useRef, useState } from 'react';
import { TEXTES_FIN_DE_CYCLE as T, TEXTES_PROGRESSION } from '../data/finDeCycle';
import {
  phraseSeancesManquantes,
  phraseTestsManquants,
  type ConditionsDeFin,
} from '../engine/finDeCycle';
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
  conditions,
  onClore,
  onArreter,
  onOuvrir,
  ladies = false,
}: {
  nom: string;
  semaines: number;
  /** Les deux conditions du §1.1, lues en base. */
  conditions: ConditionsDeFin;
  onClore: () => Promise<void> | void;
  onArreter: () => Promise<void> | void;
  /** Accueil seulement : ouvrir ce programme pour faire ce qui manque. */
  onOuvrir?: () => void;
  /**
   * LADIES (§8.4) : ses séances « non faites » se rouvrent depuis Semaine —
   * elle n'a pas de calendrier, donc pas de séance « en retard ».
   */
  ladies?: boolean;
}) {
  const [confirme, setConfirme] = useState(false);
  const [occupe, setOccupe] = useState(false);
  /* Un second appui pendant l'écriture ne clôt (ni n'arrête) deux fois. */
  const parti = useRef(false);

  async function faire(geste: () => Promise<void> | void) {
    if (parti.current) return;
    parti.current = true;
    setOccupe(true);
    try {
      await geste();
    } finally {
      parti.current = false;
      setOccupe(false);
    }
  }

  const pret = conditions.remplies;

  return (
    <section
      className={styles.carte}
      data-clore-cycle={pret ? 'pret' : 'manque'}
      aria-label={pret ? T.clore : T.pourTerminer}
    >
      <p className={styles.phrase}>{phraseArriveAuBout(nom, semaines)}</p>

      {!pret && (
        <>
          <p className={styles.manqueTitre}>{T.pourTerminer}</p>
          <ul className={styles.manque}>
            {!conditions.seancesOk && (
              <li data-manque="seances">{phraseSeancesManquantes(conditions)}</li>
            )}
            {conditions.testsManquants.length > 0 && (
              <li data-manque="combine">
                {phraseTestsManquants(conditions)} {T.ouSaisir}
              </li>
            )}
          </ul>
          <p className={styles.confirmation} data-seances-ouvertes>
            {ladies ? TEXTES_PROGRESSION.ladiesNonFaites : T.seancesOuvertes}
          </p>
        </>
      )}

      {!confirme ? (
        pret ? (
          <button
            type="button"
            className={styles.bouton}
            data-clore="demander"
            onClick={() => setConfirme(true)}
          >
            {T.clore}
          </button>
        ) : (
          <div className={styles.choix}>
            {onOuvrir && (
              <button
                type="button"
                className={styles.bouton}
                data-clore="ouvrir"
                onClick={onOuvrir}
              >
                {T.ouvrirProgramme}
              </button>
            )}
            <button
              type="button"
              className={styles.annuler}
              data-arreter="demander"
              onClick={() => setConfirme(true)}
            >
              {T.arreter}
            </button>
          </div>
        )
      ) : (
        <>
          <p className={styles.confirmation} role="alert">
            {pret ? T.confirmer : T.confirmerArret}
          </p>
          <div className={styles.choix}>
            {pret ? (
              <button
                type="button"
                className={styles.bouton}
                data-clore="confirmer"
                disabled={occupe}
                onClick={() => void faire(onClore)}
              >
                {T.ouiClore}
              </button>
            ) : (
              <button
                type="button"
                className={styles.bouton}
                data-arreter="confirmer"
                disabled={occupe}
                onClick={() => void faire(onArreter)}
              >
                {T.ouiArreter}
              </button>
            )}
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
