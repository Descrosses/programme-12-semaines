/**
 * « Mon bilan de fin de cycle » (`regles-bilan-s12.md`, VALIDÉ le 6
 * décembre, lot 1) : écran Combine, sous « Mon avant · après », POWER
 * seulement, dès qu'une mesure de la semaine 12 existe.
 *
 * Il LIT les combines ; il n'enregistre rien. Trois verdicts, jamais une
 * note ; un recul se dit en mots, jamais en rouge ; le sprint reste un
 * indicateur ; la limite des 1RM d'un seul jour est dite une fois.
 */

import type { CombineRow } from '../db/db';
import { TEXTES_BILAN_S12 as T } from '../data/bilanS12';
import { bilanS12, type LigneBilanS12 } from '../engine/bilanS12';
import styles from '../screens/Combine.module.css';

function Ligne({ l }: { l: LigneBilanS12 }) {
  return (
    <li className={styles.bilanLigne} data-verdict={l.verdict ?? 'aucun'}>
      <span className={styles.bilanTest}>{l.libelle}</span>
      <span className={styles.bilanVerdict}>{l.verdict ? T.verdicts[l.verdict] : l.note}</span>
      <span className={`${styles.bilanDetail} tnum`}>
        {l.mesures}
        {l.ecart !== null && <> · {l.ecart}</>}
        {l.cible !== null && <> · visé {l.cible}</>}
      </span>
    </li>
  );
}

export function BilanFinDeCycle({ rows }: { rows: CombineRow[] }) {
  const initial = rows.find((r) => r.phase === 'initial')?.metrics ?? null;
  const final = rows.find((r) => r.phase === 'final')?.metrics ?? null;
  const b = bilanS12(initial, final);
  if (b === null) return null;

  return (
    <section className={styles.card} aria-label={T.titre} data-bilan-s12>
      <h2 className={styles.cardTitle}>{T.titre}</h2>
      <p className={styles.cardSub}>{T.intro}</p>

      <p className={styles.bilanResume} data-bilan-resume>
        {!b.aDesVerdicts ? (
          T.sansVerdict
        ) : b.retards.length > 0 ? (
          <>
            <b>{T.retard} :</b> {b.retards.join(', ')}.
          </>
        ) : (
          T.aucunRetard
        )}
      </p>
      {b.constats.map((c) => (
        <p key={c} className={styles.bilanConstat} data-bilan-constat>
          {c}
        </p>
      ))}

      {b.qualites.map((q) => (
        <div key={q.nom} className={styles.bilanGroupe}>
          <h3 className={styles.bilanQualite}>
            {q.nom}
            {q.enRetard && <span className={styles.bilanRetard}> · {T.retard.toLowerCase()}</span>}
          </h3>
          <ul className={styles.bilanListe}>
            {q.lignes.map((l) => (
              <Ligne key={l.id} l={l} />
            ))}
          </ul>
        </div>
      ))}
      <div className={styles.bilanGroupe}>
        <h3 className={styles.bilanQualite}>{T.indicateurs}</h3>
        <ul className={styles.bilanListe}>
          {b.indicateurs.map((l) => (
            <Ligne key={l.id} l={l} />
          ))}
        </ul>
      </div>

      <p className={styles.bilanLimite}>{T.limite}</p>
    </section>
  );
}
