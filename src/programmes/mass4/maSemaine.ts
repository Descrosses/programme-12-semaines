/**
 * MASS CONGESTION — « Ma semaine » : placer ses séances
 * (`regles-mass-cinq-seances.md` §7, VALIDÉ le 18 décembre, « go lot B »).
 *
 * La personne touche une case de la grille (une séance, un jour) ; la semaine
 * affichée respecte TOUJOURS les règles du §2. Tout repose sur la liste des
 * semaines possibles d'une formule (4 séances, ou 5 avec un accent), comptée
 * une fois avec `reglesEnfreintes` : aucune règle n'est réécrite ici.
 *
 * Fonctions pures : aucun React, aucune base.
 */
import type { DayIndex } from '../../data/types';
import {
  ACCENTS_MASS4,
  clesDe,
  nomDuJour,
  placesDeLaSemaine,
  reglesEnfreintes,
  semaineDe,
  semaineDesPlaces,
  type AccentMass4,
  type CleSeance,
  type PlacesMass4,
  type RegleMass4,
} from './cinqSeances';

const JOURS = [0, 1, 2, 3, 4, 5, 6] as const satisfies readonly DayIndex[];

interface Essai {
  places: PlacesMass4;
  enfreintes: readonly RegleMass4[];
}

const essais = new Map<AccentMass4 | null, readonly Essai[]>();

/** Toutes les façons de poser les séances d'une formule sur sept jours, avec ce qu'elles enfreignent. */
function tousLesEssais(accent: AccentMass4 | null): readonly Essai[] {
  const connus = essais.get(accent);
  if (connus !== undefined) return connus;
  const cles = clesDe(accent);
  const out: Essai[] = [];
  const places: Partial<Record<CleSeance, DayIndex>> = {};
  const pris = new Set<DayIndex>();
  const poser = (rang: number): void => {
    const cle = cles[rang];
    if (cle === undefined) {
      const semaine = semaineDesPlaces(accent, places);
      if (semaine !== null)
        out.push({ places: { ...places }, enfreintes: reglesEnfreintes(semaine) });
      return;
    }
    for (const jour of JOURS) {
      if (pris.has(jour)) continue;
      pris.add(jour);
      places[cle] = jour;
      poser(rang + 1);
      pris.delete(jour);
    }
    delete places[cle];
  };
  poser(0);
  essais.set(accent, out);
  return out;
}

const possibles = new Map<AccentMass4 | null, readonly PlacesMass4[]>();

/** §7.2 — les semaines d'une formule qui respectent les règles du §2. */
export function semainesPossibles(accent: AccentMass4 | null): readonly PlacesMass4[] {
  const connues = possibles.get(accent);
  if (connues !== undefined) return connues;
  const out = tousLesEssais(accent)
    .filter((e) => e.enfreintes.length === 0)
    .map((e) => e.places);
  possibles.set(accent, out);
  return out;
}

/** La semaine proposée (§1, §4), en places. */
export const placesProposees = (accent: AccentMass4 | null): PlacesMass4 =>
  placesDeLaSemaine(semaineDe(accent));

/**
 * §7.2 — un jour est OUVERT pour une séance quand au moins une semaine
 * possible l'y place. Il ne dépend pas de la place des autres séances.
 */
export function jourOuvert(accent: AccentMass4 | null, cle: CleSeance, jour: number): boolean {
  return semainesPossibles(accent).some((w) => w[cle] === jour);
}

/** §7.2 — les six phrases d'un jour fermé, mot pour mot. */
export const RAISONS_JOUR_FERME = {
  complete: 'La séance complète est toujours le lundi.',
  deuxieme: 'La 2e séance tombe le jeudi ou le vendredi : deux jours au moins entre les deux.',
  lundiPris: 'Le lundi est pris par la séance complète.',
  epaulesPecs: 'Épaules et Pecs se suivraient.',
  memeExercice: 'La Barre au front reviendrait deux jours de suite.',
  plusDePlace: 'Les autres séances n’auraient plus de place qui respecte les règles.',
} as const;

/**
 * §7.2 — pourquoi un jour est fermé ; `null` s'il est ouvert.
 *
 * Les trois premières phrases disent la forme de la semaine à 5 séances. Les
 * autres se lisent dans les essais qui gardent cette forme (règles 1 et 2
 * tenues) avec la séance à ce jour : tous butent sur Épaules-Pecs, tous sur
 * le même exercice, ou sur l'une puis l'autre selon la place du reste.
 */
export function raisonJourFerme(
  accent: AccentMass4 | null,
  cle: CleSeance,
  jour: number,
): string | null {
  if (jourOuvert(accent, cle, jour)) return null;
  if (accent !== null) {
    if (cle === accent) return RAISONS_JOUR_FERME.complete;
    if (cle === 'deuxieme') return RAISONS_JOUR_FERME.deuxieme;
    if (jour === 0) return RAISONS_JOUR_FERME.lundiPris;
  }
  const reste = tousLesEssais(accent).filter(
    (e) =>
      e.places[cle] === jour &&
      !e.enfreintes.includes('deux-jours-entre') &&
      !e.enfreintes.includes('lundi-puis-jeudi-ou-vendredi'),
  );
  const tous = (regle: RegleMass4): boolean =>
    reste.length > 0 && reste.every((e) => e.enfreintes.includes(regle));
  if (tous('epaules-pecs')) return RAISONS_JOUR_FERME.epaulesPecs;
  if (tous('meme-exercice')) return RAISONS_JOUR_FERME.memeExercice;
  return RAISONS_JOUR_FERME.plusDePlace;
}

/** L'état de l'écran : la semaine, et les séances placées à la main (la plus ancienne d'abord). */
export interface EtatMaSemaine {
  places: PlacesMass4;
  placees: readonly CleSeance[];
}

/**
 * §7.3 — un toucher : la séance va au jour touché, et l'appli choisit la
 * semaine possible, dans cet ordre :
 *
 * 1. la séance touchée est au jour touché ;
 * 2. les séances déjà placées à la main restent à leur jour tant qu'une
 *    semaine le permet — la plus anciennement placée cède la première ;
 * 3. le moins de séances déplacées ;
 * 4. à égalité, le moins de jours de déplacement ;
 * 5. à égalité encore, un choix fixe (les jours des séances, ligne par ligne).
 *
 * `null` : le jour est fermé pour cette séance.
 */
export function placer(
  accent: AccentMass4 | null,
  etat: EtatMaSemaine,
  cle: CleSeance,
  jour: number,
): EtatMaSemaine | null {
  let candidates = semainesPossibles(accent).filter((w) => w[cle] === jour);
  if (candidates.length === 0) return null;
  for (const placee of [...etat.placees].reverse()) {
    if (placee === cle) continue;
    const gardent = candidates.filter((w) => w[placee] === etat.places[placee]);
    if (gardent.length > 0) candidates = gardent;
  }
  const cles = clesDe(accent);
  const note = (w: PlacesMass4): number[] => [
    cles.filter((k) => w[k] !== etat.places[k]).length,
    cles.reduce((somme, k) => somme + Math.abs((w[k] ?? 0) - (etat.places[k] ?? 0)), 0),
    ...cles.map((k) => w[k] ?? 0),
  ];
  const retenue = [...candidates].sort((a, b) => {
    const [na, nb] = [note(a), note(b)];
    for (let i = 0; i < na.length; i++) if (na[i] !== nb[i]) return na[i]! - nb[i]!;
    return 0;
  })[0]!;
  return { places: retenue, placees: [...etat.placees.filter((k) => k !== cle), cle] };
}

/** Les noms d'une séance : sur la ligne de la grille, dans le résumé, dans une phrase. */
const NOMS: Record<AccentMass4, { abrege: string; sujet: string; pluriel: boolean }> = {
  epaules: { abrege: 'ÉPA', sujet: 'les Épaules', pluriel: true },
  dos: { abrege: 'DOS', sujet: 'le Dos', pluriel: false },
  pecs: { abrege: 'PEC', sujet: 'les Pecs', pluriel: true },
  jambes: { abrege: 'JAM', sujet: 'les Jambes', pluriel: true },
};

const libelleDe = (seance: AccentMass4): string =>
  ACCENTS_MASS4.find((a) => a.id === seance)!.libelle;

const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** §7.1 — le nom d'une ligne de la grille, et sa précision à 5 séances. */
export function nomDeLaLigne(
  accent: AccentMass4 | null,
  cle: CleSeance,
): { nom: string; precision: string | null } {
  if (cle === 'deuxieme') return { nom: accent === null ? '' : libelleDe(accent), precision: '2e' };
  return { nom: libelleDe(cle), precision: cle === accent ? 'complète' : null };
}

/** Le nom d'une séance pour le lecteur d'écran et la raison d'un jour fermé. */
export function nomDeLaSeance(accent: AccentMass4 | null, cle: CleSeance): string {
  const { nom, precision } = nomDeLaLigne(accent, cle);
  return precision === null ? nom : `${nom}, ${precision}`;
}

/** §7.1 — le résumé : sept cases, le jour puis la séance en abrégé ; `null` = repos. */
export function resumeDeLaSemaine(
  accent: AccentMass4 | null,
  places: PlacesMass4,
): { jour: string; seance: string | null; cle: CleSeance | null }[] {
  return JOURS.map((jour) => {
    const cle = clesDe(accent).find((k) => places[k] === jour) ?? null;
    const groupe = cle === 'deuxieme' ? accent : cle;
    return {
      jour: nomDuJour(jour).slice(0, 3).toUpperCase(),
      seance: groupe === null ? null : `${NOMS[groupe].abrege}${cle === 'deuxieme' ? ' 2e' : ''}`,
      cle,
    };
  });
}

/** Les séances qui ne sont plus au même jour. */
export function seancesDeplacees(
  accent: AccentMass4 | null,
  avant: PlacesMass4,
  apres: PlacesMass4,
): CleSeance[] {
  return clesDe(accent).filter((k) => avant[k] !== apres[k]);
}

/**
 * §7.3 — ce que l'appli dit après un toucher : « Pecs au samedi. Les Épaules
 * passent au mercredi. » La séance touchée d'abord, puis celles que l'appli a
 * déplacées, dans l'ordre des lignes.
 */
export function annonceDuToucher(
  accent: AccentMass4 | null,
  avant: PlacesMass4,
  apres: PlacesMass4,
  cle: CleSeance,
): string {
  const sujet = (k: CleSeance): { texte: string; pluriel: boolean } =>
    k === 'deuxieme'
      ? { texte: 'la 2e séance', pluriel: false }
      : { texte: NOMS[k].sujet, pluriel: NOMS[k].pluriel };
  const au = (k: CleSeance): string => `au ${nomDuJour(apres[k] ?? 0)}`;
  const touchee = cle === 'deuxieme' ? 'La 2e séance' : libelleDe(cle);
  const autres = seancesDeplacees(accent, avant, apres).filter((k) => k !== cle);
  const premiere = `${touchee} ${au(cle)}.`;
  if (autres.length === 0) return premiere;
  const suite = autres.map((k, i) => {
    const s = sujet(k);
    return i === 0
      ? `${majuscule(s.texte)} ${s.pluriel ? 'passent' : 'passe'} ${au(k)}`
      : `${s.texte} ${au(k)}`;
  });
  return `${premiere} ${suite.join(', ')}.`;
}

/** §7.1 et §7.3 — les textes de l'écran, mot pour mot. */
export const TEXTES_MA_SEMAINE = {
  titre: 'Ma semaine',
  /* Placer ses séances est FACULTATIF : la semaine de l'appli d'abord, la
     grille seulement à qui la demande. La question est de Guillaume, mot pour mot. */
  proposeeParAppli: 'Semaine proposée par l’appli.',
  question: 'Souhaites-tu organiser ta semaine toi-même ?',
  organiser: 'Organiser ma semaine',
  placeeParToi: 'Semaine placée par toi.',
  modifier: 'Modifier ma semaine',
  consigne: 'Touche la case du jour, sur la ligne de la séance.',
  possible: 'jour possible',
  ferme: 'jour fermé par une règle',
  aide: 'Toucher un jour fermé dit pourquoi.',
  annuler: 'Annuler',
  proposee: 'Revenir à la semaine proposée',
  enregistrer: 'Enregistrer ma semaine',
} as const;

/**
 * §7.4 — « Les règles de ta semaine », mot pour mot. À 4 séances, seules les
 * règles qui ne parlent pas de la séance doublée s'affichent.
 */
export const REGLES_MA_SEMAINE = {
  titre: 'Les règles de ta semaine',
  regles: [
    {
      id: 'deux-jours-entre',
      cinqSeances: true,
      regle: 'Deux jours au moins entre les deux séances du même groupe.',
      pourquoi: 'Le groupe récupère avant d’être retravaillé.',
    },
    {
      id: 'lundi-puis-jeudi-ou-vendredi',
      cinqSeances: true,
      regle: 'La séance complète le lundi, la 2e le jeudi ou le vendredi.',
      pourquoi: null,
    },
    {
      id: 'epaules-pecs',
      cinqSeances: false,
      regle: 'Épaules et Pecs, jamais deux jours de suite.',
      pourquoi: 'Les deux séances font travailler les épaules.',
    },
    {
      id: 'meme-exercice',
      cinqSeances: false,
      regle: 'Jamais le même exercice deux jours de suite.',
      pourquoi:
        'La Barre au front est dans les séances Épaules et Jambes : elles ne se suivent pas.',
    },
  ],
  deuxieme:
    'La 2e séance ne reprend pas le 2e groupe de la séance (souvent les bras). Les abdos restent.',
  fin: {
    cinq: 'Les jours fermés de la grille viennent de ces règles. Tout le reste est à toi : tes jours de repos, l’ordre de tes séances.',
    quatre:
      'Aucun jour n’est fermé : si deux séances ne peuvent pas se suivre, l’appli déplace l’autre et te le dit. Tout le reste est à toi : tes jours de repos, l’ordre de tes séances.',
  },
} as const satisfies {
  titre: string;
  regles: readonly {
    id: RegleMass4;
    cinqSeances: boolean;
    regle: string;
    pourquoi: string | null;
  }[];
  deuxieme: string;
  fin: { cinq: string; quatre: string };
};

/** Les règles à afficher pour une formule. */
export function reglesAffichees(accent: AccentMass4 | null) {
  return REGLES_MA_SEMAINE.regles.filter((r) => accent !== null || !r.cinqSeances);
}
