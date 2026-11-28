/**
 * « Mes exercices » — le questionnaire de fin de cycle POWER (lot 3 des
 * remplacements). Source de vérité : `regles-remplacements.md` (VALIDÉ).
 *
 * Pour chaque exercice remplaçable (§3), trois réponses : « j'aime »,
 * « neutre », « je n'aime pas ». Un « je n'aime pas » montre les remplaçants
 * du .md, et seulement eux, chacun avec sa planche. Le choix vaut pour le
 * PROCHAIN cycle POWER (il se fige sur le cycle à son démarrage, voir
 * `CycleRow.remplacementsPower`), jusqu'à ce qu'on revienne dessus.
 *
 * Le même écran s'ouvre en fin de cycle (Aujourd'hui) et depuis les
 * Réglages : on peut revenir sur un choix à tout moment.
 */

import { useEffect, useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { EXERCISES } from '../data/exercises';
import { REMPLACEMENTS_POWER, type LigneRemplacable } from '../data/remplacementsPower';
import { choisirRemplacement, donnerAvis, getSettingsRow } from '../db/repo';
import { ficheLibrePower } from '../engine/customExercise';
import {
  AVIS,
  choixValides,
  encadreProchainCycle,
  idRemplacant,
  type AvisExercice,
} from '../engine/remplacementsPower';
import styles from './Screens.module.css';
import local from './Remplacements.module.css';

/** Les réponses données et les remplaçants retenus (choix encore valables seulement). */
export interface EtatRemplacements {
  avis: Readonly<Record<string, AvisExercice>>;
  choix: Readonly<Record<string, string>>;
}

/** L'édito, mot pour mot (validé par Guillaume le 28 novembre). */
export const EDITO = {
  titre: 'Ton cycle est bouclé. Prenons 5 minutes.',
  texte:
    'Avant d’attaquer le prochain, passe en revue les exercices de ce cycle : j’aime, neutre ou je n’aime pas. Un exercice ne te convient pas ? Choisis son remplaçant : il prendra la même place, avec les mêmes séries, le même repos et la même intensité. Objectif : améliorer ton expérience et tes performances.',
} as const;

/** Les groupes du §3, dans l'ordre du .md. */
const GROUPES: readonly string[] = [...new Set(REMPLACEMENTS_POWER.map((l) => l.groupe))];

export function RemplacementsScreen({
  onRetour,
  finDeCycle = false,
}: {
  onRetour: () => void;
  finDeCycle?: boolean;
}) {
  const [etat, setEtat] = useState<EtatRemplacements | null>(null);

  const relire = async () => {
    const row = await getSettingsRow();
    setEtat({
      avis: { ...(row.avisExercicesPower ?? {}) },
      choix: { ...choixValides(row.remplacementsPower ?? {}) },
    });
  };

  useEffect(() => {
    void relire();
  }, []);

  if (etat === null) return <div className={styles.screen} />;
  return (
    <VueRemplacements
      etat={etat}
      onAvis={(original, avis) => void donnerAvis(original, avis).then(relire)}
      onChoix={(original, id) =>
        void choisirRemplacement(original, etat.choix[original] === id ? null : id).then(relire)
      }
      onRetour={onRetour}
      finDeCycle={finDeCycle}
    />
  );
}

/** L'écran lui-même, sans base : ce que les tests rendent. */
export function VueRemplacements({
  etat,
  onAvis,
  onChoix,
  onRetour,
  finDeCycle = false,
}: {
  etat: EtatRemplacements;
  /** Ouvert depuis la carte de fin de cycle (Aujourd'hui) : l'édito a son titre. */
  finDeCycle?: boolean;
  onAvis: (original: string, avis: AvisExercice) => void;
  /** Toucher le remplaçant déjà retenu le retire. */
  onChoix: (original: string, remplacantId: string) => void;
  onRetour: () => void;
}) {
  const retenus = REMPLACEMENTS_POWER.filter((l) => etat.choix[l.original] !== undefined).length;
  const repondus = REMPLACEMENTS_POWER.filter((l) => etat.avis[l.original] !== undefined).length;

  return (
    <div className={styles.screen}>
      <ScreenHeader
        eyebrow="POWER · fin de cycle"
        title="Mes exercices"
        subtitle="Pour le prochain cycle"
      />

      {/* L'édito (texte validé par Guillaume, 28 novembre). Le titre ne vaut
          qu'en fin de cycle : depuis les Réglages, le cycle n'est pas
          forcément bouclé. */}
      <section className={styles.card} aria-label="Édito">
        {finDeCycle && <h2 className={local.editoTitre}>{EDITO.titre}</h2>}
        <p className={local.intro}>{EDITO.texte}</p>
        <p className={local.intro}>
          Ton choix vaut pour ton <b>prochain cycle POWER</b>, jusqu’à ce que tu reviennes dessus.
          Le cycle en cours, s’il est commencé, ne change pas.
        </p>
        <p className={local.compte} aria-live="polite">
          {repondus} exercice{repondus > 1 ? 's' : ''} sur {REMPLACEMENTS_POWER.length} ·{' '}
          {retenus === 0
            ? 'aucun remplacement'
            : `${retenus} remplacement${retenus > 1 ? 's' : ''} retenu${retenus > 1 ? 's' : ''}`}
        </p>
        <p className={local.jamais}>
          Ne se remplacent jamais : les lifts du tableau de charges, les explosifs, les tests et le
          conditioning.
        </p>
      </section>

      {GROUPES.map((g, i) => (
        <section key={g} aria-labelledby={`groupe-${i}`}>
          <h2 id={`groupe-${i}`} className={styles.sectionTitle}>
            {g}
          </h2>
          {REMPLACEMENTS_POWER.filter((l) => l.groupe === g).map((l) => (
            <LigneExercice
              key={l.original}
              ligne={l}
              avis={etat.avis[l.original]}
              choisi={etat.choix[l.original]}
              onAvis={(a) => onAvis(l.original, a)}
              onChoix={(id) => onChoix(l.original, id)}
            />
          ))}
        </section>
      ))}

      <button
        type="button"
        className={styles.secondary}
        style={{ margin: '20px var(--pad) 24px' }}
        onClick={onRetour}
      >
        Retour
      </button>
    </div>
  );
}

function LigneExercice({
  ligne,
  avis,
  choisi,
  onAvis,
  onChoix,
}: {
  ligne: LigneRemplacable;
  avis: AvisExercice | undefined;
  choisi: string | undefined;
  onAvis: (a: AvisExercice) => void;
  onChoix: (id: string) => void;
}) {
  const remplacant = ligne.remplacants.find((r) => idRemplacant(r) === choisi);
  // La planche de l'exercice fait pendant le cycle (Guillaume : « que ça
  // soit parlant tout de suite »). Landmine Rotation n'en a pas encore.
  const fiche = EXERCISES[ligne.original]?.fiche;
  return (
    <article className={`${styles.card} ${local.ligne}`} aria-label={ligne.nom}>
      {fiche === undefined ? (
        <p className={local.sansPlanche}>Pas encore de planche pour ce mouvement.</p>
      ) : (
        <img
          className={local.plancheOriginale}
          src={`${import.meta.env.BASE_URL}${fiche}`}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <h3 className={local.nom}>{ligne.nom}</h3>
      <p className={local.meta}>
        {ligne.jour}
        {ligne.fonction === undefined ? '' : ` · ${ligne.fonction}`}
      </p>

      <div className={local.avis} role="group" aria-label={`Ton avis — ${ligne.nom}`}>
        {AVIS.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`${local.bouton} ${avis === a.id ? local.choisi : ''}`}
            aria-pressed={avis === a.id}
            onClick={() => onAvis(a.id)}
          >
            {a.libelle}
          </button>
        ))}
      </div>

      {avis === 'naimepas' && (
        <div className={local.remplacants}>
          {remplacant === undefined ? (
            <p className={local.consigne}>
              {`Choisis un remplaçant${ligne.remplacants.length > 1 ? ' parmi ces deux' : ''}, sinon tu gardes ${ligne.nom}.`}
            </p>
          ) : (
            <p className={local.prochainCycle} role="status">
              {encadreProchainCycle(ligne.original, remplacant)}
            </p>
          )}
          {ligne.remplacants.map((r) => {
            const id = idRemplacant(r);
            const fiche = ficheLibrePower(id);
            const retenu = choisi === id;
            return (
              <button
                key={id}
                type="button"
                className={`${local.remplacant} ${retenu ? local.retenu : ''}`}
                aria-pressed={retenu}
                onClick={() => onChoix(id)}
              >
                {fiche !== undefined && (
                  <img
                    className={local.planche}
                    src={`${import.meta.env.BASE_URL}${fiche}`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <span className={local.libelle}>
                  {r.libelle}
                  {retenu && <span className={local.pastille}>Choisi</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
