import { Icon } from './Icon';
import {
  ACCENTS_MASS4,
  QUESTIONS_MASS4,
  phraseDeLAccent,
  type AccentMass4,
  type PlacesMass4,
} from '../programmes/mass4/cinqSeances';
import { MaSemaineMass4 } from './MaSemaineMass4';
import styles from './ChoixSeancesMass4.module.css';

/**
 * MASS CONGESTION — 4 ou 5 séances (`regles-mass-cinq-seances.md` §5).
 *
 * Deux questions : le nombre, puis, à 5, le groupe à doubler. Le groupe
 * CHOISI dit ses deux jours et ce que la 2e séance n'a plus ; le choix fait, la
 * grille « Ma semaine » (§7) montre la semaine proposée et laisse placer ses
 * séances. Changer de nombre ou de groupe repose la semaine proposée.
 *
 * Le composant n'écrit RIEN : il rend le choix à l'écran qui l'héberge (le
 * démarrage l'enregistre à « C'est parti », les Réglages à « Enregistrer »).
 */
export type ChoixSeances =
  /** `places` : les jours placés par la personne (§7) ; absent = la semaine proposée. */
  | { seances: 4; places?: PlacesMass4 }
  /** `accent: null` : 5 séances demandées, groupe pas encore choisi. */
  | { seances: 5; accent: AccentMass4 | null; places?: PlacesMass4 };

/** Le choix est-il complet ? À 5 séances, il faut le groupe. */
export const choixComplet = (c: ChoixSeances): boolean => c.seances === 4 || c.accent !== null;

/** L'accent à enregistrer : `null` = 4 séances. */
export const accentDuChoix = (c: ChoixSeances): AccentMass4 | null =>
  c.seances === 5 ? c.accent : null;

export const choixDepuisAccent = (
  accent: AccentMass4 | null,
  places?: PlacesMass4,
): ChoixSeances => ({
  ...(accent === null ? { seances: 4 } : { seances: 5, accent }),
  ...(places === undefined ? {} : { places }),
});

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
                {n === 4 ? 'Le programme tel qu’il est écrit.' : 'Un groupe travaillé deux fois.'}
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
          {/*
           * Deux rangées de deux (19 décembre) : empilés avec leur phrase, les
           * quatre groupes prenaient 380 px. Le groupe CHOISI dit ses deux
           * jours et ce que la 2e séance n'a plus, une fois, dessous.
           */}
          <div
            className={`${styles.choix} ${styles.deux}`}
            role="group"
            aria-labelledby="mass4-q-accent"
          >
            {ACCENTS_MASS4.map((a) => {
              const on = choix.accent === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  className={`${styles.option} ${on ? styles.optionOn : ''}`}
                  aria-pressed={on}
                  aria-describedby={on ? 'mass4-phrase-accent' : undefined}
                  disabled={desactive}
                  data-accent={a.id}
                  onClick={() => onChange({ seances: 5, accent: a.id })}
                >
                  <span className={styles.titre}>
                    <span className={styles.coche}>{on && <Icon name="check" size="18px" />}</span>
                    {a.libelle}
                  </span>
                </button>
              );
            })}
          </div>
          {choix.accent !== null && (
            <p className={styles.phrase} id="mass4-phrase-accent" data-phrase-accent>
              {phraseDeLAccent(choix.accent, choix.places)}
            </p>
          )}
        </>
      )}

      {choixComplet(choix) && (
        <MaSemaineMass4
          key={accent ?? 'quatre'}
          accent={accent}
          places={choix.places}
          desactive={desactive}
          onChange={(places) => {
            const { places: _avant, ...reste } = choix;
            onChange(places === undefined ? reste : { ...reste, places });
          }}
        />
      )}
    </div>
  );
}
