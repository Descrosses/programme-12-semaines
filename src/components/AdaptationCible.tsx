/**
 * §5 de `regles-cibles-nutrition.md`, « Changer de programme » (VALIDÉ le 30
 * novembre, « go adaptation cible »). La cible est celle de la personne ;
 * quand le programme en cours ne correspond plus à celui du calcul, la carte
 * dit pourquoi, montre ce qui change — les calories de la semaine, jamais —
 * et propose « Adapter ma cible ». Rien ne change sans ce geste ; « Garder ma
 * cible » la fait taire pour ce programme.
 */
import type { AdaptationCible as Adaptation } from '../engine/adaptationProgramme';
import type { Cible4 } from '../engine/cibleRepos';
import styles from './PointDeuxSemaines.module.css';

const kcalFr = (n: number) => n.toLocaleString('fr-FR');

const RAISONS: Record<Adaptation['raisons'][number], string> = {
  'mass-entre':
    'Ta cible a été calculée hors de MASS. En prise de masse, MASS vise 2,0 g de protéines par kg de poids (1,8 ailleurs).',
  'mass-sort':
    'Ta cible a été calculée sous MASS, à 2,0 g de protéines par kg en prise de masse. Hors de MASS, c’est 1,8.',
  jours:
    'Ta cible a été calculée sur d’autres jours d’entraînement : tes jours de repos, à 15 % de moins, ne tombent plus aux mêmes endroits.',
};

/** Les lignes qui changent, et seulement elles. */
function changements(avant: Adaptation['avant'], apres: Adaptation['apres']): string[] {
  const lignes: string[] = [];
  const macro = (nom: string, cle: keyof Omit<Cible4, 'kcal'>) => {
    if (avant.train[cle] !== apres.train[cle])
      lignes.push(`${nom} : ${avant.train[cle]} → ${apres.train[cle]} g`);
  };
  macro('Protéines', 'proteinG');
  macro('Glucides', 'carbsG');
  macro('Lipides', 'fatG');
  const deuxJours = avant.train.kcal !== avant.rest.kcal || apres.train.kcal !== apres.rest.kcal;
  if (deuxJours) {
    if (avant.train.kcal !== apres.train.kcal)
      lignes.push(
        `Jour d’entraînement : ${kcalFr(avant.train.kcal)} → ${kcalFr(apres.train.kcal)} kcal`,
      );
    if (avant.rest.kcal !== apres.rest.kcal)
      lignes.push(`Jour de repos : ${kcalFr(avant.rest.kcal)} → ${kcalFr(apres.rest.kcal)} kcal`);
  }
  return lignes;
}

export function AdaptationCible({
  adaptation,
  programme,
  onAdapter,
  onGarder,
}: {
  adaptation: Adaptation;
  /** Le nom du programme en cours, tel que le catalogue l'écrit. */
  programme: string | null;
  onAdapter: () => void;
  onGarder: () => void;
}) {
  return (
    <section className={styles.carte} aria-label="Adapter ta cible" data-adaptation-cible>
      <h2 className={styles.titre}>
        {programme === null
          ? 'Adapter ta cible à ton programme'
          : `Adapter ta cible à ${programme}`}
      </h2>
      {adaptation.raisons.map((r) => (
        <p key={r} className={styles.texte}>
          {RAISONS[r]}
        </p>
      ))}
      <ul className={styles.texte} data-changements>
        {changements(adaptation.avant, adaptation.apres).map((l) => (
          <li key={l} className="tnum">
            {l}
          </li>
        ))}
      </ul>
      <p className={styles.texte}>
        Tes calories de la semaine ne bougent pas :{' '}
        <b className="tnum">{kcalFr(adaptation.kcalSemaine)} kcal</b> en moyenne. Pas besoin de
        refaire le questionnaire.
      </p>
      <button type="button" className={styles.principal} onClick={onAdapter}>
        Adapter ma cible
      </button>
      <button type="button" className={styles.secondaire} onClick={onGarder}>
        Garder ma cible
      </button>
      <p className={styles.note}>
        Ta semaine de repas te proposera ensuite de se recomposer sur la nouvelle cible.
      </p>
    </section>
  );
}
