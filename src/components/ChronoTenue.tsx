/**
 * Le chrono de tenue (`regles-chrono-tenue.md`, VALIDÉ le 14 décembre).
 *
 * Sous la série en cours d'une tenue : « Lancer la tenue · 30 s », la durée
 * du curseur TENUE. 3 s de mise en place, puis le décompte ; par côté, 10 s
 * pour changer. Fin = son et vibration du repos. La série ne se valide
 * jamais seule. « Arrêter » écrit dans le curseur le temps vraiment tenu.
 * Rien n'est enregistré : c'est un état d'écran.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { etatTenue, libellePhase, phasesTenue, tempsTenu } from '../engine/chronoTenue';
import type { RestTimer } from '../state/useRestTimer';
import { beep, vibrate } from '../timer/restTimer';
import { acquireWakeLock, releaseWakeLock } from '../timer/wakeLock';
import styles from '../screens/Session.module.css';

const mmss = (s: number) => `${String(Math.floor(s / 60))}:${String(s % 60).padStart(2, '0')}`;

export function ChronoTenue({
  secondes,
  parCote,
  timer,
  onTenu,
}: {
  /** La durée choisie sur le curseur TENUE (par côté si `parCote`). */
  secondes: number | null;
  parCote: boolean;
  timer: RestTimer;
  /** « Arrêter » : le temps tenu, à poser dans le curseur. */
  onTenu: (sec: number) => void;
}) {
  const [debut, setDebut] = useState<number | null>(null);
  const [termine, setTermine] = useState(false);
  const [, tic] = useState(0);
  const alerte = useRef(false);
  const duree = secondes ?? 0;
  const phases = useMemo(() => phasesTenue(duree, parCote), [duree, parCote]);

  useEffect(() => {
    if (debut === null) return;
    const id = window.setInterval(() => tic((n) => n + 1), 250);
    return () => window.clearInterval(id);
  }, [debut]);

  /** Le verrou d'écran est rendu, sauf si un repos court encore. */
  const rendreEcran = () => {
    if (timer.state === null || timer.finished) void releaseWakeLock();
  };

  const etat = debut === null ? null : etatTenue(phases, Date.now() - debut);

  useEffect(() => {
    if (etat?.fini !== true || alerte.current) return;
    alerte.current = true;
    if (timer.alertes?.vibration ?? true) vibrate();
    if (timer.alertes?.sound ?? true) beep();
    setDebut(null);
    setTermine(true);
    rendreEcran();
  });

  if (duree <= 0) return null;

  // Fini : on montre le bouton tout de suite. L'effet ci-dessus remet
  // l'état à zéro au rendu suivant ; sans ce cas, la phase `null` d'une tenue
  // finie faisait tomber toute la séance (vu au navigateur).
  if (debut === null || etat === null || etat.fini || etat.phase === null) {
    return (
      <div className={styles.chronoTenue} data-chrono-tenue="pret">
        {(termine || etat?.fini === true) && (
          <p className={styles.chronoTenueFin}>Tenue terminée : valide la série.</p>
        )}
        <button
          type="button"
          className={styles.chronoTenueLancer}
          onClick={() => {
            timer.prime();
            alerte.current = false;
            setTermine(false);
            setDebut(Date.now());
            void acquireWakeLock();
          }}
        >
          {termine || etat?.fini === true ? 'Relancer la tenue' : 'Lancer la tenue'} · {duree} s
          {parCote ? ' / côté' : ''}
        </button>
      </div>
    );
  }

  const phase = etat.phase;
  return (
    <div
      className={styles.chronoTenue}
      data-chrono-tenue={phase.type}
      role="timer"
      aria-live="polite"
    >
      <p className={styles.chronoTenuePhase}>{libellePhase(phase)}</p>
      <p className={`${styles.chronoTenueTemps} tnum`}>{mmss(etat.restant)}</p>
      <div className={styles.chronoTenuePiste} aria-hidden="true">
        <span style={{ width: `${String(Math.round(etat.ratio * 100))}%` }} />
      </div>
      <button
        type="button"
        className={styles.chronoTenueArreter}
        onClick={() => {
          const tenu = tempsTenu(phases, Date.now() - debut);
          setDebut(null);
          rendreEcran();
          if (tenu !== null) onTenu(tenu);
        }}
      >
        Arrêter
      </button>
    </div>
  );
}
