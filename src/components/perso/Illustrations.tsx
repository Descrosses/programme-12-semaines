/**
 * ME, MYSELF & I — ce que l'aperçu d'import montre des illustrations.
 *
 * - `ApercuIllustrations` : les images d'une archive, comptées, avec les
 *   exercices qui resteront sans illustration ;
 * - `ChoixDesFiches` : les fiches déjà dans MAJK, mouvement par mouvement.
 *   Celle au nom identique est retenue d'office (décision de Guillaume, 25
 *   novembre) ; les fiches PROCHES sont offertes sans être retenues (5
 *   décembre). La personne voit l'image et décide : rien n'est rattaché sans
 *   être passé sous ses yeux.
 */

import { useEffect, useMemo, useState } from 'react';
import { illustration } from '../../db/programmesImportes';
import { nomNormalise, type ChoixDeFiche } from '../../engine/perso/illustrations';
import type { ProgrammeNormalise } from '../../engine/perso/types';
import type { ArchiveAnalysee } from '../../programmes/perso/archiveIllustree';
import { useObjectUrl } from '../PhotoCapture';
import type { Candidate } from '../../db/fichesRetrouvees';
import local from './Perso.module.css';

/** Une vignette : un chemin livré, un Blob, ou une image en base par empreinte. */
function Vignette({ source, alt }: { source: string | Blob | { empreinte: string }; alt: string }) {
  const [lu, setLu] = useState<Blob | null>(null);
  const empreinte = typeof source === 'object' && 'empreinte' in source ? source.empreinte : null;
  useEffect(() => {
    if (empreinte === null) return;
    let vivant = true;
    void illustration(empreinte).then((i) => {
      if (vivant) setLu(i?.blob ?? null);
    });
    return () => {
      vivant = false;
    };
  }, [empreinte]);
  const blob = source instanceof Blob ? source : lu;
  const url = useObjectUrl(blob);
  const src = typeof source === 'string' ? `${import.meta.env.BASE_URL}${source}` : url;
  return (
    <span className={local.vignette}>
      {src !== null && <img src={src} alt={alt} loading="lazy" />}
    </span>
  );
}

/** La source d'image d'une candidate, pour sa vignette. */
function sourceDe(c: Candidate): string | Blob | { empreinte: string } {
  if (c.copie !== undefined) return c.copie.blob;
  return 'majk' in c.lien ? c.image : { empreinte: c.lien.empreinte };
}

const pluriel = (n: number, mot: string) => `${String(n)} ${mot}${n > 1 ? 's' : ''}`;

export function ApercuIllustrations({ analyse }: { analyse: ArchiveAnalysee }) {
  const p = analyse.programme;
  const liens = analyse.liens.liens;
  const illustres = Object.keys(liens).length;
  const sans = useMemo(() => {
    const noms = p.exercices.filter((e) => !Object.hasOwn(liens, e.id)).map((e) => e.nom);
    return [...new Set(noms)];
  }, [p, liens]);
  const blobs = useMemo(
    () =>
      analyse.illustrations.map((i) => ({
        id: i.id,
        nom: i.nom ?? i.id,
        blob: new Blob([new Uint8Array(i.octets)], { type: i.entete.type }),
      })),
    [analyse.illustrations],
  );
  return (
    <div className={local.illustrations}>
      <p className={local.complet}>
        {pluriel(analyse.illustrations.length, 'illustration')} pour{' '}
        {pluriel(illustres, 'exercice')}
        {sans.length > 0 ? ` · sans illustration : ${sans.join(', ')}` : ''}
      </p>
      {/* Les images une à une : repliées, comme le détail de l'import. */}
      <details className={local.replie}>
        <summary>Voir les illustrations</summary>
        <ul className={local.galerie} aria-label="Illustrations de l’archive">
          {blobs.map((b) => (
            <li key={b.id}>
              <Vignette source={b.blob} alt={b.nom} />
              <span>{b.nom}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

/* ───────────────────────── le choix de la fiche d'un mouvement (5 décembre) ── */

export type ChoixAvecCandidates = ChoixDeFiche & {
  exacte: Candidate | null;
  proches: Candidate[];
};

/** Un groupe d'exercices de même nom se désigne par ce nom, normalisé. */
export const cleChoix = (c: { nom: string }) => nomNormalise(c.nom);

/** Toutes les fiches offertes à un groupe : l'exacte d'abord, puis les proches. */
export const candidatesDe = (c: ChoixAvecCandidates): Candidate[] =>
  c.exacte === null ? c.proches : [c.exacte, ...c.proches];

/** Le choix de départ : la fiche exacte quand il y en a une, sinon RIEN. */
export function selectionDeDepart(
  choix: readonly ChoixAvecCandidates[],
): Map<string, string | null> {
  return new Map(choix.map((c) => [cleChoix(c), c.exacte?.image ?? null]));
}

/**
 * Une ligne par mouvement : la fiche retenue en grand, et « Changer de
 * fiche » qui montre l'exacte, les proches et « Aucune fiche ». Une fiche
 * proche n'est JAMAIS retenue d'office (`regles-gabarit-programme.md` §7).
 */
export function ChoixDesFiches({
  choix,
  selection,
  onChoix,
}: {
  choix: readonly ChoixAvecCandidates[];
  selection: ReadonlyMap<string, string | null>;
  onChoix: (cle: string, image: string | null) => void;
}) {
  if (choix.length === 0) return null;
  return (
    <div className={local.illustrations} data-choix-fiches>
      <p className={local.sous}>
        Fiches déjà dans MAJK ({choix.length}) — vérifie chaque image : change-la ou retire-la si
        elle ne montre pas le même mouvement
      </p>
      <ul className={local.propositions}>
        {choix.map((c) => {
          const cle = cleChoix(c);
          const toutes = candidatesDe(c);
          const retenue = toutes.find((x) => x.image === selection.get(cle)) ?? null;
          return (
            <li key={cle} data-fiche={retenue === null ? 'aucune' : 'retenue'}>
              <div className={local.ficheRetenue}>
                {retenue === null ? (
                  <span className={`${local.vignette} ${local.vignetteVide}`} aria-hidden="true" />
                ) : (
                  <Vignette source={sourceDe(retenue)} alt={`Fiche : ${retenue.nom}`} />
                )}
                <span>
                  <b>{c.nom}</b>
                  {c.exercices.length > 1 ? ` (${pluriel(c.exercices.length, 'exercice')})` : ''}
                  <br />
                  {retenue === null
                    ? 'Aucune fiche retenue'
                    : `fiche de ${retenue.origine} « ${retenue.nom} »`}
                </span>
              </div>
              <details className={local.autresFiches}>
                <summary>
                  {retenue === null ? 'Choisir une fiche' : 'Changer de fiche'} (
                  {pluriel(toutes.length, 'fiche')})
                </summary>
                <ul>
                  {toutes.map((x) => (
                    <li key={x.image}>
                      <label>
                        <input
                          type="radio"
                          name={`fiche-${cle}`}
                          checked={retenue?.image === x.image}
                          onChange={() => onChoix(cle, x.image)}
                        />
                        <Vignette source={sourceDe(x)} alt={`Fiche : ${x.nom}`} />
                        <span>
                          <b>{x.nom}</b>
                          <br />
                          {x.origine}
                          {x === c.exacte ? ' · même nom' : ''}
                        </span>
                      </label>
                    </li>
                  ))}
                  <li>
                    <label>
                      <input
                        type="radio"
                        name={`fiche-${cle}`}
                        checked={retenue === null}
                        onChange={() => onChoix(cle, null)}
                      />
                      <span
                        className={`${local.vignette} ${local.vignetteVide}`}
                        aria-hidden="true"
                      />
                      <span>
                        <b>Aucune fiche</b>
                        <br />
                        Tu pourras en ajouter une plus tard, en séance.
                      </span>
                    </label>
                  </li>
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Les exercices d'un programme, pour les propositions. */
export const exercicesDe = (p: ProgrammeNormalise) =>
  p.exercices.map((e) => ({ id: e.id, nom: e.nom }));
