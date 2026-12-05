/**
 * ME, MYSELF & I — créer son fichier sans aide
 * (`regles-gabarit-programme.md`, VALIDÉ le 5 décembre).
 *
 * Deux blocs de la page d'import :
 * - `GabaritProgramme` : les trois étapes, « Copier la consigne », la phrase
 *   de prudence ;
 * - `CollerReponse` : la zone où coller la réponse de l'assistant.
 *
 * MAJK n'envoie rien : la consigne part dans le presse-papiers, et c'est la
 * personne qui la colle où elle veut. Aucun assistant n'est nommé.
 */
import { useState } from 'react';
import { CONSIGNE_PROGRAMME, TEXTES_GABARIT as T } from '../../data/gabaritProgramme';
import styles from '../../screens/Screens.module.css';
import local from './Perso.module.css';

/** Copie un texte ; `false` si le téléphone le refuse. */
export async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}

export function GabaritProgramme({ ouvert }: { ouvert: boolean }) {
  const [statut, setStatut] = useState<string | null>(null);
  const [montree, setMontree] = useState(false);
  return (
    <details className={local.gabarit} open={ouvert} data-gabarit>
      <summary>{T.titre}</summary>
      <ol className={local.etapes}>
        {T.etapes.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ol>
      <button
        type="button"
        className={styles.primary}
        onClick={() =>
          void copier(CONSIGNE_PROGRAMME).then((ok) => {
            setStatut(ok ? T.copiee : T.copieImpossible);
            // Le presse-papiers refusé : la consigne s'affiche, à sélectionner à la main.
            if (!ok) setMontree(true);
          })
        }
      >
        {T.copier}
      </button>
      {statut !== null && (
        <p className={local.ok} role="status">
          {statut}
        </p>
      )}
      <p className={local.prudence}>{T.prudence}</p>
      <details
        className={local.consigne}
        open={montree}
        onToggle={(e) => setMontree(e.currentTarget.open)}
      >
        <summary>{T.voir}</summary>
        <textarea readOnly rows={12} value={CONSIGNE_PROGRAMME} aria-label={T.voir} />
      </details>
    </details>
  );
}

export function CollerReponse({ onLire }: { onLire: (texte: string) => void }) {
  const [texte, setTexte] = useState('');
  return (
    <details className={local.coller} data-coller>
      <summary>{T.coller}</summary>
      <textarea
        rows={6}
        value={texte}
        placeholder={T.collerAide}
        aria-label={T.collerAide}
        onChange={(e) => setTexte(e.target.value)}
      />
      <button
        type="button"
        className={styles.secondary}
        disabled={texte.trim() === ''}
        onClick={() => onLire(texte)}
      >
        {T.lire}
      </button>
    </details>
  );
}
