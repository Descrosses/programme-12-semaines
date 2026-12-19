import { useState } from 'react';
import {
  clesDe,
  nomDuJour,
  placesRetenues,
  type AccentMass4,
  type CleSeance,
  type PlacesMass4,
} from '../programmes/mass4/cinqSeances';
import {
  REGLES_MA_SEMAINE,
  TEXTES_MA_SEMAINE,
  annonceDuToucher,
  jourOuvert,
  nomDeLaLigne,
  nomDeLaSeance,
  placer,
  placesProposees,
  raisonJourFerme,
  reglesAffichees,
  resumeDeLaSemaine,
  seancesDeplacees,
  type EtatMaSemaine,
} from '../programmes/mass4/maSemaine';
import styles from './MaSemaineMass4.module.css';

const JOURS = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * Le résumé de la semaine (§7.1) : sept cases, lundi → dimanche, le jour puis
 * la séance en abrégé ; un tiret = repos. Seul, il sert aussi à la carte
 * REPLIÉE des Réglages (§5).
 */
export function ResumeDeLaSemaine({
  accent,
  places,
  neuf = () => false,
}: {
  accent: AccentMass4 | null;
  /** Les jours de chaque séance, semaine proposée comprise. */
  places: PlacesMass4;
  /** La séance vient-elle de bouger ? (le dernier toucher de la grille) */
  neuf?: (cle: CleSeance | null) => boolean;
}) {
  return (
    <ol className={styles.resume} data-resume>
      {resumeDeLaSemaine(accent, places).map((c, jour) => (
        <li
          key={c.jour}
          className={c.seance === null ? styles.resumeRepos : undefined}
          data-neuf={neuf(c.cle) ? '' : undefined}
          aria-label={`${nomDuJour(jour)} : ${c.cle === null ? 'repos' : nomDeLaSeance(accent, c.cle)}`}
        >
          <span aria-hidden="true">{c.jour}</span>
          <b aria-hidden="true">{c.seance ?? '—'}</b>
        </li>
      ))}
    </ol>
  );
}

/**
 * MASS CONGESTION — « Ma semaine » (`regles-mass-cinq-seances.md` §7).
 *
 * Placer ses séances est FACULTATIF (Guillaume, 18 décembre) : l'écran montre
 * d'abord la semaine de l'appli (le résumé), et la grille ne s'ouvre qu'à
 * « Organiser ma semaine » (« Modifier ma semaine » si elle est déjà placée). La grille : une séance par ligne, un jour par
 * colonne. Toucher une case ouverte y place la séance ; la semaine affichée
 * respecte TOUJOURS les règles (`placer` choisit ce qui bouge, et l'écran le
 * dit). Toucher un jour fermé écrit sa raison. Les règles se lisent dessous.
 *
 * Le composant n'écrit RIEN : il rend les places à l'écran qui l'héberge
 * (`undefined` = la semaine proposée). Ce que la personne a placé « à la
 * main » et le dernier toucher sont des états d'écran.
 */
export function MaSemaineMass4({
  accent,
  places,
  onChange,
  desactive = false,
  ouverteAuDepart = false,
}: {
  accent: AccentMass4 | null;
  /** Les jours placés ; `undefined` = la semaine proposée (§1, §4). */
  places: PlacesMass4 | undefined;
  onChange: (places: PlacesMass4 | undefined) => void;
  /** Plus aucune semaine à changer : la grille se lit, elle ne se touche plus. */
  desactive?: boolean;
  /** La grille déjà ouverte (repliée par défaut : la placer est facultatif). */
  ouverteAuDepart?: boolean;
}) {
  const [ouverte, setOuverte] = useState(ouverteAuDepart);
  const [placees, setPlacees] = useState<readonly CleSeance[]>([]);
  const [dernier, setDernier] = useState<{
    avant: EtatMaSemaine;
    annonce: string;
    bouge: readonly CleSeance[];
  } | null>(null);
  const [raison, setRaison] = useState<string | null>(null);

  const courantes = placesRetenues(accent, places) ?? placesProposees(accent);
  const cles = clesDe(accent);
  const placeeParToi = placesRetenues(accent, places) !== undefined;
  /* La grille : seulement demandée, et jamais quand il n'y a plus rien à changer. */
  const grille = ouverte && !desactive;
  const neuf = (cle: CleSeance | null): boolean => cle !== null && !!dernier?.bouge.includes(cle);

  function rendre(suivantes: PlacesMass4) {
    onChange(placesRetenues(accent, suivantes));
  }

  function toucher(cle: CleSeance, jour: number) {
    if (desactive || courantes[cle] === jour) return;
    const ferme = raisonJourFerme(accent, cle, jour);
    if (ferme !== null) {
      setRaison(`${nomDeLaSeance(accent, cle)} · ${nomDuJour(jour)} : ${ferme}`);
      return;
    }
    const avant: EtatMaSemaine = { places: courantes, placees };
    const apres = placer(accent, avant, cle, jour);
    if (apres === null) return;
    setDernier({
      avant,
      annonce: annonceDuToucher(accent, courantes, apres.places, cle),
      bouge: seancesDeplacees(accent, courantes, apres.places),
    });
    setPlacees(apres.placees);
    setRaison(null);
    rendre(apres.places);
  }

  function annuler() {
    if (dernier === null) return;
    setPlacees(dernier.avant.placees);
    rendre(dernier.avant.places);
    setDernier(null);
  }

  function proposee() {
    setPlacees([]);
    setDernier(null);
    setRaison(null);
    onChange(undefined);
  }

  return (
    <div className={styles.maSemaine} data-ma-semaine>
      <p className={styles.titre}>{TEXTES_MA_SEMAINE.titre}</p>
      {(!desactive || placeeParToi) && (
        <p className={styles.consigne} data-origine>
          {grille
            ? TEXTES_MA_SEMAINE.consigne
            : placeeParToi
              ? TEXTES_MA_SEMAINE.placeeParToi
              : TEXTES_MA_SEMAINE.proposeeParAppli}
        </p>
      )}

      <ResumeDeLaSemaine accent={accent} places={courantes} neuf={neuf} />

      {dernier !== null && (
        <p className={styles.annonce} role="status" data-annonce>
          <span>{dernier.annonce}</span>
          <button type="button" className={styles.lien} onClick={annuler}>
            {TEXTES_MA_SEMAINE.annuler}
          </button>
        </p>
      )}

      {!grille && !desactive && (
        <>
          {!placeeParToi && (
            <p className={styles.question} id="mass4-q-organiser">
              {TEXTES_MA_SEMAINE.question}
            </p>
          )}
          <button
            type="button"
            className={styles.modifier}
            data-modifier
            aria-describedby={placeeParToi ? undefined : 'mass4-q-organiser'}
            onClick={() => setOuverte(true)}
          >
            {placeeParToi ? TEXTES_MA_SEMAINE.modifier : TEXTES_MA_SEMAINE.organiser}
          </button>
        </>
      )}

      {grille && (
        <>
          <div className={styles.grille} data-grille>
            <span />
            {JOURS.map((jour) => (
              <span key={jour} className={styles.tete} aria-hidden="true">
                {nomDuJour(jour).charAt(0).toUpperCase()}
              </span>
            ))}
            {cles.map((cle) => {
              const { nom, precision } = nomDeLaLigne(accent, cle);
              return (
                <div
                  key={cle}
                  className={styles.ligne}
                  role="group"
                  aria-label={nomDeLaSeance(accent, cle)}
                >
                  <span className={styles.nom} aria-hidden="true">
                    {nom}
                    {precision !== null && <em>{precision}</em>}
                  </span>
                  {JOURS.map((jour) => {
                    const ici = courantes[cle] === jour;
                    const ouvert = jourOuvert(accent, cle, jour);
                    return (
                      <button
                        key={jour}
                        type="button"
                        className={`${styles.cellule} ${ici ? styles.ici : ouvert ? '' : styles.fermee}`}
                        aria-pressed={ici}
                        aria-label={`${nomDeLaSeance(accent, cle)}, ${nomDuJour(jour)}${ouvert ? '' : ' : jour fermé'}`}
                        data-cle={cle}
                        data-jour={jour}
                        data-etat={ici ? 'ici' : ouvert ? 'ouvert' : 'ferme'}
                        data-neuf={ici && neuf(cle) ? '' : undefined}
                        onClick={() => toucher(cle, jour)}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>

          <p className={styles.legende} aria-hidden="true">
            <span>
              <i className={styles.rond} />
              {TEXTES_MA_SEMAINE.possible}
            </span>
            {accent !== null && (
              <span>
                <i className={styles.tiret} />
                {TEXTES_MA_SEMAINE.ferme}
              </span>
            )}
          </p>
          {accent !== null && !desactive && (
            <p className={styles.aide} role="status" data-raison={raison === null ? undefined : ''}>
              {raison ?? TEXTES_MA_SEMAINE.aide}
            </p>
          )}
        </>
      )}

      <details className={styles.regles} data-regles>
        <summary>{REGLES_MA_SEMAINE.titre}</summary>
        <ol>
          {reglesAffichees(accent).map((r) => (
            <li key={r.id}>
              <b>{r.regle}</b>
              {r.pourquoi !== null && <> {r.pourquoi}</>}
            </li>
          ))}
        </ol>
        {accent !== null && <p>{REGLES_MA_SEMAINE.deuxieme}</p>}
        <p>{accent === null ? REGLES_MA_SEMAINE.fin.quatre : REGLES_MA_SEMAINE.fin.cinq}</p>
      </details>

      {placeeParToi && !desactive && (
        <button type="button" className={`${styles.lien} ${styles.proposee}`} onClick={proposee}>
          {TEXTES_MA_SEMAINE.proposee}
        </button>
      )}
    </div>
  );
}
