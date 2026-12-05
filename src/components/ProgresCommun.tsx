/**
 * Le Progrès commun à tous les programmes (`regles-progres.md` §4, VALIDÉ le
 * 4 décembre — lot 2). Quatre blocs, dans l'ordre du .md : ma régularité,
 * mes records, un exercice, le tonnage par semaine.
 *
 * Lecture seule : rien n'est saisi ici. Aucune formule (pas de 1RM estimé, pas
 * de score), aucun jugement : un recul s'affiche tel quel.
 */
import { useEffect, useMemo, useState } from 'react';
import { BarChart, LineChart } from './Chart';
import { fr } from '../engine/format';
import { libelleRecord, type RecordSeance, type SerieProgres } from '../engine/progres';
import {
  exerciceParDefaut,
  historiqueExercice,
  recordsParExercice,
  type UniteCourbe,
} from '../engine/progresCommun';
import type { ModuleProgramme } from '../programmes/types';
import { chargerProgresCommun, type DonneesProgres } from '../state/progresCommun';
import { estTest1RM, uniteParDefaut } from '../state/recordsSeance';
import styles from './ProgresCommun.module.css';

/** §4.2 — « les 10 derniers ». */
export const RECORDS_AFFICHES = 10;

const jour = (ms: number) =>
  new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

/** « 100 kg × 5 », « 12 reps », « 248 cm », « 1,78 s ». */
function serieEnMots(s: SerieProgres, unite: UniteCourbe): string {
  if (unite === 'cm' || unite === 's') return `${fr(s.measureValue ?? 0)} ${unite}`;
  const reps = s.actualReps ?? 0;
  const kg = s.actualKg ?? 0;
  return kg > 0 ? `${fr(kg)} kg × ${fr(reps)}` : `${fr(reps)} rep${reps > 1 ? 's' : ''}`;
}

export function ProgresCommun({ programme }: { programme: ModuleProgramme }) {
  const [donnees, setDonnees] = useState<DonneesProgres | null>(null);
  useEffect(() => {
    let vivant = true;
    void chargerProgresCommun(programme).then((d) => {
      if (vivant) setDonnees(d);
    });
    return () => {
      vivant = false;
    };
  }, [programme]);

  if (donnees === null) return <p className={styles.attente}>Chargement…</p>;
  return <BlocsProgres donnees={donnees} />;
}

/** Les quatre blocs, sur des données déjà lues (c'est lui que le test rend). */
export function BlocsProgres({ donnees }: { donnees: DonneesProgres }) {
  const { regularite, records, suivis, toutes, tonnage, nom } = donnees;
  const [toutVoir, setToutVoir] = useState(false);
  const [choisi, setChoisi] = useState<string | null>(null);
  const exerciceId = choisi ?? exerciceParDefaut(suivis);
  const historique = useMemo(
    () => (exerciceId === null ? null : historiqueExercice(toutes, exerciceId, uniteParDefaut)),
    [toutes, exerciceId],
  );

  const phrase = (r: RecordSeance) => libelleRecord(r, { test1RM: estTest1RM(r.exerciseId) });
  const max = Math.max(1, ...regularite.semaines.map((s) => s.prevues));

  return (
    <div data-progres-commun>
      {/* ------------------------------------------------ 1. régularité -- */}
      <section className={styles.carte} aria-labelledby="progres-regularite">
        <h2 className={styles.titre} id="progres-regularite">
          Ma régularité
        </h2>
        {regularite.prevues === 0 ? (
          <p className={styles.vide}>Aucune séance prévue dans ce cycle.</p>
        ) : (
          <>
            <p className={styles.chiffre} data-regularite>
              <b>{regularite.faites}</b> séance{regularite.faites > 1 ? 's' : ''} sur{' '}
              {regularite.prevues}
            </p>
            <ol className={styles.semaines} aria-label="Séances faites par semaine">
              {regularite.semaines.map((s) => (
                <li key={s.week}>
                  <span
                    className={styles.colonne}
                    style={{ height: `${Math.round((s.prevues / max) * 100)}%` }}
                    aria-hidden="true"
                  >
                    <i style={{ height: `${Math.round((s.faites / s.prevues) * 100)}%` }} />
                  </span>
                  <span className={styles.semaineNom}>S{s.week}</span>
                  <span className={styles.horsEcran}>
                    {' '}
                    : {s.faites} sur {s.prevues}
                  </span>
                </li>
              ))}
            </ol>
            <p className={styles.note}>
              Une colonne par semaine : sa hauteur est le nombre de séances prévues, la partie
              pleine celles que tu as faites.
            </p>
          </>
        )}
      </section>

      {/* --------------------------------------------------- 2. records -- */}
      <section className={styles.carte} aria-labelledby="progres-records">
        <h2 className={styles.titre} id="progres-records">
          Mes records
        </h2>
        {records.length === 0 ? (
          <p className={styles.vide}>
            Aucun record pour l’instant. Il en faut deux séances sur un même exercice : la première
            pose le repère, la suivante peut le battre.
          </p>
        ) : toutVoir ? (
          <>
            {recordsParExercice(records).map((g) => (
              <div key={g.exerciseId} className={styles.groupe}>
                <h3>{nom(g.exerciseId)}</h3>
                <ul className={styles.records}>
                  {g.records.map((r) => (
                    <li key={`${String(r.serie.sessionId)}-${String(r.serie.doneAt)}`}>
                      <span>{phrase(r)}</span>
                      <time>{jour(r.serie.doneAt)}</time>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <button type="button" className={styles.lien} onClick={() => setToutVoir(false)}>
              Revenir aux {RECORDS_AFFICHES} derniers
            </button>
          </>
        ) : (
          <>
            <ul className={styles.records} data-derniers-records>
              {records.slice(0, RECORDS_AFFICHES).map((r) => (
                <li key={`${r.exerciseId}-${String(r.serie.doneAt)}`}>
                  <span>
                    <b>{nom(r.exerciseId)}</b>
                    {phrase(r)}
                  </span>
                  <time>{jour(r.serie.doneAt)}</time>
                </li>
              ))}
            </ul>
            {records.length > RECORDS_AFFICHES && (
              <button type="button" className={styles.lien} onClick={() => setToutVoir(true)}>
                Voir tout ({records.length})
              </button>
            )}
          </>
        )}
      </section>

      {/* ----------------------------------------------- 3. un exercice -- */}
      <section className={styles.carte} aria-labelledby="progres-exercice">
        <h2 className={styles.titre} id="progres-exercice">
          Un exercice
        </h2>
        {exerciceId === null || historique === null ? (
          <p className={styles.vide}>Tes exercices apparaîtront ici après ta première séance.</p>
        ) : (
          <>
            <label className={styles.choix}>
              <span className={styles.horsEcran}>Exercice</span>
              <select value={exerciceId} onChange={(e) => setChoisi(e.target.value)}>
                {suivis.map((e) => (
                  <option key={e.exerciseId} value={e.exerciseId}>
                    {nom(e.exerciseId)}
                  </option>
                ))}
              </select>
            </label>
            <p className={styles.note}>
              La meilleure série de chaque séance, en {LEGENDE[historique.unite]}.
            </p>
            {historique.points.length > 1 ? (
              <LineChart
                series={[
                  {
                    label: nom(exerciceId),
                    color: 'var(--accent)',
                    points: historique.points.map((p, i) => ({ x: i + 1, y: p.valeur })),
                  },
                ]}
                xLabels={etiquettes(historique.points.map((p) => jour(p.doneAt)))}
                unit={historique.unite === 'reps' ? '' : historique.unite}
              />
            ) : (
              <p className={styles.vide}>Une seule séance pour l’instant : la courbe viendra.</p>
            )}
            <ul className={styles.seances} aria-label="Séances">
              {[...historique.points].reverse().map((p) => (
                <li key={p.sessionId}>
                  <time>{jour(p.doneAt)}</time>
                  <span>{serieEnMots(p.serie, historique.unite)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* --------------------------------------------------- 4. tonnage -- */}
      <section className={styles.carte} aria-labelledby="progres-tonnage">
        <h2 className={styles.titre} id="progres-tonnage">
          Tonnage par semaine
        </h2>
        {tonnage.every((t) => t.kg === 0) ? (
          <p className={styles.vide}>Aucune série chargée dans ce cycle pour l’instant.</p>
        ) : (
          <>
            <BarChart
              bars={tonnage.map((t) => ({ label: `S${String(t.week)}`, value: t.kg }))}
              unit="kg"
            />
            <p className={styles.note}>
              Kilos × répétitions des séries chargées. Le poids du corps n’y entre pas.
            </p>
          </>
        )}
      </section>
    </div>
  );
}

const LEGENDE: Record<UniteCourbe, string> = {
  kg: 'kilos',
  reps: 'répétitions',
  cm: 'centimètres',
  s: 'secondes',
};

/** Première, médiane et dernière date sous l'axe : toutes se chevaucheraient. */
function etiquettes(dates: readonly string[]): Record<number, string> {
  const n = dates.length;
  const out: Record<number, string> = {};
  for (const i of new Set([0, Math.floor((n - 1) / 2), n - 1])) {
    const d = dates[i];
    if (d !== undefined) out[i + 1] = d;
  }
  return out;
}
