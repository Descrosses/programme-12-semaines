import { useState } from 'react';
import {
  JUMP_MAX_CM,
  JUMP_MIN_CM,
  bestJump,
  readiness as compute,
  parseJumpCm,
} from '../engine/readiness';
import type { ReadinessResult } from '../engine/types';
import { Icon } from './Icon';
import { Stepper, stepValue } from './Stepper';
import styles from '../screens/Session.module.css';

/**
 * §4 — readiness test. Trois broad jumps, on garde le meilleur.
 *
 * Défauts n°1 et n°4 du prototype corrigés : la saisie est persistée en base,
 * et le verdict modifie réellement la séance affichée en dessous.
 */
export function ReadinessSection({
  baselineCm,
  attempts,
  result,
  onSave,
  replie = false,
  onBasculer,
}: {
  baselineCm: number | null;
  attempts: Array<number | null>;
  result: ReadinessResult | null;
  onSave: (attempts: Array<number | null>) => void;
  /**
   * Replié (`regles-seance-allegee.md` §4) : seulement une fois VALIDÉ. Le
   * verdict et ce qu'il change à la séance restent écrits ; les trois sauts
   * se rouvrent au toucher, pour les corriger.
   */
  replie?: boolean;
  onBasculer?: () => void;
}) {
  const [draft, setDraft] = useState<Array<number | null>>(attempts);
  const best = bestJump(draft);
  const preview = compute(baselineCm, best);
  const shown = result ?? preview;
  const level = shown?.level;

  // Mise à jour fonctionnelle : deux appuis rapides sur « + » comptent pour deux.
  const stepAttempt = (i: number, delta: number) => {
    setDraft((prev) => {
      const next = [...prev];
      next[i] = stepValue(prev[i] ?? null, delta, JUMP_MIN_CM, JUMP_MAX_CM);
      return next;
    });
  };

  /** Valeur tapée au clavier sur un des trois sauts. */
  const commitAttempt = (i: number, brut: string) => {
    setDraft((prev) => {
      const next = [...prev];
      next[i] = parseJumpCm(brut, prev[i] ?? null);
      return next;
    });
  };

  const classeNiveau =
    level === 'vert'
      ? styles.readyVert
      : level === 'orange'
        ? styles.readyOrange
        : level === 'rouge'
          ? styles.readyRouge
          : '';

  if (replie && result !== null && onBasculer !== undefined) {
    return (
      <section
        className={`${styles.ready} ${styles.readyReplie} ${classeNiveau}`}
        aria-label="Readiness test"
        data-readiness="replie"
      >
        <button
          type="button"
          className={styles.readyLigne}
          onClick={onBasculer}
          aria-expanded={false}
          aria-label={`Readiness ${result.level} — ouvrir pour corriger les sauts`}
        >
          <span>
            Readiness ·{' '}
            <b
              className={
                result.level === 'vert'
                  ? styles.levelVert
                  : result.level === 'orange'
                    ? styles.levelOrange
                    : styles.levelRouge
              }
            >
              {result.level.toUpperCase()}
            </b>{' '}
            <span className="tnum">
              ({result.pctDelta > 0 ? '+' : ''}
              {String(result.pctDelta).replace('.', ',')} %)
            </span>
          </span>
          <Icon name="chevron-down" size="18px" />
        </button>
        {/* Ce que le verdict change à la séance : une consigne, jamais repliée. */}
        <p className={styles.readyEffet}>{result.effect}</p>
      </section>
    );
  }

  return (
    <section
      className={`${styles.ready} ${classeNiveau}`}
      aria-label="Readiness test"
      data-readiness="ouvert"
    >
      <h2 className={styles.readyTitle}>Readiness — 3 broad jumps</h2>
      {result !== null && onBasculer !== undefined && (
        <button type="button" className={styles.replierBloc} onClick={onBasculer}>
          <Icon name="chevron-up" size="16px" />
          Replier
        </button>
      )}
      <p className={styles.readyHint}>
        {baselineCm
          ? `Référence ${baselineCm} cm. Après l’échauffement, 3 sauts, 1 min de repos entre chaque.`
          : 'Renseigne ta référence de broad jump dans les réglages : sans elle, pas de verdict.'}
      </p>

      <div className={styles.jumps}>
        {[0, 1, 2].map((i) => (
          <Stepper
            key={i}
            label={`Saut ${i + 1}`}
            value={draft[i] ?? null}
            step={5}
            min={JUMP_MIN_CM}
            max={JUMP_MAX_CM}
            unit="cm"
            tone={best !== null && draft[i] === best ? 'accent' : 'normal'}
            onStep={(d) => stepAttempt(i, d)}
            /*
             * Saisie au clavier en plus des boutons : au pas de 5 cm, un saut
             * mesuré à 268 cm était impossible à entrer. Le readiness se joue
             * à 2 % — sur 265 cm, c'est 5,3 cm — donc arrondir la mesure à la
             * grille revenait à arrondir le verdict.
             *
             * `parseJumpCm` garde la valeur précédente en cas de doute : un
             * champ vidé par erreur ne doit pas écrire un 0, qui déclencherait
             * un ROUGE sur une faute de frappe.
             */
            onCommitText={(brut) => commitAttempt(i, brut)}
          />
        ))}
      </div>

      <button
        type="button"
        className={styles.readyValidate}
        onClick={() => onSave(draft)}
        disabled={best === null || baselineCm === null}
      >
        {result ? 'Mettre à jour le verdict' : 'Valider le readiness'}
      </button>

      {shown && (
        <div className={styles.verdict}>
          <span
            className={`${styles.verdictLevel} ${
              level === 'vert'
                ? styles.levelVert
                : level === 'orange'
                  ? styles.levelOrange
                  : styles.levelRouge
            }`}
          >
            {shown.level.toUpperCase()}
          </span>{' '}
          <span className="tnum">
            ({shown.pctDelta > 0 ? '+' : ''}
            {String(shown.pctDelta).replace('.', ',')} %)
          </span>
          <div style={{ marginTop: 6 }}>{shown.effect}</div>
          {!result && <div style={{ marginTop: 6, color: 'var(--ink-3)' }}>Pas encore validé.</div>}
        </div>
      )}
    </section>
  );
}
