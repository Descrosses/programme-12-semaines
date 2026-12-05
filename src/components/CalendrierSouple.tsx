/**
 * Le calendrier souple à l'écran (`regles-calendrier-souple.md`) :
 * - `CarteReprise` : « Tu reprends ? » en tête d'Aujourd'hui (§3), ou
 *   l'annonce d'une pause en cours ;
 * - `SeancesEnRetard` : « En retard cette semaine » (§2) ;
 * - `PausesDuCycle` : la liste des pauses dans Réglages (§4).
 *
 * Chaque bloc a son RENDU à part (`Bloc…`, `Liste…`), sur des données déjà
 * lues : c'est lui que les tests affichent. Rien ne glisse seul : la carte
 * constate, propose, et n'écrit qu'au bouton.
 */
import { useEffect, useState } from 'react';
import { TEXTES_CALENDRIER as T, nomSeance } from '../data/calendrierSouple';
import type { DayIndex, WeekIndex } from '../data/types';
import {
  calendrierDuCycle,
  continuerAuCalendrier,
  marquerNonFaite,
  reprendreOuJEnEtais,
  retirerDernierePause,
} from '../db/calendrierSouple';
import {
  currentWeek,
  humanDate,
  type PauseCalendrier,
  type ScheduledSession,
} from '../engine/calendar';
import {
  pauseEnCours,
  pauseRetirable,
  repriseProposee,
  seancesEnRetard,
  type Reprise,
} from '../engine/calendrierSouple';
import { EMPTY_CONTEXT } from '../engine/types';
import styles from './CalendrierSouple.module.css';

const aujourdhui = () => new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------- « Tu reprends ? » */

export function BlocReprise({
  reprise: r,
  todayIso,
  occupe = false,
  onReprendre,
  onContinuer,
}: {
  reprise: Reprise;
  todayIso: string;
  occupe?: boolean;
  onReprendre: () => void;
  onContinuer: () => void;
}) {
  const n = r.passees.length;
  const suite =
    r.auCalendrier === null
      ? T.continuerFini
      : r.auCalendrier.date === todayIso
        ? T.continuerAujourdhui(r.auCalendrier.week)
        : T.continuerPlusTard(r.auCalendrier.week, humanDate(r.auCalendrier.date));
  return (
    <section className={styles.carte} aria-labelledby="reprise-titre" data-reprise>
      <h2 id="reprise-titre" className={styles.titre}>
        {T.repriseTitre}
      </h2>
      {/* Le constat AVANT la proposition. */}
      <p>
        {r.derniere === null ? T.aucuneCommencee : T.derniere(nomSeance(r.derniere))} {T.passees(n)}
      </p>
      <div className={styles.choix}>
        <button
          type="button"
          className={styles.bouton}
          data-premier
          disabled={occupe}
          onClick={onReprendre}
        >
          <b>{T.reprendre}</b>
          <span>
            {T.reprendreDetail(
              nomSeance(r.seance),
              humanDate(r.nouvelleDate),
              humanDate(r.finAvant),
              humanDate(r.finApres),
            )}
          </span>
        </button>
        <button type="button" className={styles.bouton} disabled={occupe} onClick={onContinuer}>
          <b>{T.continuer}</b>
          <span>
            {suite} {T.marquees(n)}
          </span>
        </button>
      </div>
      {r.prudence && (
        <div className={styles.prudence} data-prudence>
          <p>{T.prudence(r.semaines)}</p>
          <a className={styles.lien} href="#/parcours">
            {T.recommencer}
          </a>
        </div>
      )}
    </section>
  );
}

/** Pendant une pause posée : la date de reprise, et où la retirer. */
export function BlocPauseEnCours({ reprise }: { reprise: ScheduledSession }) {
  return (
    <section className={styles.carte} data-pause-en-cours>
      <h2 className={styles.titre}>{T.pauseEnCours(humanDate(reprise.date))}</h2>
      <p>
        {nomSeance(reprise)}. {T.pauseEnCoursDetail}
      </p>
    </section>
  );
}

/**
 * En tête d'Aujourd'hui. `onChange` : une pause posée ou des séances
 * marquées changent la séance du jour — l'écran se recharge.
 */
export function CarteReprise({ onChange }: { onChange: () => void }) {
  const [etat, setEtat] = useState<{
    reprise: Reprise | null;
    enCours: ScheduledSession | null;
  } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [version, setVersion] = useState(0);
  const todayIso = aujourdhui();

  useEffect(() => {
    void (async () => {
      const c = await calendrierDuCycle();
      if (c === null) return setEtat({ reprise: null, enCours: null });
      setEtat({
        reprise: repriseProposee(c.planifiees, todayIso, c.etat),
        enCours: pauseEnCours(c.planifiees, c.pauses, todayIso)?.reprise ?? null,
      });
    })();
  }, [version, todayIso]);

  if (etat === null) return null;

  const agir = (geste: (iso: string) => Promise<unknown>) => () => {
    setOccupe(true);
    void geste(todayIso).finally(() => {
      setOccupe(false);
      setVersion((v) => v + 1);
      onChange();
    });
  };

  if (etat.reprise !== null) {
    return (
      <BlocReprise
        reprise={etat.reprise}
        todayIso={todayIso}
        occupe={occupe}
        onReprendre={agir(reprendreOuJEnEtais)}
        onContinuer={agir(continuerAuCalendrier)}
      />
    );
  }
  return etat.enCours === null ? null : <BlocPauseEnCours reprise={etat.enCours} />;
}

/* ------------------------------------------- « En retard cette semaine » */

export interface LigneEnRetard {
  seance: ScheduledSession;
  /** Le nom de la séance, tel que le programme l'écrit ; vide s'il n'en a pas. */
  titre: string;
}

export function ListeEnRetard({
  lignes,
  onOpen,
  onNonFaite,
}: {
  lignes: readonly LigneEnRetard[];
  onOpen: (s: ScheduledSession) => void;
  onNonFaite: (s: ScheduledSession) => void;
}) {
  if (lignes.length === 0) return null;
  return (
    <section className={styles.retard} aria-labelledby="retard-titre" data-en-retard>
      <h2 id="retard-titre" className={styles.retardTitre}>
        {T.retardTitre}
      </h2>
      <ul className={styles.retardListe}>
        {lignes.map(({ seance, titre }) => (
          <li key={`${String(seance.week)}-${String(seance.day)}`}>
            <span className={styles.retardNom}>
              <b>{seance.label}</b>
              {titre}
            </span>
            <button
              type="button"
              className={styles.retardGeste}
              data-premier
              onClick={() => onOpen(seance)}
            >
              {T.retardOuvrir}
              <span className="visually-hidden"> la séance du {seance.label}</span>
            </button>
            <button type="button" className={styles.retardGeste} onClick={() => onNonFaite(seance)}>
              {T.retardNonFaite}
              <span className="visually-hidden"> : la séance du {seance.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Sous la séance du jour. La liste ne range rien : elle lit, et ouvre. */
export function SeancesEnRetard({
  onOpen,
  version = 0,
}: {
  onOpen: (week: WeekIndex, day: DayIndex) => void;
  /** Change quand l'écran au-dessus a écrit : la liste se relit. */
  version?: number;
}) {
  const [lignes, setLignes] = useState<LigneEnRetard[]>([]);
  const [relu, setRelu] = useState(0);
  const todayIso = aujourdhui();

  useEffect(() => {
    void (async () => {
      const c = await calendrierDuCycle();
      if (c === null) return setLignes([]);
      const semaine = currentWeek(c.cycle.startDate, todayIso, c.programme, c.pauses);
      setLignes(
        seancesEnRetard(c.planifiees, todayIso, semaine, c.etat).map((seance) => ({
          seance,
          titre:
            c.programme.getSession(seance.week as WeekIndex, seance.day, {
              ...EMPTY_CONTEXT,
              ...(c.cycle.massForce === undefined ? {} : { choixCycle: c.cycle.massForce.choix }),
            })?.title ?? '',
        })),
      );
    })();
  }, [version, relu, todayIso]);

  return (
    <ListeEnRetard
      lignes={lignes}
      onOpen={(s) => onOpen(s.week as WeekIndex, s.day)}
      onNonFaite={(s) => void marquerNonFaite(s).then(() => setRelu((v) => v + 1))}
    />
  );
}

/* ------------------------------------------------- les pauses, Réglages */

export function ListePauses({
  pauses,
  retirable,
  onRetirer,
}: {
  pauses: readonly PauseCalendrier[];
  retirable: PauseCalendrier | null;
  onRetirer: () => void;
}) {
  if (pauses.length === 0) return null;
  return (
    <ul className={styles.pauses} data-pauses>
      {pauses.map((p, i) => (
        <li key={`${String(p.semaine)}-${String(p.jour)}-${String(i)}`}>
          <span>
            {T.pauseAvant(p.semaines, nomSeance({ week: p.semaine, day: p.jour }))}
            {p === pauses[pauses.length - 1] && retirable === null && <small>{T.pauseFigee}</small>}
          </span>
          {p === retirable && (
            <button type="button" className={styles.retardGeste} onClick={onRetirer}>
              {T.retirer}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Sous la date de début, dans Réglages. `onChange` : les dates ont bougé. */
export function PausesDuCycle({ onChange }: { onChange: () => void }) {
  const [etat, setEtat] = useState<{
    pauses: readonly PauseCalendrier[];
    retirable: PauseCalendrier | null;
  } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    void (async () => {
      const c = await calendrierDuCycle();
      setEtat(
        c === null ? null : { pauses: c.pauses, retirable: pauseRetirable(c.pauses, c.etat) },
      );
    })();
  }, [version]);

  if (etat === null) return null;
  return (
    <ListePauses
      pauses={etat.pauses}
      retirable={etat.retirable}
      onRetirer={() =>
        void retirerDernierePause().then(() => {
          setVersion((v) => v + 1);
          onChange();
        })
      }
    />
  );
}

/** La ligne « Pause de 3 semaines » de l'écran Semaine. */
export function LignePause({ semaines }: { semaines: number }) {
  return (
    <p className={styles.pauseSemaine} data-pause-semaine>
      {T.pause(semaines)}
    </p>
  );
}
