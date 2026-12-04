/**
 * « Bibliothèque des mouvements » — les planches de MAJK, par muscle.
 *
 * Source de vérité : `regles-bibliotheque-mouvements.md` (VALIDÉ le 4
 * décembre), transcrit dans `data/bibliothequeMouvements.ts` et rangé par
 * `engine/bibliothequeMouvements.ts`. Maquettes du 4 décembre : recherche,
 * pastilles de groupes, Tous / POWER / MASS, grille, fiche ouverte.
 *
 * Lecture seule : rien n'est écrit en base, aucune séance ne change. Les
 * filtres vivent dans l'écran (un retour à l'Accueil les remet à zéro).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EnTetePlateforme } from '../components/EnTetePlateforme';
import { Icon } from '../components/Icon';
import { GROUPES_MUSCULAIRES, type GroupeMusculaire } from '../data/bibliothequeMouvements';
import {
  fichesBibliotheque,
  filtrerBibliotheque,
  type FamilleBibliotheque,
  type FicheBibliotheque,
} from '../engine/bibliothequeMouvements';
import plateforme from '../styles/plateforme.module.css';
import styles from './Screens.module.css';
import local from './Bibliotheque.module.css';

/** « les fessiers », « le dos » : pour « 18 mouvements travaillent … ». */
const LE: Record<GroupeMusculaire, string> = {
  Pectoraux: 'les pectoraux',
  Dos: 'le dos',
  Épaules: 'les épaules',
  Biceps: 'les biceps',
  Triceps: 'les triceps',
  'Avant-bras': 'les avant-bras',
  'Abdos & tronc': 'les abdos et le tronc',
  Fessiers: 'les fessiers',
  Quadriceps: 'les quadriceps',
  Ischios: 'les ischios',
  Adducteurs: 'les adducteurs',
  Mollets: 'les mollets',
};

/** « des fessiers », « du dos » : pour « Voir les autres mouvements … ». */
const DU: Record<GroupeMusculaire, string> = {
  Pectoraux: 'des pectoraux',
  Dos: 'du dos',
  Épaules: 'des épaules',
  Biceps: 'des biceps',
  Triceps: 'des triceps',
  'Avant-bras': 'des avant-bras',
  'Abdos & tronc': 'des abdos et du tronc',
  Fessiers: 'des fessiers',
  Quadriceps: 'des quadriceps',
  Ischios: 'des ischios',
  Adducteurs: 'des adducteurs',
  Mollets: 'des mollets',
};

const FAMILLES: readonly { id: FamilleBibliotheque | null; libelle: string }[] = [
  { id: null, libelle: 'Tous' },
  { id: 'power', libelle: 'POWER' },
  { id: 'mass', libelle: 'MASS' },
];

const base = import.meta.env.BASE_URL;

export function BibliothequeScreen() {
  const fiches = fichesBibliotheque();
  const [recherche, setRecherche] = useState('');
  const [groupe, setGroupe] = useState<GroupeMusculaire | null>(null);
  const [famille, setFamille] = useState<FamilleBibliotheque | null>(null);
  const [ouverte, setOuverte] = useState<FicheBibliotheque | null>(null);
  const haut = useRef<HTMLDivElement>(null);

  const resultats = useMemo(
    () => filtrerBibliotheque(fiches, { groupe, famille, recherche }),
    [fiches, groupe, famille, recherche],
  );
  const n = resultats.length;
  const mouvements = `${n} mouvement${n > 1 ? 's' : ''}`;

  const voirGroupe = (g: GroupeMusculaire) => {
    setGroupe(g);
    setFamille(null);
    setRecherche('');
    setOuverte(null);
    haut.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className={`${styles.screen} ${plateforme.fumee}`} data-bibliotheque>
      <EnTetePlateforme />

      <div className={local.titreEcran} ref={haut}>
        <h1 className={local.grandTitre}>
          <span className={local.barreTitre} aria-hidden="true" />
          Bibliothèque
        </h1>
        <p className={local.sousTitre}>Les mouvements de MAJK, par muscle</p>
      </div>

      <div className={local.corps}>
        <label className={local.recherche}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
            <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un mouvement…"
            aria-label="Rechercher un mouvement"
            enterKeyHint="search"
            autoComplete="off"
          />
        </label>

        <p className={local.etiquette} id="biblio-muscle">
          Muscle
        </p>
        <div className={local.puces} role="group" aria-labelledby="biblio-muscle">
          <button
            type="button"
            className={local.puce}
            aria-pressed={groupe === null}
            onClick={() => setGroupe(null)}
          >
            Tous
          </button>
          {GROUPES_MUSCULAIRES.map((g) => (
            <button
              key={g}
              type="button"
              className={local.puce}
              aria-pressed={groupe === g}
              onClick={() => setGroupe(groupe === g ? null : g)}
              data-groupe={g}
            >
              {g}
            </button>
          ))}
        </div>

        <div className={local.segments} role="group" aria-label="Famille">
          {FAMILLES.map((f) => (
            <button
              key={f.libelle}
              type="button"
              aria-pressed={famille === f.id}
              onClick={() => setFamille(f.id)}
            >
              {f.libelle}
            </button>
          ))}
        </div>

        <p className={local.compte} aria-live="polite" data-compte>
          {groupe === null ? (
            <>
              <b>{mouvements}</b>
              {n > 0 && ' · touche une fiche pour l’ouvrir'}
            </>
          ) : (
            <>
              <b>{mouvements}</b> {n > 1 ? 'travaillent' : 'travaille'} {LE[groupe]}
            </>
          )}
        </p>

        {n === 0 ? (
          <div className={local.vide}>
            <p>Aucun mouvement ne correspond.</p>
            <button
              type="button"
              className={local.toutAfficher}
              onClick={() => {
                setRecherche('');
                setGroupe(null);
                setFamille(null);
              }}
            >
              Tout afficher
            </button>
          </div>
        ) : (
          <ul className={local.grille}>
            {resultats.map(({ fiche, role }) => (
              <li key={fiche.fichier}>
                <button
                  type="button"
                  className={local.carte}
                  onClick={() => setOuverte(fiche)}
                  data-fiche={fiche.fichier}
                >
                  <span className={local.vignette} data-famille={fiche.famille}>
                    <img src={`${base}${fiche.src}`} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className={local.carteCorps}>
                    <span className={local.carteNom}>{fiche.nom}</span>
                    <span className={local.carteMeta}>
                      <span className={local.badge} data-famille={fiche.famille}>
                        {fiche.famille === 'power' ? 'POWER' : 'MASS'}
                      </span>
                      <span className={local.carteMuscles}>
                        {groupe !== null && role !== undefined
                          ? `${groupe} · ${role}`
                          : fiche.groupesPrincipaux.join(', ')}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {ouverte !== null && (
        <FicheOuverte
          fiche={ouverte}
          groupe={groupe}
          onFermer={() => setOuverte(null)}
          onVoirGroupe={voirGroupe}
        />
      )}
    </div>
  );
}

function FicheOuverte({
  fiche,
  groupe,
  onFermer,
  onVoirGroupe,
}: {
  fiche: FicheBibliotheque;
  groupe: GroupeMusculaire | null;
  onFermer: () => void;
  onVoirGroupe: (g: GroupeMusculaire) => void;
}) {
  const fermer = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    fermer.current?.focus();
    const clavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [onFermer]);

  // Le groupe filtré s'il compte dans la fiche, sinon son premier principal.
  const cible =
    groupe !== null &&
    (fiche.groupesPrincipaux.includes(groupe) || fiche.groupesSecondaires.includes(groupe))
      ? groupe
      : fiche.groupesPrincipaux[0];

  return createPortal(
    <div
      className={local.fiche}
      role="dialog"
      aria-modal="true"
      aria-label={fiche.nom}
      data-fiche-ouverte={fiche.fichier}
    >
      {/* La croix vit dans une barre AU-DESSUS de la planche : posée dessus,
          elle cachait les muscles écrits en haut à droite des planches MASS.
          La barre reste en haut pendant qu'on fait défiler la fiche. */}
      <div className={local.ficheBarre}>
        <span className={local.ficheBarreNom}>{fiche.nom}</span>
        <button
          ref={fermer}
          type="button"
          className={local.fermer}
          onClick={onFermer}
          aria-label="Fermer la fiche"
        >
          <Icon name="close" size="22px" />
        </button>
      </div>
      <div className={local.ficheImage} data-famille={fiche.famille}>
        <img src={`${base}${fiche.src}`} alt={`Planche : ${fiche.nom}`} decoding="async" />
      </div>

      <div className={local.ficheCorps}>
        <h2 className={local.ficheTitre}>
          {fiche.nom}
          <span className={local.badge} data-famille={fiche.famille}>
            {fiche.famille === 'power' ? 'POWER' : 'MASS'}
          </span>
        </h2>
        {fiche.auProgramme.map((l) => (
          <p key={l} className={local.auProgramme}>
            {l}
          </p>
        ))}

        <section className={local.section}>
          <h3>Muscles principaux</h3>
          <ul className={local.pastilles}>
            {fiche.principaux.map((m) => (
              <li key={m} data-principal>
                {m}
              </li>
            ))}
          </ul>
        </section>

        {fiche.secondaires.length > 0 && (
          <section className={local.section}>
            <h3>Muscles secondaires</h3>
            <ul className={local.pastilles}>
              {fiche.secondaires.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        )}

        {fiche.erreurs.length > 0 && (
          <section className={local.section}>
            <h3>Erreurs à éviter</h3>
            <ul className={local.erreurs}>
              {fiche.erreurs.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </section>
        )}

        {cible !== undefined && (
          <button type="button" className={local.voir} onClick={() => onVoirGroupe(cible)}>
            Voir les autres mouvements {DU[cible]}
            <Icon name="arrow-right" size="18px" />
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
