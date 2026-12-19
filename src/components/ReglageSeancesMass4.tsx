import { useEffect, useState } from 'react';
import { choisirFormuleMass4, etatFormuleMass4, type EtatFormuleMass4 } from '../db/mass4Repo';
import {
  ChoixSeancesMass4,
  accentDuChoix,
  choixComplet,
  choixDepuisAccent,
  type ChoixSeances,
} from './ChoixSeancesMass4';
import {
  ACCENTS_MASS4,
  placesDeLaSemaine,
  placesRetenues,
  semaineDeLaFormule,
  type AccentMass4,
  type PlacesMass4,
} from '../programmes/mass4/cinqSeances';
import { TEXTES_MA_SEMAINE, placesProposees } from '../programmes/mass4/maSemaine';
import { ResumeDeLaSemaine } from './MaSemaineMass4';
import styles from '../screens/Screens.module.css';

/**
 * Réglages de MASS CONGESTION — « Séances par semaine »
 * (`regles-mass-cinq-seances.md` §3).
 *
 * En cours de cycle, le choix vaut À PARTIR DE LA SEMAINE SUIVANTE : la carte
 * dit laquelle AVANT le bouton, et c'est la base qui la calcule
 * (`choisirFormuleMass4`), jamais l'écran. Les semaines commencées gardent
 * leur forme.
 *
 * La carte est REPLIÉE (19 décembre, audit d'ergonomie) : dépliée d'office,
 * elle prenait 1 047 px dans des Réglages de 4 984. Repliée, elle dit ce qui
 * est en place (`formeCourte`, le résumé de la semaine) ; « Modifier » rouvre
 * le choix, inchangé. Enregistrer remonte les Réglages : elle se replie.
 */
export function ReglageSeancesMass4({ onChange }: { onChange: () => void }) {
  const [etat, setEtat] = useState<EtatFormuleMass4 | null>(null);
  const [choix, setChoix] = useState<ChoixSeances>({ seances: 4 });
  const [ouverte, setOuverte] = useState(false);

  useEffect(() => {
    let vivant = true;
    void etatFormuleMass4(isoDuJour()).then((e) => {
      if (!vivant || e === null) return;
      setEtat(e);
      setChoix(choixDepuisAccent(e.accent, e.places));
    });
    return () => {
      vivant = false;
    };
  }, []);

  if (etat === null) return null;
  const ferme = etat.semaineDEffet === null;
  const change =
    accentDuChoix(choix) !== etat.accent ||
    semaineEnCle(accentDuChoix(choix), choix.places) !== semaineEnCle(etat.accent, etat.places);

  /*
   * Enregistrer REMONTE les Réglages (le calendrier a changé) : aucun message
   * d'écran n'y survivrait. Ce qui est prévu se relit donc dans la base, et
   * la ligne « Semaine en cours… À partir de la semaine N… » le dit.
   */
  async function enregistrer() {
    await choisirFormuleMass4(accentDuChoix(choix), isoDuJour(), choix.places);
    const relu = await etatFormuleMass4(isoDuJour());
    if (relu !== null) {
      setEtat(relu);
      setChoix(choixDepuisAccent(relu.accent, relu.places));
    }
    setOuverte(false);
    onChange();
  }

  /* Un changement déjà enregistré, pas encore en vigueur : il se lit ici. */
  const prevu =
    !ferme &&
    !etat.vierge &&
    (etat.accentEnCours !== etat.accent ||
      semaineEnCle(etat.accentEnCours, etat.placesEnCours) !==
        semaineEnCle(etat.accent, etat.places))
      ? `Semaine en cours : ${formeEnMots(etat.accentEnCours, etat.placesEnCours)}. À partir de la semaine ${String(etat.semaineDEffet)} : ${formeEnMots(etat.accent, etat.places)}.`
      : null;

  return (
    <section className={styles.card} data-reglage-seances-mass4>
      <h2 className={styles.cardTitle}>Séances par semaine</h2>
      {prevu !== null && (
        <p className={`${styles.alert} ${styles.alertVert}`} role="status" data-prevu>
          {prevu}
        </p>
      )}
      {!ouverte ? (
        <SeancesRepliees
          accent={etat.accent}
          places={etat.places}
          ferme={ferme}
          onModifier={() => setOuverte(true)}
        />
      ) : (
        <>
          <p className={styles.cardSub}>
            Quatre séances, ou cinq : le groupe que tu veux accentuer est travaillé deux fois. Tu
            places ensuite tes séances dans ta semaine.
          </p>
          <ChoixSeancesMass4 choix={choix} onChange={setChoix} desactive={ferme} />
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
            {TEXTES_MA_SEMAINE.enregistrer}
          </button>
        </>
      )}
    </section>
  );
}

/**
 * La carte REPLIÉE (§5) : ce qui est en place — le nombre de séances et le
 * groupe, puis la semaine, repos compris — et « Modifier ». À la dernière
 * semaine du cycle il n'y a plus rien à changer : la phrase, pas de bouton.
 */
export function SeancesRepliees({
  accent,
  places,
  ferme,
  onModifier,
}: {
  accent: AccentMass4 | null;
  places: PlacesMass4 | undefined;
  ferme: boolean;
  onModifier: () => void;
}) {
  return (
    <div data-repliee>
      <p
        className={styles.cardSub}
        style={{ margin: '0 0 12px', fontWeight: 700, color: 'var(--ink)' }}
        data-forme
      >
        {formeCourte(accent)}
      </p>
      <ResumeDeLaSemaine
        accent={accent}
        places={placesRetenues(accent, places) ?? placesProposees(accent)}
      />
      {ferme ? (
        <p className={styles.fieldHint} data-effet>
          {DERNIERE_SEMAINE}
        </p>
      ) : (
        <button
          type="button"
          className={styles.secondary}
          style={{ width: '100%', margin: '14px 0 0' }}
          data-modifier-seances
          onClick={onModifier}
        >
          {MODIFIER}
        </button>
      )}
    </div>
  );
}

/** La carte repliée : son bouton, et la phrase de la dernière semaine (§5). */
export const MODIFIER = 'Modifier';
export const DERNIERE_SEMAINE =
  'Ton cycle est à sa dernière semaine : il n’y a plus de semaine à changer.';

/** La carte repliée dit ce qui est en place : « 4 séances », « 5 séances · accent Jambes ». */
export const formeCourte = (accent: AccentMass4 | null): string =>
  accent === null
    ? '4 séances'
    : `5 séances · accent ${ACCENTS_MASS4.find((a) => a.id === accent)?.libelle ?? ''}`;

/** « 4 séances », « 5 séances (accent Épaules) » — et « jours placés par toi » s'il y en a. */
const formeEnMots = (accent: AccentMass4 | null, places: PlacesMass4 | undefined): string =>
  `${
    accent === null
      ? '4 séances'
      : `5 séances (accent ${ACCENTS_MASS4.find((a) => a.id === accent)?.libelle ?? ''})`
  }${places === undefined ? '' : ', jours placés par toi'}`;

/** La semaine d'un choix, en une clé comparable (la semaine proposée a la sienne). */
const semaineEnCle = (accent: AccentMass4 | null, places: PlacesMass4 | undefined): string =>
  JSON.stringify(Object.entries(placesDeLaSemaine(semaineDeLaFormule({ accent, places }))).sort());

const isoDuJour = () => new Date().toISOString().slice(0, 10);
