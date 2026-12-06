/**
 * Les mesures d'usage locales (`regles-mesures-usage.md`, VALIDÉ le 6
 * décembre). Pur : aucun React, aucune base, aucune horloge (`maintenant` est
 * passé).
 *
 * Le calcul rend un OBJET (`MesuresUsage`), et le texte copié n'en est qu'une
 * lecture (`texteMesures`). C'est ce qui garde une future page d'admin
 * possible : elle recevrait le même objet, jamais un texte à relire.
 *
 * Rien ici ne lit une charge, un poids, un nom d'exercice ni une remarque :
 * seulement des statuts, des dates et des heures de séance.
 */

import { addDays, daysBetween } from './calendar';

/** Les seuils du .md (§3), relus par le test. */
export const MESURES_USAGE = {
  /** Sans série validée depuis tant d'heures, une séance démarrée est abandonnée. */
  heuresAbandon: 3,
  /** Un nouveau programme démarré dans ces jours-là suit le cycle terminé. */
  joursNouveauProgramme: 14,
  /** Semaines civiles montrées pour la fréquence. */
  semainesFrequence: 4,
  /** Écart ouverture → « Démarrer », borné (minutes). */
  delaiMaxMin: 60,
  /** Écarts gardés au plus. */
  delaisGardes: 100,
} as const;

export interface CycleLu {
  id: number;
  statut: 'prevu' | 'en-cours' | 'termine' | 'arrete';
  /** `YYYY-MM-DD`. */
  createdAt: string;
  /** `YYYY-MM-DD`, vide tant que le cycle n'est pas clos. */
  endedAt: string;
}

/** Une séance POWER, MASS ou importée (table `sessions`). */
export interface SeanceLue {
  id: number;
  cycleId: number;
  /** `YYYY-MM-DD` prévue au calendrier. */
  date: string;
  status: string;
  startedAt?: number;
  finishedAt?: number;
}

/** Une séance LADIES (table `femmesSeances`). */
export interface SeanceLadiesLue {
  cycleId: number;
  /** `YYYY-MM-DD` du dernier enregistrement. */
  date: string;
  terminee: boolean;
  sautee?: boolean;
  debut?: number;
}

export interface MesuresUsage {
  /** La famille du programme suivi, ou `null` sans cycle actif. */
  famille: string | null;
  programmes: { demarres: number; termines: number; arretes: number };
  /**
   * Indicateur 1 : combien de programmes démarrés ont une séance terminée,
   * et le délai (jours) pour le PREMIER programme du téléphone — `null` tant
   * qu'il n'en a aucune.
   */
  premiereSeance: { avec: number; sur: number; joursPremierProgramme: number | null };
  seances: { demarrees: number; terminees: number; abandonnees: number; passees: number };
  /** Séances terminées par semaine civile, la plus ancienne d'abord, l'actuelle en dernier. */
  parSemaine: number[];
  /** Médiane des écarts ouverture → « Démarrer », en minutes ; `null` sans écart noté. */
  delaiMedianMin: number | null;
  /** Indicateur 7 : cycles terminés, et combien ont été suivis d'un nouveau dans les 14 jours. */
  apresCycle: { termines: number; suivis: number };
  /** Ouvertures des écrans Progrès. */
  progresOuverts: number;
}

/** La date locale d'un horodatage, `YYYY-MM-DD`. */
export function dateLocale(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

/** Le lundi de la semaine civile d'une date `YYYY-MM-DD`. */
export function lundiDe(iso: string): string {
  const [a, m, j] = iso.split('-').map(Number) as [number, number, number];
  const jour = new Date(Date.UTC(a, m - 1, j)).getUTCDay(); // 0 = dimanche
  return addDays(iso, -((jour + 6) % 7));
}

/** La médiane, ou `null` pour une liste vide. Paire : la moyenne des deux du milieu. */
export function mediane(valeurs: readonly number[]): number | null {
  if (valeurs.length === 0) return null;
  const t = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(t.length / 2);
  return t.length % 2 === 1 ? t[m]! : (t[m - 1]! + t[m]!) / 2;
}

interface SeanceCommune {
  cycleId: number;
  demarree: boolean;
  terminee: boolean;
  passee: boolean;
  abandonnee: boolean;
  /** Le jour où elle a été terminée, `YYYY-MM-DD`. */
  jourFait: string | null;
}

export function mesurerUsage(entree: {
  famille: string | null;
  cycles: readonly CycleLu[];
  seances: readonly SeanceLue[];
  /** Les heures de validation des séries, par séance (`sessionId`). */
  series: readonly { sessionId: number; doneAt: number }[];
  ladies: readonly SeanceLadiesLue[];
  delais: readonly number[];
  progresOuverts: number;
  maintenant: number;
}): MesuresUsage {
  const { maintenant } = entree;
  const seuilAbandon = maintenant - MESURES_USAGE.heuresAbandon * 3_600_000;

  const derniereSerie = new Map<number, number>();
  for (const s of entree.series) {
    derniereSerie.set(s.sessionId, Math.max(derniereSerie.get(s.sessionId) ?? 0, s.doneAt));
  }

  /*
   * Une séance passée (« non faite ») n'est ni démarrée ni abandonnée : elle
   * ne compte que dans « passées ». Une séance terminée sans « Démarrer »
   * (cochée directement) est démarrée : on l'a faite.
   */
  const communes: SeanceCommune[] = [
    ...entree.seances.map((s): SeanceCommune => {
      const passee = s.status === 'skipped';
      const terminee = s.status === 'done';
      const demarree = !passee && (terminee || s.startedAt !== undefined);
      const activite = Math.max(s.startedAt ?? 0, derniereSerie.get(s.id) ?? 0);
      return {
        cycleId: s.cycleId,
        demarree,
        terminee,
        passee,
        abandonnee: demarree && !terminee && activite < seuilAbandon,
        jourFait: terminee
          ? s.finishedAt !== undefined
            ? dateLocale(s.finishedAt)
            : s.date
          : null,
      };
    }),
    ...entree.ladies.map((s): SeanceCommune => {
      const passee = s.sautee === true;
      const terminee = s.terminee && !passee;
      const demarree = !passee && (terminee || s.debut !== undefined);
      return {
        cycleId: s.cycleId,
        demarree,
        terminee,
        passee,
        // Une séance LADIES n'a pas d'heure par série : son début fait foi.
        abandonnee: demarree && !terminee && (s.debut ?? 0) < seuilAbandon,
        jourFait: terminee ? s.date : null,
      };
    }),
  ];

  const demarres = entree.cycles.filter((c) => c.statut !== 'prevu');
  const avecSeance = new Set(communes.filter((s) => s.terminee).map((s) => s.cycleId));

  const premier = [...demarres].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id,
  )[0];
  let joursPremierProgramme: number | null = null;
  if (premier !== undefined) {
    const jours = communes
      .filter((s) => s.cycleId === premier.id && s.jourFait !== null)
      .map((s) => s.jourFait!)
      .sort();
    if (jours[0] !== undefined) {
      joursPremierProgramme = Math.max(0, daysBetween(premier.createdAt, jours[0]));
    }
  }

  const lundi = lundiDe(dateLocale(maintenant));
  const parSemaine = Array.from({ length: MESURES_USAGE.semainesFrequence }, (_, i) => {
    const debut = addDays(lundi, -7 * (MESURES_USAGE.semainesFrequence - 1 - i));
    const fin = addDays(debut, 7);
    return communes.filter((s) => s.jourFait !== null && s.jourFait >= debut && s.jourFait < fin)
      .length;
  });

  const termines = entree.cycles.filter((c) => c.statut === 'termine' && c.endedAt !== '');
  const suivis = termines.filter((t) =>
    entree.cycles.some(
      (c) =>
        c.id !== t.id &&
        c.statut !== 'prevu' &&
        c.createdAt >= t.endedAt &&
        c.createdAt <= addDays(t.endedAt, MESURES_USAGE.joursNouveauProgramme),
    ),
  ).length;

  return {
    famille: entree.famille,
    programmes: {
      demarres: demarres.length,
      termines: entree.cycles.filter((c) => c.statut === 'termine').length,
      arretes: entree.cycles.filter((c) => c.statut === 'arrete').length,
    },
    premiereSeance: {
      avec: demarres.filter((c) => avecSeance.has(c.id)).length,
      sur: demarres.length,
      joursPremierProgramme,
    },
    seances: {
      demarrees: communes.filter((s) => s.demarree).length,
      terminees: communes.filter((s) => s.terminee).length,
      abandonnees: communes.filter((s) => s.abandonnee).length,
      passees: communes.filter((s) => s.passee).length,
    },
    parSemaine,
    delaiMedianMin: mediane(entree.delais),
    apresCycle: { termines: termines.length, suivis },
    progresOuverts: entree.progresOuverts,
  };
}

/** « Pas encore de donnée » : jamais 0 à la place d'une absence (§5). */
export const SANS_DONNEE = 'pas encore de donnée';

const jours = (n: number) => `${String(n)} jour${n > 1 ? 's' : ''}`;
const fr = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

/** Les lignes affichées et copiées, dans l'ordre du §3 : [libellé, valeur]. */
export function lignesMesures(m: MesuresUsage): [string, string][] {
  const lignes: [string, string][] = [];
  if (m.famille !== null) lignes.push(['Famille suivie', m.famille]);
  lignes.push([
    'Programmes démarrés',
    `${String(m.programmes.demarres)} (terminés : ${String(m.programmes.termines)}, arrêtés : ${String(
      m.programmes.arretes,
    )})`,
  ]);
  lignes.push([
    'Première séance faite',
    m.premiereSeance.sur === 0
      ? SANS_DONNEE
      : `${String(m.premiereSeance.avec)} programme${m.premiereSeance.sur > 1 ? 's' : ''} sur ${String(
          m.premiereSeance.sur,
        )}${
          m.premiereSeance.joursPremierProgramme === null
            ? ''
            : ` · le premier : ${
                m.premiereSeance.joursPremierProgramme === 0
                  ? 'le jour même'
                  : `${jours(m.premiereSeance.joursPremierProgramme)} après le démarrage`
              }`
        }`,
  ]);
  lignes.push([
    'Séances',
    m.seances.demarrees === 0 && m.seances.passees === 0
      ? SANS_DONNEE
      : `démarrées : ${String(m.seances.demarrees)} · terminées : ${String(
          m.seances.terminees,
        )} · abandonnées : ${String(m.seances.abandonnees)} · passées : ${String(m.seances.passees)}`,
  ]);
  lignes.push([
    'Séances terminées par semaine (4 dernières, l’actuelle en dernier)',
    m.seances.terminees === 0 ? SANS_DONNEE : m.parSemaine.join(', '),
  ]);
  lignes.push([
    'Temps pour lancer une séance (médiane)',
    m.delaiMedianMin === null ? SANS_DONNEE : `${fr(m.delaiMedianMin)} min`,
  ]);
  lignes.push([
    'Nouveau programme dans les 14 jours après un cycle terminé',
    m.apresCycle.termines === 0
      ? SANS_DONNEE
      : `${String(m.apresCycle.suivis)} sur ${String(m.apresCycle.termines)}`,
  ]);
  lignes.push(['Écrans Progrès ouverts', `${String(m.progresOuverts)} fois`]);
  return lignes;
}

/** Le texte copié (§6) : un titre, puis une ligne par indicateur. */
export function texteMesures(m: MesuresUsage): string {
  return [
    'MAJK — mes statistiques d’usage',
    ...lignesMesures(m).map(([l, v]) => `${l} : ${v}`),
  ].join('\n');
}

/** La ligne de la carte repliée. */
export function resumeMesures(m: MesuresUsage): string {
  return m.seances.terminees === 0
    ? 'Aucune séance terminée pour l’instant'
    : `${String(m.seances.terminees)} séance${m.seances.terminees > 1 ? 's' : ''} terminée${
        m.seances.terminees > 1 ? 's' : ''
      }`;
}
