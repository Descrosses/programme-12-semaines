/**
 * « Cycle terminé » (`regles-fin-de-cycle.md` §4, lot 1 VALIDÉ le 19
 * décembre, maquette de la veille) : féliciter, le cycle en chiffres, puis —
 * POWER seulement — l'avant · après et l'axe d'amélioration, et la suite.
 *
 * Il lit UN cycle terminé, par son numéro : il ne dépend pas du programme
 * affiché. Il n'enregistre rien. Les verdicts, les cibles et les constats
 * sont ceux du bilan de la semaine 12 (`engine/bilanS12.ts`) : rien n'est
 * jugé ici.
 */

import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Visuel } from '../components/Visuel';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import { programmeParId, type FamilleId } from '../data/catalogue';
import { HABILLAGE } from '../data/famillesVisuel';
import { TEXTES_FIN_DE_CYCLE as T } from '../data/finDeCycle';
import type { VisuelNom } from '../data/visuels';
import { lireFinDeCycle } from '../db/finDeCycle';
import { bilanS12, type BilanS12 } from '../engine/bilanS12';
import {
  avantApres,
  axesAmelioration,
  chiffresDuCycle,
  dureeBouclee,
  phraseDates,
  tonnageEcrit,
  type ChiffresDuCycle,
} from '../engine/finDeCycle';
import { moduleDuCycle } from '../programmes/registre';
import { uniteParDefaut } from '../state/recordsSeance';
import commun from './Screens.module.css';
import styles from './FinDeCycle.module.css';

/** Le seul programme qui a un combine initial et final, donc des cibles. */
const PROGRAMME_POWER = 'power12';

/** Les écrans du programme que « Et maintenant » sait ouvrir. */
export type EcranDuProgramme = 'combine' | 'progress';

export interface VueFinDeCycleProps {
  nom: string;
  photo?: VisuelNom;
  /** Durée du programme, en semaines. */
  semaines: number;
  debut: string;
  fin: string;
  chiffres: ChiffresDuCycle;
  /** `undefined` : programme sans combine (MASS, importés). `null` : POWER sans mesure S12. */
  bilan?: BilanS12 | null;
  /** Ce cycle est le programme affiché. */
  actif: boolean;
  /** Le programme a un onglet Progrès. */
  aUnProgres: boolean;
  onProchainProgramme: () => void;
  onMesExercices: () => void;
  onEcranDuProgramme: (ecran: EcranDuProgramme) => void;
}

/** Le rendu, sur des données déjà lues : testable sans base. */
export function VueFinDeCycle(p: VueFinDeCycleProps) {
  const dates = phraseDates(p.debut, p.fin);
  const tonnage = tonnageEcrit(p.chiffres.tonnageKg);
  const power = p.bilan !== undefined;
  const bilan = p.bilan ?? null;
  const perfs = bilan === null ? null : avantApres(bilan);
  const axes = bilan === null ? [] : axesAmelioration(bilan);
  const partage = bilan !== null;
  const ouvreLeProgramme = partage || p.aUnProgres;

  return (
    <div className={styles.ecran} data-fin-de-cycle>
      <header className={styles.hero}>
        {p.photo !== undefined && (
          <span className={styles.heroPhoto} aria-hidden="true">
            <Visuel nom={p.photo} sizes="100vw" prioritaire />
          </span>
        )}
        <span className={styles.heroVoile} aria-hidden="true" />
        <div className={styles.heroTexte}>
          <span className={styles.pastille}>
            <Icon name="check" size="13px" />
            {T.pastille}
          </span>
          <h1 className={styles.grand}>
            <span>{T.bravo}</span>
            <span>{dureeBouclee(p.semaines)}</span>
          </h1>
          <p className={styles.nomCycle}>{p.nom}</p>
        </div>
      </header>

      <div className={styles.corps}>
        <p className={styles.intro} data-intro>
          {dates !== null && <>{dates} </>}
          {T.suite}
        </p>

        {/* ------------------------------------------------- §4.2 chiffres -- */}
        <h2 className={styles.rubrique}>{T.rubriqueChiffres}</h2>
        <ul className={styles.tuiles} data-chiffres>
          <li className={styles.tuile} data-tuile="seances">
            <b className="tnum">
              {p.chiffres.faites}
              <small> / {p.chiffres.prevues}</small>
            </b>
            <span>{T.seancesFaites}</span>
          </li>
          <li className={styles.tuile} data-tuile="records">
            <b className="tnum">{p.chiffres.records}</b>
            <span>{p.chiffres.records === 1 ? T.recordBattu : T.recordsBattus}</span>
          </li>
          <li className={styles.tuile} data-tuile="tonnage">
            {tonnage === null ? (
              <>
                <b>—</b>
                <span>{T.aucuneCharge}</span>
              </>
            ) : (
              <>
                <b className="tnum">
                  {tonnage.valeur}
                  <small> {tonnage.unite}</small>
                </b>
                <span>{T.soulevees}</span>
              </>
            )}
          </li>
        </ul>

        {/* ------------------------------------- §4.3 avant · après (POWER) -- */}
        {power && (
          <>
            <h2 className={styles.rubrique}>{T.rubriquePerfs}</h2>
            {perfs === null ? (
              <p className={styles.sansAxe} data-sans-s12>
                {T.sansS12}
              </p>
            ) : (
              <>
                <ul className={styles.carte} data-avant-apres>
                  {perfs.lignes.map((l) => (
                    <li key={l.id} className={styles.ligne} data-test={l.id}>
                      <div className={styles.ligneHaut}>
                        <span className={styles.test}>{l.libelle}</span>
                        {l.ecart !== null && (
                          <span className={`${styles.ecart} tnum`} data-sens={l.sens ?? 'egal'}>
                            {l.ecart}
                          </span>
                        )}
                      </div>
                      <div className={styles.ligneBas}>
                        <span className="tnum">{l.mesures}</span>
                        <span className={styles.puce} data-verdict={l.verdict ?? 'aucun'}>
                          {l.etiquette}
                        </span>
                      </div>
                      {l.barre !== null && (
                        <div className={styles.barre} aria-hidden="true">
                          <i className={styles.barreBase} style={{ width: `${l.barre.base}%` }} />
                          <i
                            className={styles.barreEcart}
                            data-sens={l.sens ?? 'egal'}
                            style={{ left: `${l.barre.base}%`, width: `${l.barre.ecart}%` }}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {perfs.nonMesures.length > 0 && (
                  <p className={styles.note} data-non-mesures>
                    {T.nonMesures} {perfs.nonMesures.join(', ')}.
                  </p>
                )}
                <p className={styles.note}>{T.repere}</p>
                <p className={styles.note}>{TEXTES_BILAN_S12.limite}</p>
              </>
            )}
          </>
        )}

        {/* -------------------------------- §4.4 axe d'amélioration (POWER) -- */}
        {bilan !== null && (
          <>
            <h2 className={styles.rubrique} data-rubrique-axe>
              {axes.length > 1 ? T.rubriqueAxes : T.rubriqueAxe}
            </h2>
            {!bilan.aDesVerdicts ? (
              <p className={styles.sansAxe}>{TEXTES_BILAN_S12.sansVerdict}</p>
            ) : axes.length === 0 ? (
              <p className={styles.sansAxe}>{TEXTES_BILAN_S12.aucunRetard}</p>
            ) : (
              axes.map((a) => (
                <section key={a.qualite} className={styles.axe} data-axe>
                  <p className={styles.axeEtiquette}>{TEXTES_BILAN_S12.retard}</p>
                  <h3 className={styles.axeQualite}>{a.qualite}</h3>
                  {a.tests.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </section>
              ))
            )}
            {bilan.constats.map((c) => (
              <p key={c} className={styles.constat} data-constat>
                {c}
              </p>
            ))}
          </>
        )}

        {/* ----------------------------------------------------- §4.5 suite -- */}
        <h2 className={styles.rubrique}>{T.rubriqueSuite}</h2>
        <button
          type="button"
          className={`${commun.primary} ${styles.principal}`}
          data-suite="programme"
          onClick={p.onProchainProgramme}
        >
          {T.prochainProgramme}
        </button>
        {partage && (
          <button
            type="button"
            className={styles.lien}
            data-suite="partager"
            onClick={() => p.onEcranDuProgramme('combine')}
          >
            {T.partager}
            <Icon name="arrow-right" size="18px" />
          </button>
        )}
        {power && (
          <button
            type="button"
            className={styles.lien}
            data-suite="exercices"
            onClick={p.onMesExercices}
          >
            {T.mesExercices}
            <Icon name="arrow-right" size="18px" />
          </button>
        )}
        {p.aUnProgres && (
          <button
            type="button"
            className={styles.lien}
            data-suite="progres"
            onClick={() => p.onEcranDuProgramme('progress')}
          >
            {T.toutMonProgres}
            <Icon name="arrow-right" size="18px" />
          </button>
        )}
        {!p.actif && ouvreLeProgramme && (
          <p className={styles.note} data-autre-programme>
            {T.autreProgramme}
          </p>
        )}
      </div>
    </div>
  );
}

type Etat =
  | 'lecture'
  | null
  | (Omit<VueFinDeCycleProps, `on${string}`> & { famille: FamilleId | null });

export function FinDeCycleScreen({
  cycleId,
  onCatalogue,
  onMesExercices,
  onEcranDuProgramme,
  onAccueil,
}: {
  cycleId: number;
  onCatalogue: (famille: FamilleId | null) => void;
  onMesExercices: () => void;
  /** Ouvre un écran DU programme : ce cycle redevient le programme affiché. */
  onEcranDuProgramme: (cycleId: number, ecran: EcranDuProgramme) => void;
  onAccueil: () => void;
}) {
  const [etat, setEtat] = useState<Etat>('lecture');

  useEffect(() => {
    let vivant = true;
    void (async () => {
      const d = await lireFinDeCycle(cycleId).catch(() => null);
      if (!vivant) return;
      if (d === null) {
        setEtat(null);
        return;
      }
      const module = moduleDuCycle(d.cycle);
      const def = programmeParId(d.cycle.programmeId);
      const famille = def?.familleId ?? null;
      const photo = famille === null ? undefined : HABILLAGE[famille]?.photo;
      const mesures = (phase: 'initial' | 'final') =>
        d.combines.find((r) => r.phase === phase)?.metrics ?? null;
      setEtat({
        nom: def?.nom ?? d.cycle.programmeId,
        ...(photo !== undefined ? { photo } : {}),
        semaines: module.dureeSemaines,
        debut: d.cycle.startDate,
        fin: d.cycle.endedAt,
        chiffres: chiffresDuCycle({
          prog: module,
          cycleId,
          seances: d.seances,
          series: d.series,
          toutes: d.toutes,
          uniteParDefaut,
        }),
        ...(d.cycle.programmeId === PROGRAMME_POWER
          ? { bilan: bilanS12(mesures('initial'), mesures('final')) }
          : {}),
        actif: d.actif,
        aUnProgres: module.onglets.some((o) => o.route === 'progress'),
        famille,
      });
    })();
    return () => {
      vivant = false;
    };
  }, [cycleId]);

  if (etat === 'lecture') return <p className={styles.attente}>Lecture de tes données…</p>;
  if (etat === null) {
    return (
      <section className={commun.card} data-fin-introuvable>
        <h1 className={commun.cardTitle}>{T.introuvable}</h1>
        <button type="button" className={commun.secondary} onClick={onAccueil}>
          Revenir à l’accueil
        </button>
      </section>
    );
  }
  const { famille, ...vue } = etat;
  return (
    <VueFinDeCycle
      {...vue}
      onProchainProgramme={() => onCatalogue(famille)}
      onMesExercices={onMesExercices}
      onEcranDuProgramme={(ecran) => onEcranDuProgramme(cycleId, ecran)}
    />
  );
}
