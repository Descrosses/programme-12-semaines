/**
 * La carte « Bien démarrer » de l'Accueil (`regles-premier-lancement.md` §7,
 * maquette du 4 décembre) : trois étapes, cochées par ce que le téléphone
 * sait réellement. Elle ne décide rien : l'écran lui donne les faits.
 */
import { TITRE_BIEN_DEMARRER, type IdEtape } from '../data/bienDemarrer';
import { carteBienDemarrer, type FaitsBienDemarrer } from '../engine/bienDemarrer';
import styles from './BienDemarrer.module.css';

export function BienDemarrer({
  faits,
  onEtape,
  message,
}: {
  faits: FaitsBienDemarrer;
  /** Toucher une étape À FAIRE. Une étape cochée ne se touche plus. */
  onEtape: (id: IdEtape) => void;
  /** Une ligne d'état sous la carte (export lancé, export raté). */
  message?: string | undefined;
}) {
  const carte = carteBienDemarrer(faits);
  return (
    <section className={styles.carte} aria-label={TITRE_BIEN_DEMARRER} data-bien-demarrer>
      <h2 className={styles.titre}>
        {TITRE_BIEN_DEMARRER}
        <small>
          {carte.faites} sur {carte.total}
        </small>
      </h2>
      <div className={styles.barre} aria-hidden="true">
        <i style={{ width: `${(carte.faites / carte.total) * 100}%` }} />
      </div>
      <ul className={styles.etapes}>
        {carte.etapes.map((e) =>
          e.faite ? (
            <li key={e.id} className={styles.etape} data-etape={e.id} data-faite>
              <span className={styles.coche} aria-hidden="true">
                ✓
              </span>
              <span className={styles.texte}>
                <b>{e.titre}</b>
                <span className={styles.horsEcran}> — fait</span>
              </span>
            </li>
          ) : (
            <li key={e.id} data-etape={e.id}>
              <button type="button" className={styles.etape} onClick={() => onEtape(e.id)}>
                <span className={styles.coche} aria-hidden="true" />
                <span className={styles.texte}>
                  <b>{e.titre}</b>
                  <small>{e.precision}</small>
                </span>
                <span className={styles.fleche} aria-hidden="true">
                  ›
                </span>
              </button>
            </li>
          ),
        )}
      </ul>
      {message !== undefined && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}
    </section>
  );
}
