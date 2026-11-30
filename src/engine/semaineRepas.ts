/**
 * La semaine de repas automatique (`regles-repas-automatiques.md`) — lot 2
 * de la nutrition automatique. Pur : aucune base, aucun React.
 *
 * Deux fonctions font tout :
 * - `ajusterRepas` met un repas de la bibliothèque à la part d'une cible
 *   (§2 : deux leviers, bornés, arrondis) ;
 * - `composerSemaine` choisit les repas des 7 jours (§3 : sans hasard) et
 *   les ajuste.
 *
 * Ce qu'elle rend est un plan ordinaire (`JourneePerso`) : l'écran « Mon
 * plan » le lit, le modifie et l'additionne comme n'importe quel plan, et
 * la vignette du plat reste tant que ses ingrédients y sont
 * (`repasReconnu`).
 */

import {
  BIBLIOTHEQUE_REPAS,
  repasPourCreneau,
  type RepasBibliotheque,
} from '../data/bibliothequeRepas';
import type { CiblesNutrition } from '../data/ciblesNutrition';
import { cibleSaisie } from '../data/ciblesNutrition';
import {
  groupeDeFamille,
  type JourneePerso,
  type LignePerso,
  type RepasId,
} from '../data/planPerso';
import {
  ARRONDIS,
  CIBLE_MINIMALE,
  CRENEAUX_PAR_NOMBRE,
  LEVIERS,
  ALERTE_PROTEINES,
  NOMBRE_DE_REPAS_PAR_DEFAUT,
  PORTION_MAXIMALE,
  UN_REPAS_PAR_JOUR,
  NOMBRES_DE_REPAS,
  TOLERANCE_PART,
  type Creneau,
  type NombreRepas,
} from '../data/reglesRepasAutomatiques';
import { REPAS_CONSEILLES_MASS_PRISE, REPAS_PAR_DEFAUT_MASS } from '../data/reglesNutritionMass';
import { repasExclu } from './exclusionsRepas';
import { macrosDeJournee, macrosDeLigne, type Catalogue } from './planPersoTotaux';

/** Ce que les quantités visent : calories obligatoires, protéines si posées. */
export interface CibleRepas {
  kcal: number;
  proteinG: number | null;
}

/**
 * `regles-cibles-nutrition.md` §5 (VALIDÉ le 30 novembre) — perte et
 * maintien : les jours de repos ont leur propre cible. `cible` reste celle
 * des jours d'entraînement.
 */
export interface ReposSemaine {
  cible: CibleRepas;
  /** Les jours d'entraînement de la semaine type, 0 = lundi ; les autres sont au repos. */
  joursEntrainement: readonly number[];
}

/** La semaine enregistrée : 7 journées, 0 = lundi. */
export interface SemaineRepas {
  jours: readonly JourneePerso[];
  /** La cible sur laquelle les quantités ont été ajustées. */
  cible: CibleRepas;
  /** AAAA-MM-JJ. */
  creeLe: string;
  /**
   * §1 — le nombre de repas par jour choisi (4, 5 ou 6). Absent : 4, les
   * semaines composées avant que le choix existe.
   */
  repasParJour?: NombreRepas;
  /** §5 — la cible des jours de repos. Absent : une seule cible, toute la semaine. */
  repos?: ReposSemaine;
}

/** La cible d'un jour de la semaine (0 = lundi). */
export function cibleDuJourDeSemaine(
  semaine: Pick<SemaineRepas, 'cible' | 'repos'>,
  jour: number,
): CibleRepas {
  const r = semaine.repos;
  return r !== undefined && !r.joursEntrainement.includes(jour) ? r.cible : semaine.cible;
}

/** §1 — le nombre de repas d'une semaine (une valeur inconnue retombe sur 4). */
export function nombreDeRepas(semaine: Pick<SemaineRepas, 'repasParJour'> | null): NombreRepas {
  const n = semaine?.repasParJour;
  return n !== undefined && NOMBRES_DE_REPAS.includes(n) ? n : NOMBRE_DE_REPAS_PAR_DEFAUT;
}

/** §1 — les nombres de repas proposables pour cette cible (seuils mesurés). */
export function nombresPossibles(kcal: number): NombreRepas[] {
  return NOMBRES_DE_REPAS.filter((n) => kcal >= CIBLE_MINIMALE[n]);
}

/**
 * §1 — le nombre réellement composé : celui voulu s'il tient sous cette
 * cible, sinon le plus grand qui tient (jamais moins de 4).
 */
export function nombreAdmis(voulu: NombreRepas, kcal: number): NombreRepas {
  const possibles = nombresPossibles(kcal).filter((n) => n <= voulu);
  return possibles[possibles.length - 1] ?? NOMBRE_DE_REPAS_PAR_DEFAUT;
}

/**
 * Le nombre de repas d'une semaine composée pour la première fois : 4, sauf
 * sous MASS en prise de masse (`regles-nutrition-mass.md`, §6), où le
 * programme a le sien. `profil` : celui gardé à l'acceptation de la cible —
 * sans lui (cible posée à la main ou par le coach), 4.
 */
export function repasParDefaut(
  programmeId: string | null,
  profil: { regard?: 'mass'; objectif: string } | null,
): NombreRepas {
  if (programmeId === null || profil?.regard !== 'mass' || profil.objectif !== 'prise') {
    return NOMBRE_DE_REPAS_PAR_DEFAUT;
  }
  return REPAS_PAR_DEFAUT_MASS[programmeId] ?? NOMBRE_DE_REPAS_PAR_DEFAUT;
}

/**
 * `regles-nutrition-mass.md`, §6 — faut-il dire « 5 repas sont conseillés » ?
 * Sous un programme MASS, en prise de masse, tant que la semaine en compte
 * moins et que la cible en tient 5. Jamais ailleurs.
 */
export function conseilRepasMass(
  programmeId: string | null,
  profil: { regard?: 'mass'; objectif: string } | null,
  nombre: NombreRepas,
  kcal: number,
): boolean {
  return (
    programmeId !== null &&
    programmeId in REPAS_PAR_DEFAUT_MASS &&
    profil?.regard === 'mass' &&
    profil.objectif === 'prise' &&
    nombre < REPAS_CONSEILLES_MASS_PRISE &&
    nombresPossibles(kcal).includes(REPAS_CONSEILLES_MASS_PRISE)
  );
}

/** §1 — les créneaux composés pour ce nombre de repas, dans l'ordre de la journée. */
export function creneauxDe(nombre: NombreRepas): readonly Creneau[] {
  return CRENEAUX_PAR_NOMBRE[nombre];
}

const borne = (x: number, b: { min: number; max: number }) => Math.min(Math.max(x, b.min), b.max);

/** §1 — la cible du jour d'entraînement, à défaut celle du repos. */
export function cibleDeSemaine(cibles: CiblesNutrition | null): CibleRepas | null {
  const c = cibleSaisie(cibles?.train) ?? cibleSaisie(cibles?.rest);
  return c === null ? null : { kcal: c.kcal, proteinG: c.proteinG };
}

/**
 * §5 — la cible des jours de repos, quand elle diffère de celle des jours
 * d'entraînement ET que les jours d'entraînement sont connus (profil gardé à
 * l'acceptation). Sinon : une seule cible, toute la semaine.
 */
export function reposDeLaSemaine(
  cibles: CiblesNutrition | null,
  profil: { joursEntrainement?: readonly number[] } | null,
): ReposSemaine | undefined {
  const train = cibleSaisie(cibles?.train);
  const rest = cibleSaisie(cibles?.rest);
  const jours = profil?.joursEntrainement;
  if (train === null || rest === null || jours === undefined || jours.length === 0)
    return undefined;
  if (train.kcal === rest.kcal && train.proteinG === rest.proteinG) return undefined;
  return { cible: { kcal: rest.kcal, proteinG: rest.proteinG }, joursEntrainement: [...jours] };
}

/** La part d'un créneau, ou `null` si l'appli ne le compose pas. */
export function partDe(
  repas: RepasId,
  nombre: NombreRepas = NOMBRE_DE_REPAS_PAR_DEFAUT,
): number | null {
  return creneauxDe(nombre).find((c) => c.repas === repas)?.part ?? null;
}

function estProteique(foodId: string, catalogue: Catalogue): boolean {
  const f = catalogue[foodId];
  return f !== undefined && groupeDeFamille(f.category) === 'proteines';
}

function arrondir(qty: number, unite: string): number {
  const a = ARRONDIS[unite] ?? ARRONDIS.g!;
  return Math.max(a.min, Math.round(qty / a.pas) * a.pas);
}

/** kcal et protéines d'une liste de lignes. */
function pese(lignes: readonly LignePerso[], catalogue: Catalogue) {
  return lignes.reduce(
    (t, l) => {
      const m = macrosDeLigne(l, catalogue);
      return { kcal: t.kcal + m.kcal, proteinG: t.proteinG + m.proteinG };
    },
    { kcal: 0, proteinG: 0 },
  );
}

type Pesee = { kcal: number; proteinG: number };

/**
 * Les deux facteurs, calories d'abord : la solution exacte (calories ET
 * protéines), bornée ; si un levier bute, l'autre rattrape les calories.
 */
function resoudre(
  vise: Pesee,
  p: Pesee,
  r: Pesee,
  avecProteines: boolean,
): { a: number; b: number } {
  const det = p.kcal * r.proteinG - r.kcal * p.proteinG;
  if (avecProteines && p.kcal > 0 && r.kcal > 0 && Math.abs(det) > 1e-6) {
    let a = borne((vise.kcal * r.proteinG - r.kcal * vise.proteinG) / det, LEVIERS.proteines);
    const b = borne((vise.kcal - a * p.kcal) / r.kcal, LEVIERS.reste);
    a = borne((vise.kcal - b * r.kcal) / p.kcal, LEVIERS.proteines);
    return { a, b };
  }
  // Calories seules : un facteur pour tout le repas.
  const total = p.kcal + r.kcal;
  const k = total > 0 ? borne(vise.kcal / total, LEVIERS.reste) : 1;
  return { a: k, b: k };
}

/**
 * §2 — les quantités d'un repas, mises à `part` de la cible.
 *
 * Deux leviers : `a` sur les aliments protéiques, `b` sur le reste. Les
 * aliments À LA PIÈCE (œuf, banane) sont arrondis d'abord — une banane ne
 * descend pas sous 1 — puis les aliments pesés rattrapent l'écart.
 */
export function ajusterRepas(
  repas: RepasBibliotheque,
  part: number,
  cible: CibleRepas,
  catalogue: Catalogue,
): RepasBibliotheque {
  const vise = { kcal: cible.kcal * part, proteinG: (cible.proteinG ?? 0) * part };
  const avecProteines = cible.proteinG !== null;
  const prot = (l: LignePerso) => estProteique(l.foodId, catalogue);
  const piece = (l: LignePerso) => catalogue[l.foodId]?.unit === 'unité';
  const utiles = repas.lignes.filter((l) => catalogue[l.foodId] !== undefined && l.qty !== null);

  // 1er passage : tout le repas, pour fixer les pièces.
  const t = resoudre(
    vise,
    pese(utiles.filter(prot), catalogue),
    pese(
      utiles.filter((l) => !prot(l)),
      catalogue,
    ),
    avecProteines,
  );
  const fixees = new Map<LignePerso, number>();
  for (const l of utiles.filter(piece)) {
    fixees.set(l, plafonner(l.foodId, arrondir(l.qty! * (prot(l) ? t.a : t.b), 'unité')));
  }
  // 2e passage : les aliments pesés visent ce qui reste. Un aliment qui
  // dépasserait sa portion maximale (§2) y est fixé, et le reste du repas est
  // recalculé sans lui — les calories tiennent, les protéines manquent.
  let pesees = utiles.filter((l) => !piece(l));
  let t2 = { a: 1, b: 1 };
  for (let tour = 0; tour <= pesees.length; tour++) {
    const fx = pese(
      [...fixees].map(([l, qty]) => ({ foodId: l.foodId, qty })),
      catalogue,
    );
    t2 = resoudre(
      { kcal: vise.kcal - fx.kcal, proteinG: vise.proteinG - fx.proteinG },
      pese(pesees.filter(prot), catalogue),
      pese(
        pesees.filter((l) => !prot(l)),
        catalogue,
      ),
      avecProteines,
    );
    const trop = pesees.filter((l) => {
      const max = PORTION_MAXIMALE[l.foodId];
      return max !== undefined && l.qty! * (prot(l) ? t2.a : t2.b) > max;
    });
    if (trop.length === 0) break;
    for (const l of trop) fixees.set(l, PORTION_MAXIMALE[l.foodId]!);
    pesees = pesees.filter((l) => !trop.includes(l));
  }

  return {
    ...repas,
    lignes: repas.lignes.map((l) => {
      const f = catalogue[l.foodId];
      if (f === undefined || l.qty === null) return l;
      const qty = fixees.get(l) ?? arrondir(l.qty * (prot(l) ? t2.a : t2.b), f.unit);
      return { foodId: l.foodId, qty };
    }),
  };
}

/** §2 — une quantité ramenée à la portion maximale de son aliment. */
function plafonner(foodId: string, qty: number): number {
  const max = PORTION_MAXIMALE[foodId];
  return max === undefined ? qty : Math.min(qty, max);
}

/** §3 — le repas ajusté tient-il sa part, à la tolérance près ? */
export function tientSaPart(
  ajuste: RepasBibliotheque,
  part: number,
  cible: CibleRepas,
  catalogue: Catalogue,
): boolean {
  const vise = cible.kcal * part;
  return Math.abs(pese(ajuste.lignes, catalogue).kcal / vise - 1) <= TOLERANCE_PART;
}

/**
 * §3 — l'écart aux protéines du repas ajusté, par tranches de 10 % de sa
 * part (0 = à moins de 5 %). Sans protéines dans la cible : 0 partout.
 */
function ecartProteines(
  r: RepasBibliotheque,
  part: number,
  cible: CibleRepas,
  catalogue: Catalogue,
): number {
  if (cible.proteinG === null || cible.proteinG <= 0) return 0;
  const vise = cible.proteinG * part;
  const p = pese(ajusterRepas(r, part, cible, catalogue).lignes, catalogue).proteinG;
  return Math.round(Math.abs(p / vise - 1) * 10);
}

/** Part des aliments du repas que la personne a déclarés (0 à 1). */
function scoreDe(repas: RepasBibliotheque, preferes: ReadonlySet<string>): number {
  if (repas.lignes.length === 0) return 0;
  return repas.lignes.filter((l) => preferes.has(l.foodId)).length / repas.lignes.length;
}

/** §3 — les aliments « un repas par jour » que ce repas contient. */
function alimentsLimites(r: RepasBibliotheque): string[] {
  return UN_REPAS_PAR_JOUR.filter((a) => r.lignes.some((l) => l.foodId === a));
}

/** §3 — les identifiants des repas choisis, jour par jour, créneau par créneau. */
export function choisirRepasSemaine(
  preferes: readonly string[],
  cible: CibleRepas,
  catalogue: Catalogue,
  /** §4 — les aliments que la personne ne mange pas. */
  exclus: ReadonlySet<string> = new Set(),
  /** §1 — les créneaux à composer (4 repas par défaut). */
  creneaux: readonly Creneau[] = creneauxDe(NOMBRE_DE_REPAS_PAR_DEFAUT),
): readonly Partial<Record<RepasId, string>>[] {
  const aime = new Set(preferes);
  const servis = new Map<string, number>();
  const ordre = new Map(BIBLIOTHEQUE_REPAS.map((r, i) => [r.id, i]));
  const parId = new Map(BIBLIOTHEQUE_REPAS.map((r) => [r.id, r]));
  const jours: Partial<Record<RepasId, string>>[] = [];

  for (let j = 0; j < 7; j++) {
    const jour: Partial<Record<RepasId, string>> = {};
    const aujourdhui = new Set<string>();
    for (const { repas: creneau, part } of creneaux) {
      const veille = jours[j - 1]?.[creneau];
      // Un repas qui ne tient pas sa part n'entre pas dans la semaine (il
      // reste dans la bibliothèque) ; à défaut, on relâche les règles une à
      // une plutôt que de laisser le créneau vide.
      // §4 — un repas écarté n'entre jamais, même pour remplir un créneau.
      const tous = repasPourCreneau(creneau).filter((r) => !repasExclu(r, exclus));
      const tenus = tous.filter((r) =>
        tientSaPart(ajusterRepas(r, part, cible, catalogue), part, cible, catalogue),
      );
      const libres = (l: RepasBibliotheque[]) => l.filter((r) => !aujourdhui.has(r.id));
      // §3 — au plus un repas au tofu par jour : relâché en tout dernier.
      const dejaServis = new Set([...aujourdhui].flatMap((id) => alimentsLimites(parId.get(id)!)));
      const sobres = (l: RepasBibliotheque[]) =>
        l.filter((r) => alimentsLimites(r).every((a) => !dejaServis.has(a)));
      const pool =
        [
          sobres(libres(tenus).filter((r) => r.id !== veille)),
          sobres(libres(tenus)),
          sobres(libres(tous).filter((r) => r.id !== veille)),
          sobres(libres(tous)),
          libres(tenus),
          libres(tous),
        ].find((l) => l.length > 0) ?? tous;
      const ecartP = new Map(pool.map((r) => [r.id, ecartProteines(r, part, cible, catalogue)]));
      const choisi = [...pool].sort(
        (x, y) =>
          ecartP.get(x.id)! - ecartP.get(y.id)! ||
          (servis.get(x.id) ?? 0) - (servis.get(y.id) ?? 0) ||
          scoreDe(y, aime) - scoreDe(x, aime) ||
          ordre.get(x.id)! - ordre.get(y.id)!,
      )[0];
      if (choisi === undefined) continue;
      jour[creneau] = choisi.id;
      aujourdhui.add(choisi.id);
      servis.set(choisi.id, (servis.get(choisi.id) ?? 0) + 1);
    }
    jours.push(jour);
  }
  return jours;
}

/** La semaine complète, quantités ajustées. */
export function composerSemaine(
  cible: CibleRepas,
  preferes: readonly string[],
  catalogue: Catalogue,
  aujourdhui: string,
  exclus: ReadonlySet<string> = new Set(),
  /** §1 — 4, 5 ou 6 repas par jour. */
  nombre: NombreRepas = NOMBRE_DE_REPAS_PAR_DEFAUT,
  /** Pour mesurer d'autres répartitions : jamais passé par l'appli. */
  creneaux: readonly Creneau[] = creneauxDe(nombre),
  /** §5 — la cible des jours de repos (perte, maintien). */
  repos?: ReposSemaine,
): SemaineRepas {
  const parId = new Map(BIBLIOTHEQUE_REPAS.map((r) => [r.id, r]));
  const jours = choisirRepasSemaine(preferes, cible, catalogue, exclus, creneaux).map(
    (choix, jour) => {
      // Mêmes repas, quantités ajustées à la cible DU jour (repos ou entraînement).
      const duJour = cibleDuJourDeSemaine({ cible, repos }, jour);
      const journee: Partial<Record<RepasId, readonly LignePerso[]>> = {};
      for (const { repas: creneau, part } of creneaux) {
        const r = parId.get(choix[creneau] ?? '');
        if (r !== undefined) journee[creneau] = ajusterRepas(r, part, duJour, catalogue).lignes;
      }
      return journee as JourneePerso;
    },
  );
  return {
    jours,
    cible,
    creeLe: aujourdhui,
    // 4 repas : le champ reste absent, la semaine garde sa forme d'avant.
    ...(nombre === NOMBRE_DE_REPAS_PAR_DEFAUT ? {} : { repasParJour: nombre }),
    ...(repos === undefined ? {} : { repos }),
  };
}

/**
 * « Ce menu tous les jours » (Guillaume, 30 novembre : « si je veux manger
 * la même chose toute la semaine ») — les repas du jour `source`, quantités
 * comprises, posés sur les six autres jours. Un jour dont la cible DIFFÈRE
 * (jour de repos, §5) reçoit les mêmes plats, chaque repas remis à sa part
 * de SA cible ; un repas hors des créneaux de la semaine est copié tel quel.
 */
export function copierJourSurSemaine(
  semaine: SemaineRepas,
  source: number,
  catalogue: Catalogue,
): SemaineRepas {
  const modele = semaine.jours[source] ?? {};
  const cibleSource = cibleDuJourDeSemaine(semaine, source);
  const nombre = nombreDeRepas(semaine);
  return {
    ...semaine,
    jours: semaine.jours.map((jour, i) => {
      if (i === source) return jour;
      const cible = cibleDuJourDeSemaine(semaine, i);
      if (cible.kcal === cibleSource.kcal && cible.proteinG === cibleSource.proteinG) return modele;
      const journee: Partial<Record<RepasId, readonly LignePerso[]>> = {};
      for (const [creneau, lignes] of Object.entries(modele) as [
        RepasId,
        readonly LignePerso[],
      ][]) {
        const part = partDe(creneau, nombre);
        journee[creneau] =
          part === null
            ? lignes
            : ajusterRepas(
                { id: 'copie', nom: '', creneaux: [creneau], lignes },
                part,
                cible,
                catalogue,
              ).lignes;
      }
      return journee as JourneePerso;
    }),
  };
}

/** Les sept jours portent-ils déjà les repas du jour `source` (mêmes aliments) ? */
export function semaineSuitLeJour(semaine: SemaineRepas, source: number): boolean {
  const plats = (j: JourneePerso | undefined) =>
    JSON.stringify(
      Object.entries(j ?? {})
        .filter(([, l]) => (l?.length ?? 0) > 0)
        .map(([c, l]) => [c, l!.map((x) => x.foodId)])
        .sort(),
    );
  const modele = plats(semaine.jours[source]);
  return semaine.jours.every((j) => plats(j) === modele);
}

/** La cible a-t-elle changé depuis que la semaine a été composée ? */
export function cibleAChange(
  semaine: SemaineRepas,
  actuelle: CibleRepas | null,
  /** §5 — la cible actuelle des jours de repos, si elle diffère. */
  reposActuel?: ReposSemaine,
): boolean {
  if (actuelle === null) return false;
  const differe = (a: CibleRepas, b: CibleRepas) => a.kcal !== b.kcal || a.proteinG !== b.proteinG;
  if (differe(actuelle, semaine.cible)) return true;
  const avant = semaine.repos;
  if (avant === undefined || reposActuel === undefined)
    return (avant === undefined) !== (reposActuel === undefined);
  return (
    differe(avant.cible, reposActuel.cible) ||
    avant.joursEntrainement.join() !== reposActuel.joursEntrainement.join()
  );
}

/** Le jour de la semaine d'une date AAAA-MM-JJ, 0 = lundi. */
export function jourDeSemaine(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return (new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay() + 6) % 7;
}

/**
 * Les repas COCHÉS « mangé » (Guillaume, 26 novembre : cocher un repas fait,
 * plutôt que de le ressaisir dans « Ce que j'ai mangé »). Ils vivent dans le
 * journal des repas pris (`mealLog`), sous une clé préfixée : aucun
 * identifiant du plan historique ne peut s'y confondre.
 */
const PREFIXE_FAIT = 'semaine:';

export const cleRepasFait = (repas: RepasId): string => `${PREFIXE_FAIT}${repas}`;

/** Les créneaux cochés, parmi les repas pris d'une date. */
export function repasFaits(pris: ReadonlySet<string>): Set<RepasId> {
  const out = new Set<RepasId>();
  for (const id of pris) {
    if (id.startsWith(PREFIXE_FAIT)) out.add(id.slice(PREFIXE_FAIT.length) as RepasId);
  }
  return out;
}

/** Ce que pèsent les repas cochés d'une journée — tels qu'ils sont à l'écran. */
export function mangeDesRepas(
  journee: JourneePerso,
  faits: ReadonlySet<RepasId>,
  catalogue: Catalogue,
): { kcal: number; proteinG: number; carbsG: number; fatG: number } {
  const t = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const repas of faits) {
    for (const l of journee[repas] ?? []) {
      const m = macrosDeLigne(l, catalogue);
      t.kcal += m.kcal;
      t.proteinG += m.proteinG;
      t.carbsG += m.carbsG;
      t.fatG += m.fatG;
    }
  }
  return t;
}

/** §6 — ce que dit l'encadré des protéines. */
export type AlerteProteines = {
  moyenneG: number;
  cibleG: number;
  nombre: NombreRepas;
  /** Le nombre de repas qui en placerait le plus, s'il gagne assez. */
  mieux: { nombre: NombreRepas; moyenneG: number } | null;
};

/** §6 — la moyenne quotidienne des protéines d'une semaine, arrondie. */
function moyenneProteines(semaine: Pick<SemaineRepas, 'jours'>, catalogue: Catalogue): number {
  const jours = semaine.jours;
  if (jours.length === 0) return 0;
  const total = jours.reduce((a, j) => a + macrosDeJournee(j, catalogue).proteinG, 0);
  return Math.round(total / jours.length);
}

/**
 * §6 — l'encadré, ou `null` : la semaine affichée tient ses protéines à 90 %
 * près, ou la cible n'en a pas. Le nombre proposé est recalculé sur une
 * semaine neuve (mêmes aliments, mêmes exclusions) : rien n'est enregistré.
 */
export function alerteProteines(
  semaine: SemaineRepas,
  preferes: readonly string[],
  catalogue: Catalogue,
  exclus: ReadonlySet<string> = new Set(),
): AlerteProteines | null {
  const cibleG = semaine.cible.proteinG;
  if (cibleG === null || cibleG <= 0) return null;
  const moyenneG = moyenneProteines(semaine, catalogue);
  if (moyenneG >= cibleG * ALERTE_PROTEINES.seuil) return null;
  const nombre = nombreDeRepas(semaine);
  let mieux: AlerteProteines['mieux'] = null;
  for (const n of nombresPossibles(semaine.cible.kcal).filter((x) => x > nombre)) {
    const m = moyenneProteines(
      composerSemaine(
        semaine.cible,
        preferes,
        catalogue,
        semaine.creeLe,
        exclus,
        n,
        creneauxDe(n),
        semaine.repos,
      ),
      catalogue,
    );
    if (m - moyenneG >= ALERTE_PROTEINES.gainMinimalG && (mieux === null || m > mieux.moyenneG))
      mieux = { nombre: n, moyenneG: m };
  }
  return { moyenneG, cibleG, nombre, mieux };
}

/** §6 — le texte de l'encadré, mot pour mot. */
export function phraseAlerteProteines(a: AlerteProteines): string {
  const debut = `Tes protéines ne sont pas atteintes : ${String(a.moyenneG)} g par jour en moyenne pour ${String(a.cibleG)} g visés.`;
  return a.mieux === null
    ? `${debut} Avec des portions réalistes et ce que tu ne manges pas, la bibliothèque ne peut pas monter plus haut, même avec plus de repas. « Changer ce repas » reste possible.`
    : `${debut} Avec ${String(a.nombre)} repas par jour, il faudrait des portions trop grosses pour être mangées : MAJK les limite à des quantités réalistes. Avec ${String(a.mieux.nombre)} repas, ta semaine monterait à environ ${String(a.mieux.moyenneG)} g. C’est toi qui décides.`;
}
