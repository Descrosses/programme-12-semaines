/**
 * « Mes statistiques d'usage » (`regles-mesures-usage.md`, VALIDÉ le 6
 * décembre) : ce que l'appli compte, montré à la personne elle-même.
 *
 * Repliée : une ligne. Ouverte : les indicateurs, puis le texte EXACT qui
 * sera copié, puis « Copier mes statistiques ». Rien n'est envoyé : c'est la
 * personne qui colle le texte où elle veut, si elle le veut.
 */
import { useEffect, useState } from 'react';
import { lireMesuresUsage } from '../db/mesuresUsage';
import {
  lignesMesures,
  resumeMesures,
  texteMesures,
  type MesuresUsage,
} from '../engine/mesuresUsage';
import { copier } from './perso/GabaritProgramme';
import styles from '../screens/Screens.module.css';

export const TEXTES_MESURES = {
  titre: 'Mes statistiques d’usage',
  intro:
    'Ce que MAJK compte sur ton téléphone : des nombres de séances et de programmes, rien d’autre. Rien n’est envoyé.',
  apercu: 'Le texte copié, en entier :',
  copier: 'Copier mes statistiques',
  copie: 'Copié. Tu peux le coller où tu veux.',
  refuse: 'Le téléphone a refusé la copie : sélectionne le texte ci-dessus.',
} as const;

export function MesuresUsageCarte() {
  const [ouvert, setOuvert] = useState(false);
  const [mesures, setMesures] = useState<MesuresUsage | null>(null);
  const [statut, setStatut] = useState<string | null>(null);

  useEffect(() => {
    let vivant = true;
    void lireMesuresUsage().then(
      (m) => {
        if (vivant) setMesures(m);
      },
      () => undefined,
    );
    return () => {
      vivant = false;
    };
  }, [ouvert]);

  if (mesures === null) return null;
  const texte = texteMesures(mesures);

  return (
    <div data-mesures-usage={ouvert ? 'ouvert' : 'replie'} style={{ marginTop: 16 }}>
      <button
        type="button"
        className={styles.secondary}
        style={{ width: '100%', textAlign: 'left', display: 'grid', gap: 2 }}
        aria-expanded={ouvert}
        onClick={() => {
          setOuvert((v) => !v);
          setStatut(null);
        }}
      >
        <span>{TEXTES_MESURES.titre}</span>
        <span style={{ fontWeight: 500, fontSize: 'var(--fs-small)', color: 'var(--ink-2)' }}>
          {resumeMesures(mesures)}
        </span>
      </button>
      {ouvert && (
        <div style={{ marginTop: 10 }}>
          <p className={styles.cardSub}>{TEXTES_MESURES.intro}</p>
          <dl style={{ display: 'grid', gap: 8, margin: '12px 0 0' }}>
            {lignesMesures(mesures).map(([libelle, valeur]) => (
              <div key={libelle}>
                <dt style={{ fontSize: 'var(--fs-small)', color: 'var(--ink-2)' }}>{libelle}</dt>
                <dd style={{ margin: 0, fontWeight: 700 }} className="tnum">
                  {valeur}
                </dd>
              </div>
            ))}
          </dl>
          <p className={styles.cardSub} style={{ marginTop: 14 }}>
            {TEXTES_MESURES.apercu}
          </p>
          <pre
            data-texte-copie
            style={{
              margin: '6px 0 0',
              padding: '10px 12px',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              fontFamily: 'inherit',
              fontSize: 'var(--fs-small)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              borderRadius: 'var(--radius-sm)',
              userSelect: 'text',
            }}
          >
            {texte}
          </pre>
          <button
            type="button"
            className={styles.secondary}
            style={{ width: '100%', margin: '10px 0 0' }}
            onClick={() =>
              void copier(texte).then((ok) =>
                setStatut(ok ? TEXTES_MESURES.copie : TEXTES_MESURES.refuse),
              )
            }
          >
            {TEXTES_MESURES.copier}
          </button>
          {statut !== null && (
            <p className={styles.cardSub} role="status">
              {statut}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
