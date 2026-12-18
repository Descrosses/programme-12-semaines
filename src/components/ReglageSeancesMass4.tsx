import { useEffect, useState } from 'react';
import { choisirFormuleMass4, etatFormuleMass4, type EtatFormuleMass4 } from '../db/mass4Repo';
import {
  ChoixSeancesMass4,
  accentDuChoix,
  choixComplet,
  choixDepuisAccent,
  type ChoixSeances,
} from './ChoixSeancesMass4';
import { ACCENTS_MASS4, type AccentMass4 } from '../programmes/mass4/cinqSeances';
import styles from '../screens/Screens.module.css';

/**
 * Réglages de MASS CONGESTION — « Séances par semaine »
 * (`regles-mass-cinq-seances.md` §3).
 *
 * En cours de cycle, le choix vaut À PARTIR DE LA SEMAINE SUIVANTE : la carte
 * dit laquelle AVANT le bouton, et c'est la base qui la calcule
 * (`choisirFormuleMass4`), jamais l'écran. Les semaines commencées gardent
 * leur forme.
 */
export function ReglageSeancesMass4({ onChange }: { onChange: () => void }) {
  const [etat, setEtat] = useState<EtatFormuleMass4 | null>(null);
  const [choix, setChoix] = useState<ChoixSeances>({ seances: 4 });

  useEffect(() => {
    let vivant = true;
    void etatFormuleMass4(isoDuJour()).then((e) => {
      if (!vivant || e === null) return;
      setEtat(e);
      setChoix(choixDepuisAccent(e.accent));
    });
    return () => {
      vivant = false;
    };
  }, []);

  if (etat === null) return null;
  const ferme = etat.semaineDEffet === null;
  const change = accentDuChoix(choix) !== etat.accent;

  /*
   * Enregistrer REMONTE les Réglages (le calendrier a changé) : aucun message
   * d'écran n'y survivrait. Ce qui est prévu se relit donc dans la base, et
   * la ligne « Semaine en cours… À partir de la semaine N… » le dit.
   */
  async function enregistrer() {
    await choisirFormuleMass4(accentDuChoix(choix), isoDuJour());
    const relu = await etatFormuleMass4(isoDuJour());
    if (relu !== null) {
      setEtat(relu);
      setChoix(choixDepuisAccent(relu.accent));
    }
    onChange();
  }

  /* Un changement déjà enregistré, pas encore en vigueur : il se lit ici. */
  const prevu =
    !ferme && !etat.vierge && etat.accentEnCours !== etat.accent
      ? `Semaine en cours : ${formeEnMots(etat.accentEnCours)}. À partir de la semaine ${String(etat.semaineDEffet)} : ${formeEnMots(etat.accent)}.`
      : null;

  return (
    <section className={styles.card} data-reglage-seances-mass4>
      <h2 className={styles.cardTitle}>Séances par semaine</h2>
      <p className={styles.cardSub}>
        Quatre séances, ou cinq : la cinquième refait la séance du groupe que tu veux accentuer,
        avec une autre séance avant et après.
      </p>
      {prevu !== null && (
        <p className={`${styles.alert} ${styles.alertVert}`} role="status" data-prevu>
          {prevu}
        </p>
      )}
      <ChoixSeancesMass4 choix={choix} onChange={setChoix} desactive={ferme} />
      {ferme ? (
        <p className={styles.fieldHint} data-effet>
          Ton cycle est à sa dernière semaine : il n’y a plus de semaine à changer.
        </p>
      ) : (
        <>
          <p className={styles.fieldHint} data-effet>
            {etat.vierge
              ? 'Rien n’est commencé : le choix vaut pour tout le cycle.'
              : `Le changement vaudra à partir de la semaine ${String(etat.semaineDEffet)}. Les semaines déjà commencées gardent leur forme.`}
          </p>
          <button
            type="button"
            className={styles.secondary}
            style={{ width: '100%', margin: '10px 0 0' }}
            disabled={!change || !choixComplet(choix)}
            onClick={() => void enregistrer()}
          >
            Enregistrer
          </button>
        </>
      )}
    </section>
  );
}

/** « 4 séances », « 5 séances (accent Épaules) ». */
const formeEnMots = (accent: AccentMass4 | null): string =>
  accent === null
    ? '4 séances'
    : `5 séances (accent ${ACCENTS_MASS4.find((a) => a.id === accent)?.libelle ?? ''})`;

const isoDuJour = () => new Date().toISOString().slice(0, 10);
