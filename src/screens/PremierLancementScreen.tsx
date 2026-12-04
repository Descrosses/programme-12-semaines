/**
 * Le premier lancement : bienvenue, sept questions, un programme recommandé
 * (`regles-premier-lancement.md`, VALIDÉ le 4 décembre — lot 1).
 *
 * - Les textes viennent de `data/premierLancement.ts`, mot pour mot.
 * - La recommandation vient de `engine/premierLancement.ts`, qui applique les
 *   règles d'orientation existantes.
 * - RIEN n'est enregistré ici : ni les réponses, ni la question de sécurité.
 *   Seul « vu » est noté (par l'App), et le cycle naît à « Commencer ».
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Visuel } from '../components/Visuel';
import { HABILLAGE } from '../data/famillesVisuel';
import { familleParId, programmeParId } from '../data/catalogue';
import { LOGO, MARQUE_CAPITALES, SIGNATURE } from '../data/marque';
import {
  BIENVENUE,
  NOMBRE_DE_QUESTIONS,
  PIED_DE_QUESTION,
  QUESTIONS,
  QUESTION_BARRES,
  RESULTAT,
  SECURITE,
  type IdQuestion,
} from '../data/premierLancement';
import {
  OBJECTIF,
  demandeLesBarres,
  recommander,
  type ProgrammeRecommande,
  type ReponsesCourtes,
} from '../engine/premierLancement';
import { noterPremierLancementVu } from '../state/premierLancement';
import styles from './PremierLancement.module.css';

type Etape = 'bienvenue' | number | 'barres' | 'securite' | 'resultat';

const base = import.meta.env.BASE_URL;

export function PremierLancementScreen({
  depart = 'bienvenue',
  onCommencer,
  onCatalogue,
  onImporter,
}: {
  /**
   * `questions` : refait depuis Programmes → « Trouver mon programme » (§1).
   * On saute l'écran de bienvenue, et « Retour » ramène au catalogue.
   */
  depart?: 'bienvenue' | 'questions';
  /** Démarre le programme recommandé. */
  onCommencer: (programmeId: string) => void;
  /** Ouvre le catalogue (« Je sais déjà », « Voir les programmes »). */
  onCatalogue: () => void;
  /** Ouvre ME, MYSELF & I. */
  onImporter: () => void;
}) {
  const [etape, setEtape] = useState<Etape>(depart === 'questions' ? 0 : 'bienvenue');
  const [choix, setChoix] = useState<Partial<Record<IdQuestion, number>>>({});
  const [barres, setBarres] = useState<boolean | null>(null);
  const [securite, setSecurite] = useState<number[] | null>(null);

  const reponses = (): ReponsesCourtes => ({
    objectif: choix.objectif ?? -1,
    sexe: choix.sexe ?? -1,
    niveau: choix.niveau ?? -1,
    seances: choix.seances ?? -1,
    duree: choix.duree ?? -1,
    lieu: choix.lieu ?? -1,
    ...(barres !== null ? { barres } : {}),
    securite: securite ?? [],
  });
  const dejaUnProgramme = choix.objectif === OBJECTIF.programme;

  /*
   * §1 — « vu ou passé » : noté dès qu'on arrive au résultat, ou qu'on sort.
   * Fermer l'appli au milieu des questions le laisse revenir.
   */
  useEffect(() => {
    if (etape === 'resultat') noterPremierLancementVu();
  }, [etape]);
  const sortir = (suite: () => void) => () => {
    noterPremierLancementVu();
    suite();
  };

  /** L'étape qui suit une question à réponse unique. */
  function apres(i: number): Etape {
    // « J'ai déjà mon programme » saute les questions 2 à 6.
    if (i === 0 && dejaUnProgramme) return 'securite';
    if (i < QUESTIONS.length - 1) return i + 1;
    return demandeLesBarres(reponses()) ? 'barres' : 'securite';
  }
  function avant(): Etape {
    if (etape === 'resultat') return 'securite';
    if (etape === 'securite') {
      if (dejaUnProgramme) return 0;
      return demandeLesBarres(reponses()) ? 'barres' : QUESTIONS.length - 1;
    }
    if (etape === 'barres') return QUESTIONS.length - 1;
    if (typeof etape === 'number' && etape > 0) return etape - 1;
    return 'bienvenue';
  }
  /** « Retour » : à la 1re question d'un parcours refait, on quitte l'écran. */
  const reculer =
    etape === 0 && depart === 'questions' ? sortir(onCatalogue) : () => setEtape(avant());

  // ------------------------------------------------------------ bienvenue --
  if (etape === 'bienvenue') {
    return (
      <div className={styles.page} data-premier-lancement="bienvenue">
        <img
          className={styles.logo}
          src={`${base}${LOGO.petit}`}
          srcSet={`${base}${LOGO.petit} 300w, ${base}${LOGO.grand} 600w`}
          sizes="150px"
          alt=""
          width={150}
          height={150}
        />
        <h1 className={styles.marque}>{MARQUE_CAPITALES}</h1>
        <p className={styles.signature}>{SIGNATURE}</p>
        <ol className={styles.promesses}>
          {BIENVENUE.promesses.map((p, i) => (
            <li key={p.titre}>
              <span aria-hidden="true">{i + 1}</span>
              <div>
                <b>{p.titre}</b>
                <small>{p.texte}</small>
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.bas}>
          <button type="button" className={styles.principal} onClick={() => setEtape(0)}>
            {BIENVENUE.bouton} <small>· {BIENVENUE.duree}</small>
          </button>
          <button type="button" className={styles.lien} onClick={sortir(onCatalogue)}>
            {BIENVENUE.lien}
          </button>
        </div>
      </div>
    );
  }

  const retour = (
    <button type="button" className={styles.retour} onClick={reculer}>
      ← {etape === 'resultat' ? 'Modifier mes réponses' : 'Retour'}
    </button>
  );
  const numero = typeof etape === 'number' ? etape + 1 : etape === 'barres' ? 6 : 7;
  const avancement = (
    <div className={styles.pas} aria-hidden="true">
      {Array.from({ length: NOMBRE_DE_QUESTIONS }, (_, i) => (
        <i key={i} data-fait={i < numero ? '' : undefined} />
      ))}
    </div>
  );
  const pied = (
    <p className={styles.note}>
      Question {numero} sur {NOMBRE_DE_QUESTIONS} · {PIED_DE_QUESTION}
    </p>
  );

  // ------------------------------------------------- question à un choix --
  if (typeof etape === 'number') {
    const q = QUESTIONS[etape];
    if (q === undefined) return null;
    const choisi = choix[q.id];
    return (
      <div className={styles.page} data-premier-lancement={q.id}>
        {retour}
        {avancement}
        <h1 className={styles.titre}>
          <span aria-hidden="true" />
          {q.titre}
        </h1>
        <div className={styles.choix} role="radiogroup" aria-label={q.titre}>
          {q.reponses.map((r, i) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={choisi === i}
              onClick={() => setChoix((c) => ({ ...c, [q.id]: i }))}
            >
              <span>{r}</span>
              {choisi === i && <em>Choisi</em>}
            </button>
          ))}
        </div>
        <div className={styles.bas}>
          <button
            type="button"
            className={styles.principal}
            disabled={choisi === undefined}
            onClick={() => setEtape(apres(etape))}
          >
            Continuer
          </button>
          {pied}
        </div>
      </div>
    );
  }

  // ------------------------------------------------- les trois barres ----
  if (etape === 'barres') {
    return (
      <div className={styles.page} data-premier-lancement="barres">
        {retour}
        {avancement}
        <h1 className={styles.titre}>
          <span aria-hidden="true" />
          Ta technique
        </h1>
        <p className={styles.phrase}>{QUESTION_BARRES.texte}</p>
        <div className={styles.choix} role="radiogroup" aria-label="Ta technique">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={barres === v}
              onClick={() => setBarres(v)}
            >
              <span>{v ? QUESTION_BARRES.oui : QUESTION_BARRES.non}</span>
              {barres === v && <em>Choisi</em>}
            </button>
          ))}
        </div>
        <div className={styles.bas}>
          <button
            type="button"
            className={styles.principal}
            disabled={barres === null}
            onClick={() => setEtape('securite')}
          >
            Continuer
          </button>
          {pied}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ sécurité --
  if (etape === 'securite') {
    const coche = securite ?? null;
    const basculer = (i: number) =>
      setSecurite((s) => {
        const l = s ?? [];
        return l.includes(i) ? l.filter((x) => x !== i) : [...l, i];
      });
    return (
      <div className={styles.page} data-premier-lancement="securite">
        {retour}
        {avancement}
        <h1 className={styles.titre}>
          <span aria-hidden="true" />
          {SECURITE.titre}
        </h1>
        <p className={styles.phrase}>{SECURITE.phrase}</p>
        <div className={styles.choix} role="group" aria-label={SECURITE.titre}>
          {SECURITE.situations.map((s, i) => (
            <button
              key={s}
              type="button"
              role="checkbox"
              aria-checked={coche?.includes(i) ?? false}
              onClick={() => basculer(i)}
            >
              <span>{s}</span>
              {coche?.includes(i) && <em>Coché</em>}
            </button>
          ))}
          <button
            type="button"
            role="checkbox"
            aria-checked={coche !== null && coche.length === 0}
            onClick={() => setSecurite([])}
          >
            <span>{SECURITE.aucune}</span>
            {coche !== null && coche.length === 0 && <em>Coché</em>}
          </button>
        </div>
        <div className={styles.bas}>
          <button
            type="button"
            className={styles.principal}
            disabled={coche === null}
            onClick={() => setEtape('resultat')}
          >
            Voir mon programme
          </button>
          {pied}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ résultat --
  const reco = recommander(reponses());
  const message = (titre: string, texte: string, boutons: ReactNode) => (
    <div className={styles.page} data-premier-lancement={`resultat-${reco.type}`}>
      {retour}
      <div className={styles.message}>
        <h1>{titre}</h1>
        <p>{texte}</p>
      </div>
      <div className={styles.bas}>{boutons}</div>
    </div>
  );
  const voirProgrammes = (
    <button type="button" className={styles.principal} onClick={sortir(onCatalogue)}>
      {RESULTAT.voirProgrammes}
    </button>
  );

  if (reco.type === 'securite') {
    return message(
      SECURITE.titreArret,
      SECURITE.texteArret,
      <button type="button" className={styles.principal} onClick={sortir(onCatalogue)}>
        {SECURITE.boutonArret}
      </button>,
    );
  }
  if (reco.type === 'poids')
    return message(RESULTAT.poidsTitre, RESULTAT.poidsTexte, voirProgrammes);
  if (reco.type === 'aucun' || reco.type === 'programme') {
    return message(
      reco.type === 'programme' ? 'ME, MYSELF & I' : RESULTAT.aucunTitre,
      reco.type === 'programme' ? (familleParId('perso')?.resume ?? '') : RESULTAT.aucunTexte,
      <>
        <button type="button" className={styles.principal} onClick={sortir(onImporter)}>
          {RESULTAT.importer}
        </button>
        <button type="button" className={styles.lien} onClick={sortir(onCatalogue)}>
          {RESULTAT.voirProgrammes}
        </button>
      </>,
    );
  }

  const carte = (p: ProgrammeRecommande) => {
    const famille = programmeParId(p.programme)?.familleId;
    const photo = famille !== undefined ? HABILLAGE[famille]?.photo : undefined;
    return (
      <article className={styles.carte} data-programme={p.programme}>
        {photo !== undefined && (
          <div className={styles.cartePhoto} aria-hidden="true">
            <Visuel nom={photo} sizes="400px" prioritaire />
          </div>
        )}
        <div className={styles.carteCorps}>
          <h2>{p.nom}</h2>
          <p className={styles.carteSous}>{p.sousTitre}</p>
          <ul className={styles.faits}>
            {p.faits.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <ul className={styles.raisons}>
            {p.raisons.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </article>
    );
  };

  const autre = reco.autre;
  return (
    <div className={styles.page} data-premier-lancement="resultat-recommande">
      {retour}
      <h1 className={styles.titre}>
        <span aria-hidden="true" />
        Ton programme
      </h1>
      {carte(reco.principal)}
      {reco.massBientot && <p className={styles.note}>{RESULTAT.massBientot}</p>}
      {autre !== null && (
        <button
          type="button"
          className={styles.autre}
          onClick={sortir(() => onCommencer(autre.programme))}
        >
          <span>
            <small>{RESULTAT.autrePossibilite}</small>
            <b>{autre.nom}</b>
          </span>
          <span aria-hidden="true">→</span>
        </button>
      )}
      <button type="button" className={styles.autre} onClick={sortir(onCatalogue)}>
        <span>
          <b>{RESULTAT.autres}</b>
        </span>
        <span aria-hidden="true">→</span>
      </button>
      <div className={styles.bas}>
        <button
          type="button"
          className={styles.principal}
          onClick={sortir(() => onCommencer(reco.principal.programme))}
        >
          {RESULTAT.commencer}
        </button>
      </div>
    </div>
  );
}
