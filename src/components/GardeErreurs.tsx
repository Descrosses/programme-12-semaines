/**
 * L'écran de secours (audit du 4 décembre, P0).
 *
 * Sans lui, une erreur dans l'affichage d'un écran démontait toute l'appli :
 * écran blanc, aucune issue, et des données qu'on ne pouvait plus exporter.
 *
 * `GardeErreurs` entoure l'appli entière (`main.tsx`). Quand un écran lève
 * une erreur, il affiche `EcranDeSecours` à la place :
 * - les données ne sont PAS touchées (elles sont en base, l'erreur est à
 *   l'affichage), et l'écran le dit d'abord ;
 * - « Exporter mes données » fonctionne sans passer par l'écran en panne ;
 * - « Revenir à l'accueil » change d'adresse AVANT de recharger : si la
 *   panne tient à un écran précis, recharger sur place la reproduirait ;
 * - le détail technique est replié, pour pouvoir le copier à Guillaume.
 *
 * L'écran de secours n'utilise que des styles en ligne et les jetons du
 * thème : il ne dépend d'aucun composant qui pourrait être celui en panne.
 * Limite : une erreur HORS affichage (une promesse rejetée) n'arrive pas ici.
 */
import { Component, useState, type CSSProperties, type ReactNode } from 'react';
import { downloadExport } from '../db/export';

interface Etat {
  erreur: Error | null;
}

export class GardeErreurs extends Component<{ children: ReactNode }, Etat> {
  override state: Etat = { erreur: null };

  static getDerivedStateFromError(erreur: unknown): Etat {
    return { erreur: erreur instanceof Error ? erreur : new Error(String(erreur)) };
  }

  override componentDidCatch(erreur: unknown): void {
    // Rien n'est envoyé nulle part : la trace reste dans la console.
    console.error('MAJK — erreur d’affichage', erreur);
  }

  override render(): ReactNode {
    if (this.state.erreur !== null) return <EcranDeSecours erreur={this.state.erreur} />;
    return this.props.children;
  }
}

const page: CSSProperties = {
  minHeight: '100dvh',
  boxSizing: 'border-box',
  padding: 'calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom))',
  background: 'var(--bg)',
  color: 'var(--ink)',
  font: '500 16px/1.45 var(--font)',
};
const bouton: CSSProperties = {
  display: 'block',
  width: '100%',
  minHeight: 52,
  marginTop: 12,
  padding: '0 16px',
  border: '1px solid var(--line-strong)',
  borderRadius: 12,
  background: 'var(--surface-2)',
  color: 'var(--ink)',
  font: '700 16px var(--font)',
};
const principal: CSSProperties = {
  ...bouton,
  border: '1px solid var(--accent)',
  background: 'var(--accent)',
  color: '#fff',
};

type Export = 'repos' | 'en-cours' | 'fait' | 'echec';

export function EcranDeSecours({ erreur }: { erreur: Error }) {
  const [exportation, setExportation] = useState<Export>('repos');

  return (
    <div style={page} role="alert" data-ecran-de-secours>
      <h1 style={{ margin: '0 0 12px', font: '800 26px/1.1 var(--font-cond)' }}>
        Une erreur est survenue
      </h1>
      <p style={{ margin: 0 }}>
        Tes données ne sont pas touchées : elles sont toujours sur ce téléphone. Par sécurité,
        exporte-les, puis reviens à l’accueil.
      </p>

      <button
        type="button"
        style={principal}
        disabled={exportation === 'en-cours'}
        onClick={() => {
          setExportation('en-cours');
          downloadExport().then(
            () => setExportation('fait'),
            () => setExportation('echec'),
          );
        }}
      >
        Exporter mes données
      </button>
      {exportation === 'fait' && (
        <p role="status" style={{ margin: '8px 0 0', color: 'var(--ink-2)' }}>
          ✓ Fichier exporté. Garde-le hors de ce téléphone.
        </p>
      )}
      {exportation === 'echec' && (
        <p role="status" style={{ margin: '8px 0 0', color: 'var(--ink-2)' }}>
          L’export n’a pas abouti. Recharge l’appli et réessaie depuis Réglages → Sauvegarde.
        </p>
      )}

      <button
        type="button"
        style={bouton}
        onClick={() => {
          window.location.hash = '#/accueil';
          window.location.reload();
        }}
      >
        Revenir à l’accueil
      </button>
      <button type="button" style={bouton} onClick={() => window.location.reload()}>
        Recharger cet écran
      </button>

      <details style={{ marginTop: 20, color: 'var(--ink-2)', fontSize: 14 }}>
        <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
          Détail technique (à copier si tu signales le problème)
        </summary>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {erreur.name} : {erreur.message}
        </pre>
      </details>
    </div>
  );
}
