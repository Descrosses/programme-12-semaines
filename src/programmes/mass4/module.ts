/**
 * MASS 4 comme module de programme : la séance, prête à afficher.
 *
 * ── Ce que ce fichier fait, et pourquoi il est si direct ───────────────────
 *
 * Il assemble une séance à partir des données transcrites. Pas de résolution
 * de charge, pas de recalage, pas d'adaptation à la forme : MASS 4 ne
 * prescrit aucun kilo, et la seule chose qui varie d'une semaine à l'autre
 * est le nombre de séries sur cinq mouvements et le mode d'exécution sur deux
 * autres.
 *
 * Comparer avec `engine/getSession.ts`, qui fait huit cents lignes pour
 * POWER 12, donne la mesure de ce que l'architecture a permis : deux
 * programmes, deux logiques sportives, aucune n'ayant à se plier à l'autre.
 *
 * ── Les deux champs empruntés à POWER ──────────────────────────────────────
 *
 * `fn` et `role` viennent de la taxonomie de POWER 12. Ils ne pilotent rien
 * ici : MASS ne passe jamais par le moteur de POWER, où ces champs décident
 * des adaptations du §4 et du §11. Ils servent uniquement d'étiquettes à
 * l'écran — quel gabarit de carte, quel libellé de mesure. Le jour où la
 * bibliothèque commune du §10 existera, c'est elle qui les portera.
 */

import type { DayIndex, ExerciseDef, ExerciseRole, MovementFn } from '../../data/types';
import type { ResolvedExercise, ResolvedSession } from '../../engine/getSession';
import type { SessionContext } from '../../engine/types';
import type { ModuleProgramme } from '../types';
import { EXERCICES_MASS4, TECHNIQUES } from './exercices';
import { fichePour } from './fiches';
import {
  frisePour,
  modePour,
  proposeSerieOptionnelle,
  repsAffichees,
  secondePartiePour,
  seriesPour,
} from './progression';
import { seancePour } from './seances';
import {
  direLaSeance,
  formuleEnVigueur,
  formulesValides,
  jourJoue,
  joursDeLaSemaine,
  lignesDeLaCase,
  semaineDeLaFormule,
  titreDeLaCase,
  type CaseSemaine,
  type FormuleMass4,
} from './cinqSeances';
import { travailPour } from './travail';
import { JOURS_MASS4, SEMAINES_MASS4, type LigneMass4 } from './types';

/**
 * À quelle famille de mouvement chaque exercice appartient, pour l'affichage.
 *
 * Écrit à la main et non déduit du nom : « pull over » est un mouvement de
 * tirage pour le dos et un mouvement de poussée pour les pecs selon la
 * variante, et aucune heuristique ne le saurait.
 */
const FAMILLE: Record<string, MovementFn> = {
  'oiseau-machine': 'pull',
  'developpe-militaire-smith': 'push',
  'elevations-laterales': 'push',
  'elevations-frontales-unilat': 'push',
  'oiseau-banc-halteres': 'pull',
  'barre-au-front': 'push',
  'curl-barre-ez': 'pull',
  'curl-halteres-alterne': 'pull',
  'curl-machine': 'pull',
  'extension-triceps-corde': 'push',
  'dips-banc': 'push',
  'tirage-vertical-supination': 'pull',
  'tirage-vertical-unilateral': 'pull',
  'tirage-horizontal-serre': 'pull',
  'pull-over-poulie': 'pull',
  'rowing-bucheron': 'pull',
  'shrugs-halteres': 'pull',
  'ecarte-poulie-basse': 'push',
  'developpe-incline-smith': 'push',
  'developpe-couche-halteres': 'push',
  'ecarte-couche-halteres': 'push',
  'pull-over-haltere': 'push',
  'squat-smith': 'squat',
  'leg-extension': 'squat',
  'leg-curl-allonge': 'hinge',
  'fentes-halteres': 'squat',
  'gainage-debout-valise': 'core',
  'ab-wheel': 'core',
  'roman-side-bench': 'core',
  'releve-de-buste': 'core',
};

const TRONC = new Set(['gainage-debout-valise', 'ab-wheel', 'roman-side-bench', 'releve-de-buste']);

function definition(ligne: LigneMass4, semaine: number): ExerciseDef {
  const id = ligne.exerciceId;
  const e = EXERCICES_MASS4[id];
  const role: ExerciseRole = TRONC.has(id) ? 'core' : 'accessory';
  const fiche = fichePour(id);
  /*
   * La deuxième partie vient de la TECHNIQUE de la ligne, pas de l'exercice :
   * le même mouvement peut se jouer en deux temps dans une séance et en séries
   * droites dans une autre. C'est la raison pour laquelle elle est posée ici
   * et non dans le catalogue des mouvements.
   */
  const seconde = secondePartiePour(ligne.technique);
  const mode = modePour(ligne, semaine);
  const frise = frisePour(ligne);
  const enAvant = consignesEnAvant(ligne);
  const etapes = etapesExecution(ligne);
  return {
    id,
    name: e?.nom ?? id,
    fn: FAMILLE[id] ?? 'push',
    role,
    ...(e?.consigne === undefined ? {} : { intent: e.consigne }),
    ...(e?.tempo === undefined ? {} : { tempo: e.tempo }),
    ...(fiche === undefined ? {} : { fiche }),
    ...(seconde === undefined ? {} : { secondPart: seconde }),
    ...(mode === null || frise === null ? {} : { alternance: { mode, frise } }),
    ...(enAvant.length === 0 ? {} : { consignesEnAvant: enAvant }),
    ...(etapes === undefined ? {} : { etapesExecution: etapes }),
  };
}

/** Deux phrases qui disent la même chose, ponctuation et « avec » mis à part. */
const memePhrase = (a: string, b: string) => {
  const n = (t: string) =>
    t
      .toLowerCase()
      .replace(/\bavec\b/g, ' ')
      .replace(/[^\p{L}\p{N}≈%]+/gu, ' ')
      .trim();
  return n(a) === n(b);
};

/**
 * Ce que l'encadré « Consignes d'exécution » montre en tête de carte : la
 * technique de la ligne (sauf les séries droites, qui n'en ont pas), puis la
 * consigne du mouvement. La consigne qui répète la technique (dégressives :
 * « 6 reps lourdes avec 1 à 2 en réserve… » / « 6 reps lourdes (1 à 2 en
 * réserve)… ») n'est dite qu'une fois. Textes du document, mot pour mot.
 */
export function consignesEnAvant(ligne: LigneMass4): string[] {
  const out: string[] = [];
  const technique = ligne.technique === 'droite' ? undefined : TECHNIQUES[ligne.technique];
  if (technique !== undefined) out.push(technique);
  const consigne = EXERCICES_MASS4[ligne.exerciceId]?.consigne;
  if (consigne !== undefined && !out.some((t) => memePhrase(t, consigne))) out.push(consigne);
  return out;
}

/** Ce qui s'écrit sous le nom du mouvement : la technique, puis le matériel. */
function notesPour(ligne: LigneMass4, semaine: number): string[] {
  const out: string[] = [];
  const technique = TECHNIQUES[ligne.technique];
  if (technique !== undefined && ligne.technique !== 'droite') out.push(technique);

  /*
   * Le mode de la semaine n'est plus écrit ici : il est porté par le bandeau
   * d'alternance de la carte, avec sa frise des quatre semaines. Le répéter en
   * note donnerait deux fois la même phrase sur le même écran.
   */

  if (proposeSerieOptionnelle(ligne, semaine)) {
    out.push(
      'Quatrième série possible, si la séance de la semaine dernière a tenu en 60 min ou moins et qu’il n’y a eu ni épuisement ni courbatures 48 h après.',
    );
  }

  const materiel = EXERCICES_MASS4[ligne.exerciceId]?.materiel;
  if (materiel !== undefined) out.push(materiel);
  return out;
}

function exercicePour(ligne: LigneMass4, semaine: number): ResolvedExercise {
  const series = seriesPour(ligne, semaine);
  const texteReps = repsAffichees(ligne, semaine);
  const travail = travailPour(ligne.reps);

  return {
    def: definition(ligne, semaine),
    id: ligne.exerciceId,
    name: EXERCICES_MASS4[ligne.exerciceId]?.nom ?? ligne.exerciceId,
    sets: series,
    // Une forme que l'analyseur ne reconnaît pas reste affichée telle quelle,
    // plutôt que d'être remplacée par un chiffre inventé.
    work: travail ?? { kind: 'maxSet' },
    load: { kg: null, shape: 'none', step: 2.5, source: 'aucune' },
    targetRPE: null,
    restSec: ligne.reposSec ?? 0,
    loadLine: `${series} × ${texteReps}`,
    notes: notesPour(ligne, semaine),
    ...(ligne.superset === undefined ? {} : { superset: ligne.superset }),
    lastKg: null,
    lastMeasure: null,
    planKg: null,
    suggestion: null,
    adjustments: [],
  };
}

/**
 * L'échauffement, que le document compte dans la durée annoncée.
 *
 * « Format : 4 séances par semaine, 60 min environ, échauffement compris. »
 * Le calcul ci-dessous ne mesure que les séries et les repos ; sans cette
 * allocation il annonçait 47 minutes pour une séance que le document estime à
 * 60. Dix minutes est la valeur qui recolle à la fourchette écrite — « la
 * durée réelle va de 60 à 66 min » — sans rien inventer d'autre.
 */
const ECHAUFFEMENT_MIN = 10;

/** Durée estimée : les séries, les repos, et l'échauffement du document. */
function dureeMinutes(lignes: readonly LigneMass4[], semaine: number): number {
  let secondes = 0;
  for (const ligne of lignes) {
    const series = seriesPour(ligne, semaine);
    secondes += series * 60;
    secondes += (ligne.reposSec ?? 0) * Math.max(0, series - 1);
    secondes += ligne.reposFinSec ?? 0;
  }
  return ECHAUFFEMENT_MIN + Math.round(secondes / 60);
}

export const MASS4: ModuleProgramme = {
  id: 'mass4',

  /*
   * La barre de MASS, relevée dans l'application MASS existante — celle que
   * Guillaume utilise et qu'il a désignée comme référence. Elle diffère de
   * celle de POWER sur un seul onglet, et ce n'est pas un détail : Combine y
   * est remplacé par Mesures.
   *
   * Pourquoi : le combine de POWER mesure des maximums. MASS 4 ne prescrit aucun kilo et ne contient ni squat
   * barre, ni deadlift, ni développé couché. Ce qui se mesure dans MASS, c'est
   * le poids de corps et le tour de bras, au début et à la fin des quatre
   * semaines.
   *
   * Les routes restent celles de l'application : `#/nutrition` et
   * `#/progress` mènent ici à d'autres écrans, pas à d'autres adresses.
   */
  onglets: [
    { route: 'today', label: 'Aujourd’hui', icon: 'play', vue: 'today' },
    { route: 'week', label: 'Semaine', icon: 'calendar', vue: 'week' },
    { route: 'nutrition', label: 'Nutrition', icon: 'meal', vue: 'nutrition-principes' },
    { route: 'progress', label: 'Progrès', icon: 'chart', vue: 'progress-volume' },
    { route: 'mesures', label: 'Mesures', icon: 'ruler', vue: 'mesures' },
    { route: 'settings', label: 'Réglages', icon: 'settings', vue: 'settings' },
  ],

  reglages: {
    eyebrow: 'Programme 4 semaines',
    /*
     * Aucune photo : les visuels de MASS restent à produire. Reprendre ceux de
     * POWER mettait un joueur de football américain en tête des Réglages d'un
     * programme de bodybuilding — c'est la raison pour laquelle ce champ est
     * absent plutôt que rempli avec le premier visuel disponible.
     */
    /*
     * Le document de MASS 4 ne numérote pas ses sections : il n'y a donc
     * aucune référence à afficher, et « §12 » renvoyait au document de POWER.
     */
    refPoids: null,
    /*
     * Aucun maximum testé, aucune référence de saut : « les charges sont
     * autorégulées, tu les choisis et tu les notes ».
     */
    force: false,
  },

  dureeSemaines: 4,
  semaines: SEMAINES_MASS4,

  joursDeLaSemaine(week: number) {
    return SEMAINES_MASS4.includes(week) ? JOURS_MASS4 : [];
  },

  /*
   * Aucun bloc : « la même séance chaque semaine, de la semaine 1 à la
   * semaine 4 ». Les écrans qui affichent un bandeau de périodisation doivent
   * donc savoir se taire, et c'est `null` qui le leur dit.
   */
  blocDeLaSemaine() {
    return null;
  },

  couleurDuBloc() {
    return 'transparent';
  },

  getSession(week: number, day: DayIndex, _ctx: SessionContext): ResolvedSession | null {
    if (!SEMAINES_MASS4.includes(week)) return null;
    const seance = seancePour(day);
    if (seance === null) return null;
    return seanceResolue(week, day, seance.titre, seance.lignes);
  },
};

/** Une séance prête à jouer : ses lignes, à la semaine et au jour donnés. */
function seanceResolue(
  week: number,
  day: DayIndex,
  titre: string,
  lignes: readonly LigneMass4[],
): ResolvedSession {
  const minutes = dureeMinutes(lignes, week);
  return {
    week,
    day,
    block: 'accumulation',
    blockName: 'Volume',
    /* MASS CONGESTION n'a pas de blocs : quatre semaines, une seule
       logique. `block` n'est là que pour le type ; rien ne l'affiche. */
    sansBloc: true,
    blockColor: 'transparent',
    title: titre,
    durationLabel: `≈ ${minutes} min`,
    plannedMin: minutes,
    intensity: 'MODÉRÉ',
    warmup: null,
    readinessTest: false,
    notes: [],
    exercises: lignes.map((l) => exercicePour(l, week)),
    suspended: [],
    adjustments: [],
  };
}

/**
 * Une séance jouée un AUTRE jour que le sien garde ses réglages (§4) : le
 * tempo qui dépendait du jour est celui du jour d'ORIGINE de la séance, et
 * une consigne qui nommait le jour nomme la séance.
 */
function exerciceDeplace(ex: ResolvedExercise, source: DayIndex): ResolvedExercise {
  const { tempo, intent, consignesEnAvant: enAvant, ...def } = ex.def;
  const tempoDuJourSource = tempo
    ?.filter((p) => p.jours === undefined || p.jours.includes(source))
    .map(({ jours: _jours, ...reste }) => reste);
  return {
    ...ex,
    def: {
      ...def,
      ...(tempoDuJourSource === undefined ? {} : { tempo: tempoDuJourSource }),
      ...(intent === undefined ? {} : { intent: direLaSeance(intent) }),
      ...(enAvant === undefined ? {} : { consignesEnAvant: enAvant.map(direLaSeance) }),
    },
  };
}

/*
 * MASS CONGESTION à 5 séances (`regles-mass-cinq-seances.md`) : le MÊME
 * module, dont la semaine est celle de l'accent (§4) — sa séance complète le
 * lundi, puis sans son 2e groupe le vendredi, les trois autres déplacées. Un
 * module par liste de formules, gardé en mémoire :
 * les écrans le rangent dans leur état, il doit garder son identité.
 */
const variantes = new Map<string, ModuleProgramme>();

/** 4 séances, chacune à son jour d'origine : la semaine que le document écrit. */
const estLaSemaineDuDocument = (f: FormuleMass4 | null): boolean =>
  f === null || (f.accent === null && f.places === undefined);

const cleDeCase = (c: CaseSemaine | null): string =>
  c === null ? '-' : `${c.seance}${c.allegee ? '2' : ''}`;

export function moduleMass4(formules: readonly FormuleMass4[] | undefined): ModuleProgramme {
  const valides = formulesValides(formules);
  // La semaine du document partout : le module d'origine, à l'objet près.
  if (valides.every(estLaSemaineDuDocument)) return MASS4;
  const cle = JSON.stringify(
    valides.map((f) => [f.depuisSemaine, f.accent, semaineDeLaFormule(f).map(cleDeCase)]),
  );
  const connu = variantes.get(cle);
  if (connu !== undefined) return connu;

  const variante: ModuleProgramme = {
    ...MASS4,
    joursDeLaSemaine(week: number) {
      if (!SEMAINES_MASS4.includes(week)) return [];
      return joursDeLaSemaine(semaineDeLaFormule(formuleEnVigueur(valides, week)));
    },
    getSession(week: number, day: DayIndex, ctx: SessionContext): ResolvedSession | null {
      if (!SEMAINES_MASS4.includes(week)) return null;
      const enVigueur = formuleEnVigueur(valides, week);
      // La semaine du document dans un cycle qui en a d'autres : l'origine.
      if (estLaSemaineDuDocument(enVigueur)) return MASS4.getSession(week, day, ctx);
      const joue = jourJoue(semaineDeLaFormule(enVigueur), day);
      if (joue === null) return null;
      // La séance du groupe, à CE jour ; la 2e : sans son 2e groupe (§3).
      const seance = seanceResolue(week, day, titreDeLaCase(joue), lignesDeLaCase(joue));
      return {
        ...seance,
        exercises: seance.exercises.map((ex) => exerciceDeplace(ex, joue.source)),
      };
    },
  };
  variantes.set(cle, variante);
  return variante;
}

/** Exporté pour les tests : le détail d'une ligne, sans passer par la séance. */
export const _exercicePour = exercicePour;

/**
 * La technique découpée en étapes (variante C, Guillaume, 27 novembre) :
 * - « trois séries » : coupée devant chaque « Série n : », une étape par
 *   série (titre « Série n », texte après les deux-points) ;
 * - dégressives : coupée devant « puis aussitôt », deux temps qui se
 *   répètent à chaque série.
 * Rien n'est ajouté ni reformulé : seulement coupé. Les autres techniques
 * n'ont pas d'étapes.
 */
export function etapesExecution(ligne: LigneMass4): ExerciseDef['etapesExecution'] {
  const t = TECHNIQUES[ligne.technique];
  if (t === undefined) return undefined;
  if (ligne.technique === 'trois-series') {
    const etapes = t
      .split(/(?=Série \d+ : )/)
      .map((morceau) => morceau.trim())
      .map((morceau) => {
        const m = /^(Série \d+) : (.*)$/.exec(morceau);
        return { titre: m![1]!, texte: m![2]! };
      });
    return { mode: 'series', etapes };
  }
  if (ligne.technique === 'lourde-degressive' || ligne.technique === 'degressive-max') {
    const i = t.indexOf(', puis aussitôt ');
    return {
      mode: 'temps',
      etapes: [
        { titre: null, texte: t.slice(0, i) },
        { titre: null, texte: t.slice(i + 2) },
      ],
    };
  }
  return undefined;
}
