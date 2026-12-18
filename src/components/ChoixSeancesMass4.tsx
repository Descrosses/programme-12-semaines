import { Icon } from './Icon';
import {
  ACCENTS_MASS4,
  QUESTIONS_MASS4,
  jourRepete,
  nomDuJour,
  semaineEnMots,
  titreDeLAccent,
  type AccentMass4,
} from '../programmes/mass4/cinqSeances';
import styles from './ChoixSeancesMass4.module.css';

/**
 * MASS CONGESTION — 4 ou 5 séances (`regles-mass-cinq-seances.md` §3).
 *
 * Deux questions : le nombre, puis, à 5, le groupe à répéter. Chaque groupe
 * DIT le jour où sa séance revient : la personne choisit en connaissant sa
 * semaine, l'appli ne place rien dans son dos.
 *
 * Le composant n'écrit RIEN : il rend le choix à l'écran qui l'héberge (le
 * démarrage l'enregistre à « C'est parti », les Réglages à « Enregistrer »).
 */
export type ChoixSeances =
  | { seances: 4 }
  /** `accent: null` : 5 séances demandées, groupe pas encore choisi. */
  | { seances: 5; accent: AccentMass4 | null };

/** Le choix est-il complet ? À 5 séances, il faut le groupe. */
export const choixComplet = (c: ChoixSeances): boolean => c.seances === 4 || c.accent !== null;

/** L'accent à enregistrer : `null` = 4 séances. */
export const accentDuChoix = (c: ChoixSeances): AccentMass4 | null =>
  c.seances === 5 ? c.accent : null;

export const choixDepuisAccent = (accent: AccentMass4 | null): ChoixSeances =>
  accent === null ? { seances: 4 } : { seances: 5, accent };

export function ChoixSeancesMass4({
  choix,
  onChange,
  desactive = false,
}: {
  choix: ChoixSeances;
  onChange: (c: ChoixSeances) => void;
  /** Plus aucune semaine à changer : le choix se lit, il ne se touche plus. */
  desactive?: boolean;
}) {
  const accent = accentDuChoix(choix);
  return (
    <div data-choix-seances-mass4>
      <p className={styles.question} id="mass4-q-seances">
        {QUESTIONS_MASS4.seances}
      </p>
      <div
        className={`${styles.choix} ${styles.deux}`}
        role="group"
        aria-labelledby="mass4-q-seances"
      >
        {([4, 5] as const).map((n) => {
          const on = choix.seances === n;
          return (
            <button
              key={n}
              type="button"
              className={`${styles.option} ${on ? styles.optionOn : ''}`}
              aria-pressed={on}
              disabled={desactive}
              data-seances={n}
              onClick={() => {
                if (on) return;
                onChange(n === 4 ? { seances: 4 } : { seances: 5, accent: null });
              }}
            >
              <span className={styles.titre}>
                <span className={styles.coche}>{on && <Icon name="check" size="18px" />}</span>
                {n} séances
              </span>
              <span className={styles.note}>
                {n === 4 ? 'Le programme tel qu’il est écrit.' : 'Une séance refaite, au choix.'}
              </span>
            </button>
          );
        })}
      </div>

      {choix.seances === 5 && (
        <>
          <p className={styles.question} id="mass4-q-accent">
            {QUESTIONS_MASS4.accent}
          </p>
          <div className={styles.choix} role="group" aria-labelledby="mass4-q-accent">
            {ACCENTS_MASS4.map((a) => {
              const on = choix.accent === a.id;
              const jour = jourRepete(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  className={`${styles.option} ${on ? styles.optionOn : ''}`}
                  aria-pressed={on}
                  disabled={desactive || jour === null}
                  data-accent={a.id}
                  onClick={() => onChange({ seances: 5, accent: a.id })}
                >
                  <span className={styles.titre}>
                    <span className={styles.coche}>{on && <Icon name="check" size="18px" />}</span>
                    {a.libelle}
                  </span>
                  <span className={styles.note}>
                    {jour === null
                      ? 'Aucun jour libre ne convient.'
                      : `La séance « ${titreDeLAccent(a.id)} » revient le ${nomDuJour(jour)}.`}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {choixComplet(choix) && (
        <p className={styles.resume} data-semaine-mass4>
          Ta semaine : {semaineEnMots(accent)}.
        </p>
      )}
    </div>
  );
}
