import { useState } from 'react';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';
import { Stepper, stepValue } from '../components/Stepper';
import { humanDate } from '../engine/calendar';
import { poseMaximum } from '../engine/maxima';
import { prochainLundi } from '../engine/premierLancement';
import { saveSettings } from '../db/repo';
import type { ModuleProgramme } from '../programmes/types';
import type { SettingsRow } from '../db/db';
import styles from './Screens.module.css';
import local from './Onboarding.module.css';

/**
 * « Deux réglages » — l'écran qui précède la première séance
 * (`regles-premier-lancement.md` §6, VALIDÉ le 4 décembre).
 *
 * Il remplace le parcours en trois étapes : la date de début vide et
 * obligatoire arrêtait un nouvel utilisateur dès le premier écran.
 *
 *   1. « Je commence le » — PRÉ-REMPLI au prochain lundi (aujourd'hui si on
 *      est lundi). Toucher la date ouvre le calendrier.
 *   2. « Mes charges maximales » (POWER seulement) — « Je les mesurerai la
 *      première semaine » choisi par défaut ; « Je les connais déjà » ouvre
 *      les champs.
 *
 * Le poids de corps, la référence de saut et l'objectif de poids ne sont plus
 * demandés ici : ils restent dans Réglages.
 *
 * ── Ce que l'écran ne fait jamais ──────────────────────────────────────────
 *
 * Il ne propose aucune PERFORMANCE. Pas de 1RM « typique » : un champ laissé
 * vide reste vide, et l'application dira « à mesurer » plutôt que d'inventer
 * un chiffre. La date, elle, n'est pas une performance : la proposer évite un
 * champ vide, et elle se change d'un toucher.
 *
 * ── Pourquoi la date n'est enregistrée qu'à la fin ─────────────────────────
 *
 * La date proposée n'est pas un choix tant que « C'est parti » n'est pas
 * touché : fermer l'appli sur cet écran ne doit pas dater le programme à la
 * place de la personne. Et l'enregistrer remonterait l'écran Aujourd'hui, qui
 * ferait disparaître celui-ci.
 */

/** Les cinq maxima que le combine mesure, dans l'ordre où il les teste. */
const MAXIMA = [
  { id: 'back-squat', label: 'Back Squat' },
  { id: 'weighted-pullup', label: 'Tractions lestées' },
  { id: 'push-press', label: 'Push Press' },
  { id: 'deadlift', label: 'Deadlift' },
  { id: 'bench-press', label: 'Bench Press' },
] as const;

export function OnboardingScreen({
  /** Les réglages actuels — vides au premier lancement. */
  row,
  /** Le programme du cycle : c'est lui qui dit quels réglages ont un sens. */
  programme,
  /** Appelé une seule fois, à la sortie. */
  onFini,
}: {
  row: SettingsRow;
  programme: ModuleProgramme;
  onFini: () => void;
}) {
  /*
   * Les maxima sont ceux de POWER 12 : ils pilotent SON tableau
   * (`settings.oneRM`). Un programme qui ne s'en sert pas (`reglages.force`
   * à `false` : MASS FORCE, MASS CONGESTION) ne pose que la date. Lui montrer
   * les maxima de POWER, c'était afficher le combine d'un autre programme —
   * et proposer d'effacer ces maxima d'un geste.
   */
  const avecMaxima = programme.reglages.force;
  /* POWER commence par son combine (semaine 0) ; les autres, par la semaine 1. */
  const combineInitial = programme.semaines.includes(0);
  /** Copie locale : les maxima s'enregistrent à chaque geste. */
  const [reglages, setReglages] = useState<SettingsRow>(row);
  /** La date affichée : celle déjà posée, sinon le prochain lundi, PROPOSÉ. */
  const [date, setDate] = useState(() => row.startDate || prochainLundi(isoDuJour()));
  const proposee = row.startDate === '' && date === prochainLundi(isoDuJour());
  /*
   * « Je les mesurerai la première semaine » par défaut. Des maxima déjà en
   * base (un cycle recommencé les garde) ouvrent les champs : les cacher les
   * laisserait piloter les charges en silence.
   */
  const [connaitMaxima, setConnaitMaxima] = useState(() => Object.keys(row.oneRM).length > 0);

  async function enregistre(patch: Partial<SettingsRow>) {
    setReglages(await saveSettings(patch));
  }

  function majMaxima(id: string, valeur: number | null) {
    return enregistre({ oneRM: poseMaximum(reglages.oneRM, id, valeur) });
  }

  const dateOk = date !== '';

  return (
    <div className={styles.screen} data-deux-reglages>
      <ScreenHeader
        eyebrow="Avant de commencer"
        title={avecMaxima ? 'Deux réglages' : 'Un réglage'}
        subtitle="Tu peux tout changer plus tard dans Réglages"
        /* Le stade est une photo de POWER (football américain) : seul POWER
           la montre. MASS garde son en-tête sans photo. */
        visuel={avecMaxima ? 'stade' : undefined}
        prioritaire
      />

      <section className={styles.card}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="accueil-date">
            Je commence le
          </label>
          <input
            id="accueil-date"
            className={styles.input}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {dateOk && (
            <p className={local.dateLue} data-date-lue>
              {humanDate(date)}
            </p>
          )}
          <p className={styles.fieldHint}>
            {proposee && 'Proposé : le prochain lundi. Touche la date pour la changer. '}
            {combineInitial
              ? 'C’est le lundi du combine initial : six jours de tests pour mesurer ton point de départ, puis la semaine 1 démarre le lundi suivant.'
              : 'C’est le lundi de la semaine 1 : la première séance tombe ce jour-là.'}
          </p>
        </div>
      </section>

      {avecMaxima && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Mes charges maximales</h2>
          <div className={local.choix}>
            <button
              type="button"
              className={`${local.option} ${!connaitMaxima ? local.optionOn : ''}`}
              onClick={() => {
                setConnaitMaxima(false);
                // Dire « je les mesurerai » après avoir saisi quelque chose
                // doit effacer ce quelque chose : sinon des maxima restent
                // en base, invisibles, et pilotent les charges en silence.
                if (Object.keys(reglages.oneRM).length > 0) void enregistre({ oneRM: {} });
              }}
              aria-pressed={!connaitMaxima}
            >
              <span className={local.optionTitre}>
                <span className={local.coche}>
                  {!connaitMaxima && <Icon name="check" size="18px" />}
                </span>
                Je les mesurerai la première semaine
              </span>
              <span className={local.optionNote}>
                Le combine initial sert à ça. Sans estimation, ses paliers s’affichent en
                pourcentages.
              </span>
            </button>
            <button
              type="button"
              className={`${local.option} ${connaitMaxima ? local.optionOn : ''}`}
              onClick={() => setConnaitMaxima(true)}
              aria-pressed={connaitMaxima}
            >
              <span className={local.optionTitre}>
                <span className={local.coche}>
                  {connaitMaxima && <Icon name="check" size="18px" />}
                </span>
                Je les connais déjà
              </span>
              <span className={local.optionNote}>
                Même approximatifs : ils servent à calculer les paliers du combine en kilos, et tes
                vraies mesures les remplaceront.
              </span>
            </button>
          </div>

          {connaitMaxima && (
            <>
              <p className={styles.cardSub}>
                En kilos, barre comprise. Pour les tractions lestées, le <b>lest seul</b>. Laisse
                vide ce que tu ne sais pas estimer. Appuie sur la valeur pour la taper au clavier.
              </p>
              {MAXIMA.map((m) => (
                <div key={m.id} className={styles.field}>
                  <Stepper
                    label={m.label}
                    value={reglages.oneRM[m.id] ?? null}
                    step={2.5}
                    min={0}
                    max={300}
                    unit="kg"
                    emptyLabel="à mesurer"
                    onStep={(d) =>
                      void majMaxima(m.id, stepValue(reglages.oneRM[m.id] ?? null, d, 0, 300))
                    }
                    onCommit={(v) => void majMaxima(m.id, v)}
                  />
                </div>
              ))}
            </>
          )}
        </section>
      )}

      <div className={local.pied}>
        <button
          type="button"
          className={styles.primary}
          disabled={!dateOk}
          onClick={() => void saveSettings({ startDate: date }).then(onFini)}
        >
          C’est parti
        </button>
        <p className={local.compteur}>
          {dateOk
            ? 'Poids de corps et autres mesures : plus tard, dans Réglages.'
            : 'Sans cette date, aucune séance ne peut être datée.'}
        </p>
      </div>
    </div>
  );
}

const isoDuJour = () => new Date().toISOString().slice(0, 10);
