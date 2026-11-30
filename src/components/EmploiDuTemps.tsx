/**
 * « Ton emploi du temps alimentaire » — la frise de 24 h (§1 de
 * `regles-repas-automatiques.md`, VALIDÉ le 30 novembre).
 *
 * La personne pose ses cinq repères en touchant la frise, dans l'ordre (lever,
 * petit-déjeuner, déjeuner, dîner, coucher), puis les règle au quart d'heure.
 * L'appli place les collations, dit pourquoi, et la personne peut les
 * déplacer ou les retirer. Rien ne s'enregistre avant « Valider ».
 */

import { useState, type PointerEvent } from 'react';
import { HORAIRES, type NombreRepas } from '../data/reglesRepasAutomatiques';
import { REPAS_JOURNEE, type RepasId } from '../data/planPerso';
import {
  deplacer,
  heureFr,
  heuresDesRepas,
  longsTrous,
  nombreDeRepasDe,
  proposerEmploiDuTemps,
  reperesValides,
  retirerCollation,
  type Collation,
  type EmploiDuTemps,
  type Reperes,
} from '../engine/emploiDuTemps';
import styles from './EmploiDuTemps.module.css';

const REPERES: readonly { id: keyof Reperes; nom: string }[] = [
  { id: 'lever', nom: 'Lever' },
  { id: 'pdej', nom: 'Petit-déjeuner' },
  { id: 'dejeuner', nom: 'Déjeuner' },
  { id: 'diner', nom: 'Dîner' },
  { id: 'coucher', nom: 'Coucher' },
];

const POURQUOI: Readonly<Record<Collation, string>> = {
  collation1: '2 h 30 après ton petit-déjeuner : ton matin dure assez pour une collation.',
  collation2: '2 h 30 après ton déjeuner, à 1 h 30 au moins de ton dîner.',
  collation3: '2 h 30 après ton dîner, à 2 h au moins de ton coucher.',
};

const nomDe = (id: RepasId) => REPAS_JOURNEE.find((r) => r.id === id)?.nom ?? id;
const arrondir = (m: number) => Math.round(m / HORAIRES.pas) * HORAIRES.pas;
const pct = (m: number) => `${(m / 1440) * 100}%`;

export function EmploiDuTempsCarte({
  initial,
  nombreMax,
  onValider,
  enregistre = false,
}: {
  initial: EmploiDuTemps | null;
  /** Le nombre de repas que la cible tient (§1, « Cible minimale »). */
  nombreMax: NombreRepas;
  onValider: (e: EmploiDuTemps) => void;
  /** L'emploi du temps affiché est déjà celui enregistré. */
  enregistre?: boolean;
}) {
  const [reperes, setReperes] = useState<Partial<Reperes>>(initial ?? {});
  const [collations, setCollations] = useState<EmploiDuTemps['collations'] | null>(
    initial?.collations ?? null,
  );
  const [modifie, setModifie] = useState(false);

  const aPoser = REPERES.find((r) => reperes[r.id] === undefined);
  const complets = aPoser === undefined ? (reperes as Reperes) : null;
  const valides = complets !== null && reperesValides(complets);
  const emploi: EmploiDuTemps | null =
    complets === null || !valides
      ? null
      : collations === null
        ? proposerEmploiDuTemps(complets, nombreMax)
        : { ...complets, collations };

  function poser(id: keyof Reperes, minutes: number) {
    setReperes((r) => ({ ...r, [id]: Math.min(1440, Math.max(0, arrondir(minutes))) }));
    setCollations(null); // un repère bougé : l'appli repropose ses collations
    setModifie(true);
  }

  function toucherFrise(e: PointerEvent<HTMLDivElement>) {
    if (aPoser === undefined) return;
    const box = e.currentTarget.getBoundingClientRect();
    poser(aPoser.id, ((e.clientX - box.left) / box.width) * 1440);
  }

  function changer(suivant: EmploiDuTemps) {
    setCollations(suivant.collations);
    setReperes({
      lever: suivant.lever,
      pdej: suivant.pdej,
      dejeuner: suivant.dejeuner,
      diner: suivant.diner,
      coucher: suivant.coucher,
    });
    setModifie(true);
  }

  const heures = emploi === null ? {} : heuresDesRepas(emploi);
  const trous = emploi === null ? [] : longsTrous(emploi);

  return (
    <section className={styles.carte} aria-label="Ton emploi du temps alimentaire">
      <h2 className={styles.titre}>Ton emploi du temps alimentaire</h2>
      <p className={styles.texte}>
        {aPoser !== undefined
          ? `Touche la frise pour poser ton ${aPoser.nom.toLowerCase()}. Tu régleras au quart d’heure ensuite.`
          : 'MAJK place tes collations : déplace-les ou retire-les si elles ne te vont pas.'}
      </p>

      <div
        className={styles.frise}
        onPointerUp={toucherFrise}
        role="presentation"
        data-a-poser={aPoser?.id ?? ''}
      >
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
          <span
            key={h}
            className={styles.graduation}
            data-bord={h === 0 ? 'debut' : h === 24 ? 'fin' : undefined}
            style={{ left: pct(h * 60) }}
          >
            {h} h
          </span>
        ))}
        {REPERES.map((r) =>
          reperes[r.id] === undefined ? null : (
            <span
              key={r.id}
              className={`${styles.marque} ${r.id === 'lever' || r.id === 'coucher' ? styles.marqueJour : ''}`}
              style={{ left: pct(reperes[r.id]!) }}
              title={`${r.nom} · ${heureFr(reperes[r.id]!)}`}
            />
          ),
        )}
        {emploi &&
          (Object.entries(emploi.collations) as [Collation, number][]).map(([id, m]) => (
            <span
              key={id}
              className={`${styles.marque} ${styles.marqueCollation}`}
              style={{ left: pct(m) }}
              title={`${nomDe(id)} · ${heureFr(m)}`}
            />
          ))}
      </div>

      <ul className={styles.liste}>
        {REPERES.map((r) => {
          const m = reperes[r.id];
          if (m === undefined) return null;
          return (
            <li key={r.id} className={styles.ligne}>
              <span className={styles.nom}>{r.nom}</span>
              <span className={`${styles.heure} tnum`}>{heureFr(m)}</span>
              <button
                type="button"
                className={styles.pas}
                aria-label={`${r.nom} : 15 min plus tôt`}
                onClick={() => poser(r.id, m - HORAIRES.pas)}
              >
                −
              </button>
              <button
                type="button"
                className={styles.pas}
                aria-label={`${r.nom} : 15 min plus tard`}
                onClick={() => poser(r.id, m + HORAIRES.pas)}
              >
                +
              </button>
            </li>
          );
        })}
      </ul>

      {complets !== null && !valides && (
        <p className={styles.alerte} role="status">
          Remets tes repères dans l’ordre de ta journée, avec 1 h 30 au moins entre deux repas.
        </p>
      )}

      {emploi !== null && (
        <>
          <h3 className={styles.sousTitre}>Tes collations</h3>
          <ul className={styles.liste}>
            {(Object.entries(emploi.collations) as [Collation, number][])
              .sort((a, b) => a[1] - b[1])
              .map(([id, m]) => (
                <li key={id} className={styles.ligne} data-collation={id}>
                  <span className={styles.nom}>
                    {nomDe(id)}
                    <small>{POURQUOI[id]}</small>
                  </span>
                  <span className={`${styles.heure} tnum`}>{heureFr(m)}</span>
                  <button
                    type="button"
                    className={styles.pas}
                    aria-label={`${nomDe(id)} : 15 min plus tôt`}
                    onClick={() => changer(deplacer(emploi, id, -1))}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className={styles.pas}
                    aria-label={`${nomDe(id)} : 15 min plus tard`}
                    onClick={() => changer(deplacer(emploi, id, 1))}
                  >
                    +
                  </button>
                  {id !== 'collation2' && (
                    <button
                      type="button"
                      className={styles.retirer}
                      onClick={() => changer(retirerCollation(emploi, id))}
                    >
                      Retirer
                    </button>
                  )}
                </li>
              ))}
          </ul>
          {trous.map((t) => (
            <p key={t.de} className={styles.note}>
              Un long trou entre {nomDe(t.de).toLowerCase()} et {nomDe(t.a).toLowerCase()} (
              {heureFr(heures[t.de]!)} → {heureFr(heures[t.a]!)}) : une collation ici ? C’est toi
              qui vois.
            </p>
          ))}
          <p className={styles.texte}>
            <b>{nombreDeRepasDe(emploi)} repas par jour.</b> Ta semaine sera composée sur ces
            heures.
          </p>
          {enregistre && !modifie ? (
            <p className={styles.fait} role="status">
              ✓ Ton emploi du temps est enregistré.
            </p>
          ) : (
            <button
              type="button"
              className={styles.bouton}
              onClick={() => {
                onValider(emploi);
                setModifie(false);
              }}
            >
              Valider mon emploi du temps
            </button>
          )}
        </>
      )}
    </section>
  );
}
