/**
 * Le bilan de fin de séance (`regles-progres.md` §3, VALIDÉ le 4 décembre).
 *
 * Affiché entre « Séance terminée » et la vue Semaine : durée, séries,
 * tonnage, records, et l'écart avec la dernière fois. « Continuer » mène à la
 * Semaine, comme avant.
 *
 * - Le recul est dit sans jugement : « −5 kg » en gris, jamais en rouge.
 * - Pas de note, pas d'étoile, pas de confettis.
 * - Une ligne sans donnée ne s'affiche pas (durée inconnue, aucun record…).
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { libelleRecord, type BilanSeance } from '../engine/progres';
import { estTest1RM } from '../state/recordsSeance';
import styles from './BilanDeSeance.module.css';

export function BilanDeSeance({
  titre,
  bilan,
  nomDe,
  allegee,
  onContinuer,
}: {
  /** Le nom de la séance. */
  titre: string;
  bilan: BilanSeance;
  /** Le nom affiché d'un exercice. */
  nomDe: (exerciseId: string) => string;
  /** POWER : la séance a été allégée par le feu tricolore (orange ou rouge). */
  allegee?: boolean;
  onContinuer: () => void;
}) {
  const bouton = useRef<HTMLButtonElement>(null);
  useEffect(() => bouton.current?.focus(), []);
  const recule = bilan.comparaisons.some((c) => c.sens === 'moins');

  return createPortal(
    <div className={styles.fond} role="dialog" aria-modal="true" aria-label="Bilan de la séance">
      <p className={styles.surTitre}>Séance terminée</p>
      <h1 className={styles.titre}>{titre}</h1>

      <dl className={styles.chiffres}>
        {bilan.dureeMin !== null && (
          <div>
            <dt>Durée</dt>
            <dd>
              {bilan.dureeMin} <small>min</small>
            </dd>
          </div>
        )}
        <div>
          <dt>Séries</dt>
          <dd>
            {bilan.seriesValidees}
            {bilan.seriesPrevues !== null && <small> / {bilan.seriesPrevues}</small>}
          </dd>
        </div>
        {bilan.tonnageKg > 0 && (
          <div>
            <dt>Tonnage</dt>
            <dd>
              {bilan.tonnageKg.toLocaleString('fr-FR')} <small>kg</small>
            </dd>
          </div>
        )}
      </dl>
      {bilan.tonnageKg > 0 && (
        <p className={styles.note}>
          Tonnage : kilos × répétitions des séries chargées. Le poids du corps n’y entre pas.
        </p>
      )}

      {bilan.records.length > 0 && (
        <section className={styles.bloc} data-records>
          <h2>{bilan.records.length > 1 ? `${bilan.records.length} records` : 'Un record'}</h2>
          <ul>
            {bilan.records.map((r) => (
              <li key={`${r.exerciseId}-${r.serie.doneAt}`}>
                <b>{nomDe(r.exerciseId)}</b>
                <span>{libelleRecord(r, { test1RM: estTest1RM(r.exerciseId) })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {bilan.comparaisons.length > 0 && (
        <section className={styles.bloc} data-comparaisons>
          <h2>Par rapport à la dernière fois</h2>
          <ul>
            {bilan.comparaisons.map((c) => (
              <li key={c.exerciseId} className={styles.ligne}>
                <span>
                  {nomDe(c.exerciseId)}
                  {c.autreCycle && <small data-autre-cycle> · au cycle précédent</small>}
                </span>
                <b data-sens={c.sens}>{c.ecart}</b>
              </li>
            ))}
          </ul>
          {recule && allegee === true && (
            <p className={styles.note}>Séance allégée par le feu tricolore.</p>
          )}
        </section>
      )}

      <button ref={bouton} type="button" className={styles.continuer} onClick={onContinuer}>
        Continuer
      </button>
    </div>,
    document.body,
  );
}
