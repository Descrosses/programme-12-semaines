/**
 * Accueil — la carte d'une famille qui SE RETOURNE et s'agrandit presque à
 * la taille de l'écran (Guillaume, 26 novembre : « des volets explicatifs
 * pour chaque programme […] comme une carte qu'on retourne […] avec les
 * qualités que le programme développe »).
 *
 * ── Rien d'inventé ─────────────────────────────────────────────────────────
 *
 * Le verso ne dit que ce que le catalogue dit déjà, mot pour mot : le
 * sous-titre et le résumé de la famille, puis les OBJECTIFS écrits de chaque
 * programme qui en a (« Ce que tu développes »), CHACUN SOUS SON NOM : un
 * objectif est celui d'un cycle, pas de la famille. Un programme sans
 * objectifs écrits (les étapes à venir) n'en reçoit pas ; ME, MYSELF & I,
 * dont le contenu vient de la personne, n'a que son résumé.
 *
 * ── Le mouvement ───────────────────────────────────────────────────────────
 *
 * La carte part EXACTEMENT de la tuile touchée (son rectangle à l'écran),
 * pivote d'un demi-tour en grandissant, et revient s'y poser à la fermeture.
 * Mouvement réduit demandé par le téléphone : elle s'ouvre et se ferme sans
 * animation.
 *
 * ── Le bas de la carte : l'accès direct (19 décembre) ──────────────────────
 *
 * Un bouton par programme qu'on peut ouvrir tout de suite (« Reprendre MASS
 * CONGESTION », « Commencer POWER CYCLE 1 » ; `engine/accesDirect.ts`), puis
 * un lien vers le catalogue sur cette famille. Avant, la carte n'avait que
 * « Voir les programmes » et il fallait encore deux touchers au catalogue.
 * Sans bouton possible, « Voir les programmes » reste.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { programmesDeLaFamille, type Famille, type ProgrammeDefinition } from '../data/catalogue';
import type { CycleRow } from '../db/db';
import { actionPour, boutonsDirects, lienDuCatalogue } from '../engine/accesDirect';
import { HABILLAGE } from '../data/famillesVisuel';
import { Icon } from './Icon';
import { Visuel } from './Visuel';
import local from './FamilleRetournee.module.css';

/**
 * La durée du demi-tour, en millisecondes. À 560 ms la carte s'ouvrait « un
 * peu vite » et l'effet se perdait (iPhone de Guillaume, 26 novembre). Le CSS
 * la reçoit par `--duree` : une seule valeur à régler.
 */
export const DUREE_RETOURNEMENT = 950;

export interface Rectangle {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Le rectangle d'arrivée : presque tout l'écran, sous l'encoche. */
export function rectangleOuvert(largeur: number, hauteur: number, hautSur = 0): Rectangle {
  const marge = 14;
  const top = hautSur + marge;
  return { top, left: marge, width: largeur - 2 * marge, height: hauteur - top - marge };
}

/** Les programmes que le verso DÉCRIT : ceux dont les objectifs sont écrits. */
export function programmesDecrits(famille: Famille): readonly ProgrammeDefinition[] {
  return famille.programmes.filter((p) => p.objectifs.length > 0);
}

/** Ce que le verso affiche : les objectifs ÉCRITS, programme par programme. */
export function qualitesDe(famille: Famille): { nom: string; objectifs: readonly string[] }[] {
  return programmesDecrits(famille).map((p) => ({ nom: p.nom, objectifs: p.objectifs }));
}

/** La hauteur de l'encoche de l'iPhone (0 ailleurs) : la carte ouverte passe dessous. */
function hauteurEncoche(): number {
  const sonde = document.createElement('div');
  sonde.style.cssText =
    'position:fixed;top:0;left:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
  document.body.appendChild(sonde);
  const h = sonde.getBoundingClientRect().height;
  sonde.remove();
  return h;
}

type Phase = 'depart' | 'ouverte' | 'retour';

const mouvementReduit = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function FamilleRetournee({
  famille,
  depart,
  cycles,
  onFermee,
  onVoir,
  onProgramme,
}: {
  famille: Famille;
  /** Le rectangle de la tuile touchée, d'où la carte part et où elle revient. */
  depart: Rectangle;
  /** Tous les cycles du téléphone : ils disent quel programme se reprend. */
  cycles: CycleRow[];
  onFermee: () => void;
  /** Le catalogue, sur cette famille. */
  onVoir: () => void;
  /** Ouvrir CE programme tout de suite : le geste du catalogue. */
  onProgramme: (programmeId: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>('depart');
  const fermer = useRef<HTMLButtonElement>(null);
  const habillage = HABILLAGE[famille.id];
  const decrits = programmesDecrits(famille);
  /*
   * Accès direct (19 décembre) : un bouton par programme qu'on peut ouvrir
   * tout de suite, celui qu'on suit en premier. Aucun (famille « à venir »,
   * rien d'importé, programme terminé à recommencer) : le bouton d'avant,
   * « Voir les programmes ».
   */
  const programmes = programmesDeLaFamille(famille);
  const boutons = boutonsDirects(programmes, cycles);
  /* Un second appui pendant l'écriture ouvrirait deux cycles. */
  const parti = useRef(false);
  const ouvrir = (programmeId: string) => {
    if (parti.current) return;
    parti.current = true;
    onProgramme(programmeId);
  };
  const titreId = `famille-retournee-${famille.id}`;

  // Le demi-tour part au cadre suivant : le navigateur a d'abord posé la
  // carte sur la tuile, sinon il n'y aurait rien à animer.
  useEffect(() => {
    const a = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase('ouverte');
        fermer.current?.focus({ preventScroll: true });
      }),
    );
    // Le fond ne défile pas sous la carte ouverte.
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(a);
      document.documentElement.style.overflow = avant;
    };
  }, []);

  const refermer = () => {
    if (phase === 'retour') return;
    setPhase('retour');
    window.setTimeout(onFermee, mouvementReduit() ? 0 : DUREE_RETOURNEMENT);
  };

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') refermer();
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  });

  const final = rectangleOuvert(window.innerWidth, window.innerHeight, hauteurEncoche());
  const cible = phase === 'ouverte' ? final : depart;
  /*
   * Le verso est dessiné UNE FOIS, à sa taille finale, puis mis à l'échelle
   * de la carte. Dessiné à la largeur du moment, il recomposait ses lignes à
   * chaque image (un résumé sur une colonne de trois mots, puis de cinq…) :
   * « l'écriture donne un effet bizarre » (vidéo de Guillaume, 26 novembre).
   * La largeur et l'échelle suivent la même courbe : le texte grossit d'un
   * bloc, comme un zoom, sans jamais changer de forme.
   */
  const echelle = cible.width / final.width;

  /*
   * Rendue dans `body`, hors de l'écran : l'Accueil isole son contenu (la
   * fumée du fond), et la carte restait alors SOUS le menu du bas, qui
   * captait le toucher sur « Voir les programmes ».
   */
  return createPortal(
    <div
      className={`${local.fond} ${phase === 'ouverte' ? local.fondVisible : ''}`}
      style={{ '--duree': `${String(DUREE_RETOURNEMENT)}ms` } as CSSProperties}
      onClick={refermer}
    >
      <div
        className={`${local.carte} ${phase === 'ouverte' ? local.retournee : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        style={
          {
            top: cible.top,
            left: cible.left,
            width: cible.width,
            height: cible.height,
            '--teinte': habillage.teinte,
          } as CSSProperties
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* Recto : la tuile telle qu'on l'a touchée. */}
        <div className={local.recto} aria-hidden="true">
          {habillage.photo !== undefined && (
            <span className={local.photo}>
              {/* Chargées tout de suite (`prioritaire`) : différées, Safari les
                  laissait noires pendant le demi-tour (vidéo du 26 novembre). */}
              <Visuel nom={habillage.photo} sizes="220px" prioritaire />
            </span>
          )}
          <span className={local.voileRecto} />
          <span className={local.nomRecto}>{famille.nom}</span>
        </div>

        {/* Verso : ce que la famille développe. */}
        <div className={local.verso}>
          <div
            className={local.versoInterieur}
            style={{
              width: final.width,
              height: final.height,
              transform: `scale(${String(echelle)})`,
            }}
          >
            <div className={local.bandeau}>
              {habillage.photo !== undefined && (
                <span className={local.photo}>
                  <Visuel nom={habillage.photo} sizes="420px" prioritaire />
                </span>
              )}
              <span className={local.voileBandeau} />
              <button
                ref={fermer}
                type="button"
                className={local.fermer}
                onClick={refermer}
                aria-label="Fermer"
              >
                <Icon name="close" size="20px" />
              </button>
              <div className={local.titres}>
                <h2 id={titreId} className={local.nom}>
                  {famille.nom}
                </h2>
                {famille.sousTitre !== undefined && (
                  <p className={local.sousTitre}>{famille.sousTitre}</p>
                )}
                <span className={local.barres} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>

            <div className={local.contenu}>
              <p className={local.resume}>{famille.resume}</p>

              {decrits.length > 0 && (
                <>
                  <h3 className={local.rubrique}>Ce que tu développes</h3>
                  {decrits.map((p) => (
                    <section key={p.id} className={local.programme}>
                      {/* Toujours le NOM du programme : un objectif est celui d'un
                        cycle, pas de toute la famille (« sans recherche de force
                        maximale » est vrai de MASS CONGESTION, pas de MASS). */}
                      <h4 className={local.nomProgramme}>
                        <span>{p.nom}</span>
                        <span className={local.dureeProgramme}>{p.dureeSemaines} semaines</span>
                        {actionPour(p, cycles) === 'reprendre' && (
                          <span className={local.enCours} data-en-cours>
                            En cours
                          </span>
                        )}
                      </h4>
                      <ul className={local.liste}>
                        {p.objectifs.map((o) => (
                          <li key={o}>{o}</li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </>
              )}
            </div>

            <div className={local.actions} data-actions>
              {boutons.map((b, rang) => (
                <button
                  key={b.programme.id}
                  type="button"
                  className={`${local.voir} ${rang > 0 ? local.voirSecond : ''}`}
                  data-acces-direct={b.action}
                  onClick={() => ouvrir(b.programme.id)}
                >
                  {b.texte}
                  <Icon name="arrow-right" size="18px" />
                </button>
              ))}
              {boutons.length > 0 ? (
                <button type="button" className={local.lien} data-lien-catalogue onClick={onVoir}>
                  {lienDuCatalogue(famille, programmes)}
                  <Icon name="arrow-right" size="16px" />
                </button>
              ) : (
                <button type="button" className={local.voir} onClick={onVoir}>
                  Voir les programmes
                  <Icon name="arrow-right" size="18px" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
