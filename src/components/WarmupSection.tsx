import type { Warmup } from '../data/types';
import { Icon } from './Icon';
import styles from '../screens/Session.module.css';

/**
 * §6 — échauffement en liste cochable, et non plus en paragraphe (défaut n°12
 * du prototype). L'état est en base : on peut poser le téléphone entre deux
 * exercices.
 */
export function WarmupSection({
  warmup,
  checked,
  onToggle,
  replie = false,
  onBasculer,
}: {
  warmup: Warmup;
  checked: string[];
  onToggle: (itemId: string) => void;
  /**
   * Replié en une ligne (`regles-seance-allegee.md` §4) : une fois le travail
   * commencé, la liste n'a plus à tenir un écran. Les coches restent en base.
   */
  replie?: boolean;
  /** Ouvre ou replie la liste. Absent : la liste reste ouverte, comme avant. */
  onBasculer?: () => void;
}) {
  const done = warmup.items.filter((i) => checked.includes(i.id)).length;
  const total = warmup.items.length;

  if (replie && onBasculer !== undefined) {
    return (
      <section className={styles.section} aria-label="Échauffement" data-echauffement="replie">
        <button
          type="button"
          className={`${styles.sectionHead} ${styles.sectionHeadBouton}`}
          onClick={onBasculer}
          aria-expanded={false}
        >
          <span>
            Échauffement · {done} / {total} coché{total > 1 ? 's' : ''}
          </span>
          <Icon name="chevron-down" size="18px" />
        </button>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Échauffement" data-echauffement="ouvert">
      {onBasculer === undefined ? (
        <div className={styles.sectionHead}>
          <span>Échauffement · {warmup.durationLabel}</span>
          <span className={styles.sectionCount}>
            {done} / {total}
          </span>
        </div>
      ) : (
        <button
          type="button"
          className={`${styles.sectionHead} ${styles.sectionHeadBouton}`}
          onClick={onBasculer}
          aria-expanded
          aria-label={`Échauffement, ${String(done)} sur ${String(total)} — replier`}
        >
          <span>Échauffement · {warmup.durationLabel}</span>
          <span className={styles.sectionCount}>
            {done} / {total}
          </span>
        </button>
      )}

      {warmup.items.map((item) => {
        const on = checked.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            className={`${styles.warmupItem} ${on ? styles.warmupDone : ''} ${
              item.consigne ? styles.warmupItemLong : ''
            }`}
            onClick={() => onToggle(item.id)}
            aria-pressed={on}
          >
            <span className={`${styles.box} ${on ? styles.boxOn : ''}`} aria-hidden="true">
              {on ? <Icon name="check" size="18px" /> : null}
            </span>
            <span className={styles.warmupLabel}>
              {item.label}
              {item.consigne && <span className={styles.warmupConsigne}>{item.consigne}</span>}
            </span>
            {item.detail && <span className={styles.warmupDetail}>{item.detail}</span>}
          </button>
        );
      })}
    </section>
  );
}
