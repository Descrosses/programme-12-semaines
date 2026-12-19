import { noterDemarrage } from '../state/mesuresUsage';
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { PropositionsExercice } from '../components/PropositionsExercice';
import { RappelSauvegarde } from '../components/RappelSauvegarde';
import {
  shouldRemindSession,
  missingPrescribedSets,
  previousUniformLoad,
  hasRecordedEffort,
  canResumePreviousLoad,
} from '../engine/partialSession';
import { ExerciseCard, type SetPayload } from '../components/ExerciseCard';
import { Icon } from '../components/Icon';
import { ExerciseNote } from '../components/ExerciseNote';
import { ExercisePanel } from '../components/ExercisePanel';
import { SupersetCard } from '../components/SupersetCard';
import { LigneBloc } from '../components/LigneBloc';
import { Visuel } from '../components/Visuel';
import { ReadinessSection } from '../components/ReadinessSection';
import { WarmupSection } from '../components/WarmupSection';
import { DAY_LABELS, type DayIndex, type WeekIndex } from '../data/types';
import { humanDateShort } from '../engine/calendar';
import { fr, setSummary } from '../engine/format';
import {
  clockLabel,
  durationVerdict,
  elapsedMin,
  gapLabel,
  isRunning,
} from '../engine/sessionClock';
import type { ResolvedExercise } from '../engine/getSession';
import { bestJump, readiness as computeReadiness } from '../engine/readiness';
import {
  addSessionExercise,
  cancelSessionExercise,
  commitAllDrafts,
  resetSessionClock,
  setsOnSessionExercise,
  saveReadiness,
  deciderAlignement,
  maximaDuCombineInitial,
  reporterAuCombine,
  saveSet,
  marquerExplosifFait,
  startSession,
  toggleWarmupItem,
  updateSession,
  toutesLesSeries,
  tousLesCycles,
} from '../db/repo';
import {
  additionChip,
  prefillFrom,
  previousAdditions,
  previousReplacement,
  type CustomSpec,
} from '../engine/customExercise';
import { EXERCISES } from '../data/exercises';
import { groupSupersets, type Bloc } from '../engine/superset';
import {
  avancementDuBloc,
  blocEnCours,
  blocOuvert,
  echauffementReplie,
  exercicesDuBloc,
  explosifsEnAttente,
  SANS_ATTENTE,
  idDuBloc,
  ligneRepliee,
} from '../engine/seanceAllegee';
import type { Work } from '../data/types';
import { useNow } from '../state/useNow';
import type { RestTimer } from '../state/useRestTimer';
import { useSessionData } from '../state/useSessionData';
import { etiquetteRole, progressionSeance, recapAjustements } from '../engine/apercuSeance';
import { BilanDeSeance } from '../components/BilanDeSeance';
import { cloreApresSeance } from '../db/finDeCycle';
import { bilanDeSeance, type BilanSeance } from '../engine/progres';
import { RecordsSeanceContext, recordsParSerie, uniteParDefaut } from '../state/recordsSeance';
import type { SetRow } from '../db/db';
import styles from './Session.module.css';
import { sauvegardeAuto } from '../cloud/sauvegarde';

/**
 * Écran séance.
 *
 * Ordre de lecture voulu : où j'en suis → échauffement → readiness → les
 * exercices → notes → terminer. Rien à chercher, rien à faire défiler deux
 * fois pour retrouver la charge.
 */
export function SessionScreen({
  week,
  day,
  timer,
  onBack,
  onCycleTermine,
}: {
  week: WeekIndex;
  day: DayIndex;
  timer: RestTimer;
  onBack: () => void;
  /** La séance vient de clore son cycle : ouvrir « Cycle terminé » (`regles-fin-de-cycle.md`). */
  onCycleTermine?: (cycleId: number) => void;
}) {
  const data = useSessionData(week, day);
  const [resetDemande, setResetDemande] = useState(false);
  const [reminderHidden, setReminderHidden] = useState(false);
  /*
   * Quel panneau est ouvert : `{ remplace: id }` pour un remplacement,
   * `{ ajout: true }` pour un ajout, `null` pour aucun. Un seul à la fois —
   * deux panneaux superposés sur un écran de 390 px ne se ferment plus.
   */
  const [panneau, setPanneau] = useState<{ remplace?: string; ajout?: true } | null>(null);
  const [annuleCustom, setAnnuleCustom] = useState<{ id: number; series: number } | null>(null);
  /*
   * Le chrono ne tourne que pendant la séance. Terminée, sa durée est figée en
   * base : plus rien à recalculer, donc plus d'intervalle qui tourne.
   */
  const now = useNow(isRunning(data.row ?? {}));
  /*
   * Progrès (`regles-progres.md`, lot 1). Les records se jugent sur TOUT
   * l'historique du téléphone, pas sur le cycle : on le relit à chaque série
   * enregistrée. Le bilan, lui, s'affiche après « Séance terminée ».
   */
  const [historique, setHistorique] = useState<SetRow[]>([]);
  const [bilan, setBilan] = useState<BilanSeance | null>(null);
  /**
   * Le cycle que cette séance vient de CLORE (`regles-fin-de-cycle.md` §1) :
   * c'était la dernière du programme. « Continuer » ouvre alors l'écran
   * « Cycle terminé » au lieu de la Semaine.
   */
  const [cycleClos, setCycleClos] = useState<number | null>(null);
  useEffect(() => {
    let vivant = true;
    void toutesLesSeries().then(
      (series) => {
        if (vivant) setHistorique(series);
      },
      () => undefined,
    );
    return () => {
      vivant = false;
    };
  }, [data.savedSets]);
  const idSeance = data.row?.id;
  const records = useMemo(() => recordsParSerie(historique, idSeance), [historique, idSeance]);

  /*
   * La séance allégée (`regles-seance-allegee.md`, variante B) : UN bloc
   * ouvert, celui en cours ; les autres sur une ligne.
   *
   * - `ouvertsALaMain` : les lignes que la personne a rouvertes elle-même
   *   (corriger une série faite, faire un exercice avant son tour) ;
   * - `enAttente` : les contrastes dont le saut reste à faire — leur carte ne
   *   se replie pas en emportant le bouton du saut. Lu dans les SÉRIES
   *   (`explosifFait`), pas dans un état d'écran : il survit à un aller-retour ;
   * - l'échauffement et le readiness se replient une fois faits (§4).
   *
   * Rien de tout cela n'est enregistré : c'est de l'affichage.
   */
  const [ouvertsALaMain, setOuvertsALaMain] = useState<ReadonlySet<string>>(() => new Set());
  const [echauffementChoix, setEchauffementChoix] = useState<boolean | null>(null);
  const [readinessOuvert, setReadinessOuvert] = useState(false);
  /*
   * Les exercices, regroupés : les paires marquées par le programme tombent
   * dans un seul encadré, le reste s'affiche carte par carte. Le regroupement
   * se fait ICI, sur la liste déjà résolue — donc après les règles de bloc, le
   * deload, les suspensions et les remplacements. Une paire dont une moitié a
   * disparu en chemin ne forme plus de paire, et l'autre moitié s'affiche
   * seule, normalement.
   */
  const blocs = useMemo(
    () => (data.session ? groupSupersets(data.session.exercises) : []),
    [data.session],
  );
  const enAttente = useMemo(
    () =>
      data.session ? explosifsEnAttente(data.session.exercises, data.savedSets) : SANS_ATTENTE,
    [data.session, data.savedSets],
  );
  const enCoursId = data.loading ? null : blocEnCours(blocs, data.savedSets, enAttente);
  /*
   * Un bloc vient d'être fini : sa carte se replie, celle du suivant s'ouvre.
   * Sans recalage, la page raccourcit SOUS le doigt et l'écran tombe au
   * milieu de la carte suivante (Safari ne retient pas la position). On cale
   * donc l'écran sur la ligne de l'exercice fini : la carte suivante est juste
   * dessous. Un saut net, pas un défilement animé — et jamais à l'ouverture.
   */
  const blocPrecedent = useRef<string | null>(null);
  useLayoutEffect(() => {
    const avant = blocPrecedent.current;
    blocPrecedent.current = enCoursId;
    if (avant === null || avant === enCoursId) return;
    const fini = blocs.find((b) => idDuBloc(b) === avant);
    if (fini === undefined || avancementDuBloc(fini, data.savedSets, enAttente).etat !== 'fait') {
      return;
    }
    // Ouvert à la main avant de devenir « en cours » : fini, il se replie quand même.
    setOuvertsALaMain((s) => {
      if (!s.has(avant)) return s;
      const n = new Set(s);
      n.delete(avant);
      return n;
    });
    document.getElementById(`bloc-${avant}`)?.scrollIntoView({ block: 'start' });
  }, [enCoursId, blocs, data.savedSets, enAttente]);

  if (data.loading) {
    return <div className={styles.loading}>Chargement…</div>;
  }

  if (!data.session) {
    return (
      <div className={styles.screen}>
        <header className={styles.header}>
          <button type="button" className={styles.back} onClick={onBack}>
            <Icon name="arrow-left" size="18px" />
            Retour
          </button>
          <h1 className={styles.title}>Repos</h1>
          <span className={styles.titleRule} aria-hidden="true" />
          <div className={styles.meta}>
            <span className={styles.metaItem}>Pas de séance prévue ce jour-là.</span>
          </div>
        </header>
      </div>
    );
  }

  const { session, row } = data;
  const overrides = row?.loadOverrides ?? {};
  const doneSets = Object.values(data.savedSets).flat().filter(hasRecordedEffort).length;
  const plannedSets = session.exercises.reduce((n, e) => n + e.sets, 0);
  const recap = recapAjustements(session.exercises, overrides);
  const avancement = progressionSeance(session.exercises, data.savedSets);
  /** « 03 » : la place d'un bloc replié, celle de son premier exercice. */
  const numeroDe = (bloc: Bloc): string => {
    const premier = exercicesDuBloc(bloc)[0];
    const i = session.exercises.findIndex((e) => e.id === premier?.id);
    return String(i + 1).padStart(2, '0');
  };
  /** Le record de la séance sur un bloc : il reste dit sur sa ligne repliée. */
  const recordDe = (bloc: Bloc): string | null => {
    for (const ex of exercicesDuBloc(bloc)) {
      for (const serie of data.savedSets[ex.id] ?? []) {
        const record = serie.id === undefined ? undefined : records.get(serie.id);
        if (record !== undefined) return record;
      }
    }
    return null;
  };
  const basculerBloc = (id: string, ouvrir: boolean) =>
    setOuvertsALaMain((s) => {
      const n = new Set(s);
      if (ouvrir) n.add(id);
      else n.delete(id);
      return n;
    });
  /** La place d'un exercice dans la séance, comme l'annonce l'écran Aujourd'hui. */
  const repereDe = (ex: ResolvedExercise): string | null => {
    const i = session.exercises.findIndex((e) => e.id === ex.id);
    if (i < 0) return null;
    const etiquette = etiquetteRole(ex.def.role);
    const numero = `Exercice ${String(i + 1).padStart(2, '0')}`;
    return etiquette === null ? numero : `${numero} · ${etiquette}`;
  };
  /*
   * `SessionExerciseRow` satisfait `CustomRow` — elle porte en plus le
   * `sessionId`, dont le moteur n'a pas besoin et qu'il ne regarde pas. Pas de
   * conversion : le moteur reste pur, l'écran garde ce qu'il lui faut.
   */
  const tousRows = data.customRows;
  const duJour = tousRows.filter((r) => r.sessionId === row?.id);
  /** Une séance terminée est un fait enregistré : on ne la réécrit plus. */
  const enCours = row?.status !== 'done';
  /*
   * Les exercices déjà choisis une fois, pour les proposer en tête du
   * panneau — le plus récent d'abord. S'il a remplacé le squat par un Hack
   * Squat la semaine dernière, c'est très probablement ce qu'il rechoisira.
   */
  const dejaUtilises = tousRows.map((r) => ({
    exerciseId: r.exerciseId,
    name: r.name,
    at: r.at,
  }));
  const ajoutsPasses = previousAdditions(tousRows, { week, day });
  const chrono = row ? clockLabel(row, now) : null;
  const reel = row ? elapsedMin(row, now) : null;
  const verdict = reel === null ? null : durationVerdict(reel, session.plannedMin);
  const reminder = shouldRemindSession({
    startedAt: row?.startedAt,
    finishedAt: row?.finishedAt,
    now,
    plannedMin: session.plannedMin,
    addedExercise: duJour.some((r) => r.kind === 'add'),
    dismissed: reminderHidden || !!row?.overrunReminderDismissed,
  });
  const previous = data.previousSession;
  const previousIncomplete =
    !!previous &&
    previous.cycleId === row?.cycleId &&
    row?.partialFollowupChoice === undefined &&
    data.previousIncompleteExerciseIds.length > 0;
  const affected = data.previousIncompleteExerciseIds;
  async function chooseFollowup(choice: 'programme' | 'previous') {
    if (!row?.id || !previous?.id) return;
    if (choice === 'previous') {
      const next = { ...overrides };
      for (const ex of session.exercises) {
        if (!affected.includes(ex.id) || ex.load.kg === null) continue;
        const past = data.previousSets.filter((s) => s.exerciseId === ex.id);
        const kg = previousUniformLoad(past);
        if (
          canResumePreviousLoad({
            previousBlock: data.previousBlock ?? 'unknown',
            currentBlock: session.block,
            currentKg: ex.load.kg,
            previousKg: kg,
            previousFailed: past.some((s) => s.failed),
            hasVariablePrescriptions: !!ex.ramp || !!ex.paliersSansMax,
          })
        )
          next[ex.id] = kg!;
      }
      await updateSession(row.id, { loadOverrides: next, partialFollowupChoice: choice });
    } else {
      await updateSession(row.id, { partialFollowupChoice: choice });
    }
    await data.reload();
  }
  async function dismissReminder() {
    setReminderHidden(true);
    if (row?.id) await updateSession(row.id, { overrunReminderDismissed: true });
  }

  async function handleSaveSet(ex: ResolvedExercise, payload: SetPayload) {
    /*
     * Valider une série, c'est s'entraîner : la ligne de séance naît ICI si
     * l'écran n'a fait que l'afficher jusque-là. Et si le bouton « Démarrer »
     * a été oublié, le chrono part ici aussi. `startSession` est idempotent —
     * une séance déjà commencée garde son heure de début, et la série qui
     * suit ne la repousse pas.
     */
    const id = await data.ensureRow();
    /*
     * Pas de ligne de séance (pas de date de début) : rien ne peut être écrit.
     * Revenir sans rien dire faisait passer la série pour validée (P1-B).
     */
    if (id === null) {
      throw new Error('séance sans date — pose la date de début dans les Réglages');
    }
    // Mesures d'usage : la séance démarre à cette série (« Démarrer » oublié).
    if (row?.startedAt === undefined && row?.status !== 'done') noterDemarrage();
    await startSession(id);
    await saveSet({
      sessionId: id,
      exerciseId: ex.id,
      week,
      day,
      date: data.date,
      setIndex: payload.setIndex,
      /*
       * Le plan du TABLEAU, pas le chiffre affiché.
       *
       * Le décalage cumulé se mesure « ce que j'ai fait moins ce que le plan
       * annonçait ». Si on enregistrait ici la charge déjà recalée, on
       * écrirait « prévu 130, fait 130 » : l'écart retomberait à zéro et la
       * semaine suivante le plan repartirait du prévisionnel. Une charge
       * saisie à la main, elle, remplace bien le plan — c'est un choix
       * explicite de Guillaume, pas un recalage automatique.
       */
      plannedKg:
        overrides[ex.id] ??
        // Programme importé : la charge que le document écrit pour CETTE série.
        ex.objectifsParSerie?.[payload.setIndex]?.kg ??
        ex.planKg ??
        ex.load.kg,
      plannedReps: repsPrevues(ex.objectifsParSerie?.[payload.setIndex]?.work ?? ex.work),
      targetRPE: ex.targetRPE,
      actualKg: payload.actualKg,
      actualReps: payload.actualReps,
      actualRpe: payload.actualRpe,
      measureValue: payload.measureValue,
      measureUnit: payload.measureUnit,
      failed: payload.failed,
      secondReps: payload.secondReps,
      secondKg: payload.secondKg,
      // MASS FORCE (lot 6) : la cible du jour voyage avec la série.
      ...(ex.chargeCible?.kind === 'calculee'
        ? { pctPrescrit: ex.chargeCible.pctCible, kgCible: ex.chargeCible.kgCible }
        : {}),
      ...(payload.rirSaisi == null ? {} : { rirSaisi: payload.rirSaisi }),
      // Contraste : le saut qui suit cette série lourde reste à faire.
      ...(payload.explosifAFaire === true ? { explosifFait: false } : {}),
    });
    /* Un jour de combine, le résultat part aussi dans la fiche Combine :
       plus besoin de le ressaisir en face du test. */
    await reporterAuCombine(id, week, ex.id);
    await data.reload();
  }

  /** Contraste : le mouvement explosif qui suit une série lourde est fait. */
  async function handleExplosifFait(ex: ResolvedExercise, setIndex: number) {
    const id = row?.id;
    if (id === undefined) throw new Error('séance introuvable');
    await marquerExplosifFait(id, ex.id, setIndex);
    await data.reload();
  }

  async function handleStart() {
    const id = await data.ensureRow();
    if (id === null) return;
    // Mesures d'usage : l'écart entre l'ouverture de l'appli et ce geste.
    if (row?.startedAt === undefined) noterDemarrage();
    await startSession(id);
    await data.reload();
  }

  async function handleOverride(exId: string, kg: number | null) {
    const id = await data.ensureRow();
    if (id === null) return;
    const next = { ...overrides };
    if (kg === null) delete next[exId];
    else next[exId] = kg;
    await updateSession(id, { loadOverrides: next });
    await data.reload();
  }

  async function handleWarmup(itemId: string) {
    const id = await data.ensureRow();
    if (id === null) return;
    await toggleWarmupItem(id, itemId);
    await data.reload();
  }

  async function handleReadiness(attempts: Array<number | null>) {
    const best = bestJump(attempts);
    const result = computeReadiness(data.baselineCm, best);
    if (best === null || !result) return;
    await saveReadiness({
      date: data.date,
      week,
      day,
      attempts,
      jumpCm: best,
      level: result.level,
      pctDelta: result.pctDelta,
    });
    await data.reload();
  }

  /**
   * Enregistre un remplacement ou un ajout — immédiatement.
   *
   * Pas de « brouillon » ici : contrairement à une remarque, un exercice de
   * séance n'est pas une phrase en cours de frappe. Il est choisi en un geste
   * et sert tout de suite à saisir des séries.
   */
  async function handleSaveCustom(spec: CustomSpec) {
    const id = await data.ensureRow();
    if (id === null) return;
    const remplace = panneau?.remplace ?? null;
    await addSessionExercise({
      sessionId: id,
      week,
      day,
      date: data.date ?? '',
      kind: remplace ? 'replace' : 'add',
      originalExerciseId: remplace,
      ...spec,
    });
    setPanneau(null);
    await data.reload();
  }

  /**
   * Annule un remplacement ou un ajout — et les séries qui s'y rattachaient.
   *
   * Les deux ensemble. Retirer la ligne seule laisserait en base des séries
   * attachées à un exercice absent de la séance : invisibles à l'écran, mais
   * bien présentes dans l'historique du mouvement et dans sa progression.
   * D'où la confirmation, qui dit combien de séries partent.
   */
  async function handleCancelCustom(id: number) {
    const series = await setsOnSessionExercise(
      row?.id ?? -1,
      data.customRows.find((r) => r.id === id)?.exerciseId ?? '',
    );
    if (series === 0) {
      await cancelSessionExercise(id);
      await data.reload();
      return;
    }
    setAnnuleCustom({ id, series });
  }

  async function confirmCancelCustom() {
    if (!annuleCustom) return;
    await cancelSessionExercise(annuleCustom.id);
    setAnnuleCustom(null);
    await data.reload();
  }

  async function handleResetClock() {
    if (!row?.id) return;
    await resetSessionClock(row.id);
    setResetDemande(false);
    await data.reload();
  }

  /**
   * « Séance terminée » ramène à la vue Semaine : ce qu'on veut voir juste
   * après avoir rangé les disques, c'est l'état des 5 jours et le prochain à
   * faire — pas l'écran qu'on vient de finir. Dé-cocher, à l'inverse, sert à
   * corriger une saisie : on reste alors sur place.
   */
  async function handleFinish() {
    /*
     * Cocher « Séance terminée » est un geste d'entraînement comme un autre :
     * la ligne naît ici si Guillaume n'a rien saisi — une séance faite sans
     * noter ses charges reste une séance faite.
     */
    const id = await data.ensureRow();
    if (id === null) return;
    const finishing = row?.status !== 'done';
    /*
     * `finishedAt` n'est posé qu'en TERMINANT. Avant, il était réécrit aussi
     * en décochant — donc une correction de saisie faite le lendemain
     * rallongeait la séance d'une journée entière. En décochant, on l'efface :
     * la séance reprend, et son chrono repart de son vrai début.
     */
    /*
     * Filet du bouton « Ajouter cette remarque » : une phrase laissée dans un
     * champ est la seule chose que le découpage brouillon / historique pourrait
     * faire perdre. En terminant la séance, on ajoute ce qui restait.
     */
    if (finishing) await commitAllDrafts(week, day);
    const incompleteExerciseIds = finishing
      ? missingPrescribedSets(session.exercises, data.savedSets)
      : [];
    const fin = Date.now();
    await updateSession(id, {
      status: finishing ? 'done' : 'planned',
      finishedAt: finishing ? fin : undefined,
      incompleteExerciseIds,
    });
    if (finishing) {
      /* Combine initial : les 1RM mesurés deviennent tes maxima (Réglages).
         À la FIN de la séance seulement : pendant le test, les paliers
         restent calculés sur l'estimation de départ. */
      if (week === 0) await maximaDuCombineInitial();
      /*
       * La DERNIÈRE séance du programme clôt le cycle (`regles-fin-de-cycle.md`
       * §1). Avant la sauvegarde : elle part avec le cycle « terminé ». Une
       * clôture qui échoue ne retient personne : la séance, elle, est faite.
       */
      const clos = await cloreApresSeance(week, day).catch(() => null);
      if (clos !== null) setCycleClos(clos);
      const sortir = () => (clos !== null && onCycleTermine ? onCycleTermine(clos) : onBack());
      // Compte en ligne : la séance part en sauvegarde, sans rien attendre.
      sauvegardeAuto();
      timer.skip();
      /*
       * Le bilan (`regles-progres.md` §3) avant de revenir à la Semaine. S'il
       * ne peut pas être calculé, on revient à la Semaine comme avant : un
       * bilan raté ne doit jamais retenir quelqu'un sur une séance finie.
       */
      try {
        const [toutes, cycles] = await Promise.all([toutesLesSeries(), tousLesCycles()]);
        /*
         * « Par rapport à la dernière fois » ne compare qu'au MÊME programme
         * (Guillaume, 16 décembre : le Roman side bench de MASS CONGESTION se
         * comparait à celui de POWER). Les records, eux, restent sur tout
         * l'historique (§1 du .md).
         */
        const programmeDe = new Map(cycles.map((c) => [c.id, c.programmeId]));
        const cycleIci = toutes.find((s) => s.sessionId === id)?.cycleId;
        const programmeIci = cycleIci === undefined ? undefined : programmeDe.get(cycleIci);
        setBilan(
          bilanDeSeance(
            toutes,
            {
              id,
              ...(row?.startedAt !== undefined ? { startedAt: row.startedAt } : {}),
              finishedAt: fin,
              seriesPrevues: plannedSets > 0 ? plannedSets : null,
            },
            uniteParDefaut,
            (s) =>
              programmeIci !== undefined &&
              s.cycleId !== undefined &&
              programmeDe.get(s.cycleId) === programmeIci,
          ),
        );
      } catch {
        sortir();
      }
      return;
    }
    await data.reload();
  }

  /*
   * « Séance non faite » : on passe à la suivante sans décaler le calendrier.
   *
   * La séance est marquée « sautée », rien n'est effacé : ses séries
   * éventuelles restent en base, et la progression ignore déjà une séance
   * sautée. Le geste se défait — et terminer la séance malgré tout la passe
   * en « faite ».
   */
  async function handleNonFaite() {
    const id = await data.ensureRow();
    if (id === null) return;
    if (row?.status === 'skipped') {
      await updateSession(id, { status: 'planned' });
      await data.reload();
      return;
    }
    await updateSession(id, { status: 'skipped', finishedAt: undefined });
    timer.skip();
    onBack();
  }

  /**
   * Une carte d'exercice, avec tout ce qui s'y rattache.
   *
   * Extraite en fonction parce qu'elle sert à deux endroits : seule, et à
   * l'intérieur d'un bloc d'alternance (où `sansSeries` range la saisie dans
   * le bloc). Une seule définition, donc aucun risque qu'un exercice perde sa
   * remarque ou son suivi de douleur selon l'endroit où il s'affiche.
   */
  /**
   * Les questions d'une station de superset, posées en tête de bloc (voir
   * `PropositionsExercice`). La carte de la station, rangée avant les tours,
   * ne les répète pas.
   */
  function propositions(ex: ResolvedExercise) {
    return (
      <PropositionsExercice
        key={`propositions-${ex.id}`}
        ex={ex}
        savedSets={data.savedSets[ex.id] ?? []}
        overrideKg={overrides[ex.id] ?? null}
        history={data.history[ex.id]}
        note={{ week, day, date: data.date ?? '' }}
        titre={ex.name}
        alignement={{
          decision: data.alignements[ex.id],
          onDecider: (d) =>
            void (async () => {
              await deciderAlignement(ex.id, d);
              await data.reload();
            })(),
        }}
        onOverride={(id, kg) => void handleOverride(id, kg)}
      />
    );
  }

  function carte(ex: ResolvedExercise, sansSeries: boolean) {
    const custom = duJour.find((r) => r.exerciseId === ex.id) ?? null;
    const original = custom?.originalExerciseId ?? null;
    return (
      <div key={ex.id}>
        <ExerciseCard
          ex={ex}
          savedSets={data.savedSets[ex.id] ?? []}
          overrideKg={overrides[ex.id] ?? null}
          history={data.history[ex.id]}
          alignement={{
            decision: data.alignements[ex.id],
            onDecider: (d) =>
              void (async () => {
                await deciderAlignement(ex.id, d);
                await data.reload();
              })(),
          }}
          timer={timer}
          media={data.date ? { week, day, date: data.date } : null}
          note={{ week, day, date: data.date ?? '' }}
          hideSets={sansSeries}
          repere={repereDe(ex)}
          {...(data.ambiance === null ? {} : { ambiance: data.ambiance })}
          onExplosifFait={handleExplosifFait}
          custom={
            custom
              ? {
                  row: custom,
                  originalName: original ? (EXERCISES[original]?.name ?? original) : null,
                }
              : null
          }
          prevReplacement={previousReplacement(tousRows, {
            exerciseId: custom?.originalExerciseId ?? ex.id,
            week,
            day,
          })}
          /*
           * Remplaçable tant que la séance n'est pas terminée. Après, la
           * séance est un fait enregistré : on ne réécrit pas ce qu'on a fait,
           * on corrige éventuellement les séries.
           */
          onReplace={enCours && !custom ? () => setPanneau({ remplace: ex.id }) : undefined}
          onCancelCustom={
            enCours && custom?.id !== undefined
              ? () => void handleCancelCustom(custom.id!)
              : undefined
          }
          onSaveSet={handleSaveSet}
          onOverride={(id, kg) => void handleOverride(id, kg)}
        />

        {panneau?.remplace === ex.id && (
          <ExercisePanel
            titre={`Remplacer ${ex.name}`}
            sousTitre="L’exercice prévu reste au programme. La semaine prochaine, il revient."
            initial={prefillFrom(ex)}
            used={dejaUtilises}
            onCancel={() => setPanneau(null)}
            onSave={(spec) => void handleSaveCustom(spec)}
          />
        )}
      </div>
    );
  }

  return (
    <RecordsSeanceContext.Provider value={records}>
      <div className={`${styles.screen} ${styles.ecranSeance}`}>
        <header className={`${styles.header} ${styles.enteteSeance}`}>
          {data.entete !== null && (
            <Visuel nom={data.entete} className={styles.enteteFond} sizes="100vw" prioritaire />
          )}
          <button type="button" className={styles.back} onClick={onBack}>
            <Icon name="arrow-left" size="18px" />
            Semaine {week}
          </button>
          <h1 className={styles.title}>{session.title}</h1>
          <span className={styles.titleRule} aria-hidden="true" />
          <div className={styles.meta}>
            {session.sansIntensite !== true && (
              <span
                className={`${styles.metaItem} ${styles.tag}`}
                style={{ '--bloc': session.blockColor } as CSSProperties}
              >
                {session.intensity}
              </span>
            )}
            {/*
            Le jour de la semaine et la date, dans une seule pastille. Ils
            étaient côte à côte mais séparés, et `humanDate` répète déjà le
            jour : on lisait « Lundi lundi 5 octobre ».
          */}
            <span className={`${styles.metaItem} ${styles.metaDate}`}>
              {data.date ? `${DAY_LABELS[day]} ${humanDateShort(data.date)}` : DAY_LABELS[day]}
            </span>
            {session.sansDuree !== true && (
              <span className={styles.metaItem}>
                Prévu <b>{session.durationLabel}</b>
              </span>
            )}
            {chrono !== null ? (
              <span className={`${styles.metaItem} ${styles.chrono}`}>
                <Icon name="stopwatch" size="14px" />
                <b className="tnum">{chrono}</b>
                {row?.status === 'done' ? '' : ' en cours'}
              </span>
            ) : (
              <span className={styles.metaItem}>
                <Icon name="stopwatch" size="14px" /> Pas commencée
              </span>
            )}
            {session.sansBloc !== true && (
              <span className={styles.metaItem}>
                {/* Le nom DU PROGRAMME (`blockName`) : POWER y met le nom de son
                    bloc, un programme importé le sien. Lire `BLOCKS` affichait
                    « Accumulation » (POWER) sous tous les programmes. */}
                Bloc <b>{session.blockName}</b>
              </span>
            )}
          </div>

          {data.trend.declining && <p className={styles.note}>{data.trend.message}</p>}
          {session.notes.map((n, i) => (
            <p key={i} className={styles.note}>
              {n}
            </p>
          ))}
        </header>

        {/*
        Où en est la séance — collé en haut pendant le défilement, parce que
        c'est entre deux séries, en bas de la page, qu'on se demande combien
        il en reste. Même règle que la carte grisée : un exercice est fait
        quand toutes ses séries prescrites sont validées.
      */}
        {avancement.total > 0 && (
          <div className={styles.avancement}>
            <div className={styles.avancementLigne}>
              <p className={styles.avancementTexte}>
                {/* Le participe s'accorde avec « exercices », pas avec le compte. */}
                <b className="tnum">{avancement.faits}</b> / {avancement.total}{' '}
                {avancement.total > 1 ? 'exercices terminés' : 'exercice terminé'}
              </p>
              {data.readiness && (
                <p className={styles.avancementTexte}>
                  Readiness{' '}
                  <b className={styles[`readiness_${data.readiness.level}`]}>
                    {data.readiness.level.toUpperCase()}
                  </b>
                </p>
              )}
            </div>
            <div
              className={styles.avancementBarre}
              style={{ '--n': avancement.total } as CSSProperties}
              aria-hidden="true"
            >
              {avancement.etats.map((e, i) => (
                <span
                  key={i}
                  className={`${styles.avancementPas} ${
                    e === 'fait'
                      ? styles.avancementFait
                      : e === 'en-cours'
                        ? styles.avancementEnCours
                        : ''
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/*
        Démarrer — explicite, parce qu'ouvrir n'est pas commencer.
        
        Le chrono partait à l'ouverture : consulter la séance du lendemain
        suffisait à le lancer. Il part maintenant d'ici, ou de la première
        série validée. L'échauffement compte donc dans la durée, ce qui est
        le but : c'est du temps de séance.
      */}
        {/* Avant toute écriture `row` est `null` : le bouton reste offert. */}
        {(row === null || (row.startedAt === undefined && row.status !== 'done')) && (
          <button type="button" className={styles.demarrer} onClick={() => void handleStart()}>
            <Icon name="play" size="20px" />
            Démarrer la séance
          </button>
        )}

        {session.warmup &&
          (() => {
            const coches = row?.warmupChecked ?? [];
            const replie = echauffementReplie({
              coches: session.warmup.items.filter((i) => coches.includes(i.id)).length,
              total: session.warmup.items.length,
              seriesValidees: doneSets,
              terminee: row?.status === 'done',
              choix: echauffementChoix,
            });
            return (
              <WarmupSection
                warmup={session.warmup}
                checked={coches}
                onToggle={(id) => void handleWarmup(id)}
                replie={replie}
                onBasculer={() => setEchauffementChoix(replie)}
              />
            );
          })()}

        {session.readinessTest && (
          <ReadinessSection
            baselineCm={data.baselineCm}
            attempts={data.readinessRow?.attempts ?? [null, null, null]}
            result={data.readiness}
            onSave={(a) => {
              setReadinessOuvert(false);
              void handleReadiness(a);
            }}
            replie={!readinessOuvert}
            onBasculer={() => setReadinessOuvert((v) => !v)}
          />
        )}

        {blocs.map((bloc, i) => {
          /*
           * Programme importé : l'intertitre du bloc du document (« SEANCE
           * ABDOS »), posé à chaque changement de section. POWER et MASS n'en
           * ont pas : rien ne s'affiche.
           */
          const section = sectionDe(bloc);
          const intertitre =
            section !== undefined && section !== (i > 0 ? sectionDe(blocs[i - 1]!) : undefined) ? (
              <h2 key={`section-${i}`} className={styles.sectionImportee}>
                {section}
              </h2>
            ) : null;
          /*
           * Un seul bloc ouvert : celui en cours (`regles-seance-allegee.md`
           * §2). Les autres tiennent sur une ligne qui se rouvre au toucher.
           * L'enveloppe garde le même identifiant ouverte ou repliée : c'est
           * sur elle que l'écran se cale quand un bloc vient d'être fini.
           */
          const av = avancementDuBloc(bloc, data.savedSets, enAttente);
          const ouvert = blocOuvert(av.id, enCoursId, ouvertsALaMain);
          const carteDuBloc = () =>
            bloc.kind === 'circuit' ? (
              /*
               * Deux mouvements menés ensemble : un seul encadré, les séries dans
               * l'ordre où elles se font. Les fiches des deux exercices — remarque,
               * douleur, consignes, remplacement — sont rendues DANS le bloc, par
               * les mêmes cartes que partout ailleurs, privées de leurs séries.
               */
              <SupersetCard
                key={`superset-${bloc.id}`}
                circuit={bloc}
                week={week}
                day={day}
                savedSets={data.savedSets}
                overrides={overrides}
                timer={timer}
                onSaveSet={handleSaveSet}
                fiches={<>{bloc.exs.map((ex) => carte(ex, true))}</>}
                propositions={<>{bloc.exs.map((ex) => propositions(ex))}</>}
              />
            ) : (
              carte(bloc.ex, false)
            );
          const contenu = (
            <div
              key={`bloc-${av.id}`}
              id={`bloc-${av.id}`}
              className={styles.blocSeance}
              data-bloc={ouvert ? 'ouvert' : 'replie'}
              data-etat={av.etat}
            >
              {ouvert ? (
                <>
                  {av.id !== enCoursId && (
                    <button
                      type="button"
                      className={styles.replierBloc}
                      onClick={() => basculerBloc(av.id, false)}
                    >
                      <Icon name="chevron-up" size="16px" />
                      Replier
                    </button>
                  )}
                  {carteDuBloc()}
                </>
              ) : (
                <LigneBloc
                  numero={numeroDe(bloc)}
                  ligne={ligneRepliee(bloc, av, overrides)}
                  etat={av.etat}
                  record={recordDe(bloc)}
                  onOuvrir={() => basculerBloc(av.id, true)}
                />
              )}
            </div>
          );
          return intertitre === null ? (
            contenu
          ) : (
            <Fragment key={`avec-section-${i}`}>
              {intertitre}
              {contenu}
            </Fragment>
          );
        })}

        {/*
        Exercices suspendus — affichés, jamais prescrits.
        Les faire disparaître sans un mot laisserait croire à un oubli, et la
        raison est précisément ce qu'il faut relire pour décider de la reprise.
      */}
        {session.suspended.map((sus) => {
          /*
           * Une suspension retire la PRESCRIPTION, jamais le RÉSULTAT.
           *
           * Les séries déjà faites ce jour-là sont réaffichées telles qu'elles
           * ont été enregistrées. Sans ça, rouvrir une semaine passée donnait
           * l'impression que le travail avait été effacé — alors qu'il était
           * seulement devenu invisible.
           *
           * En lecture seule : pas de champ de saisie, pas de bouton de
           * validation. L'exercice n'est pas au programme, il a juste été fait.
           */
          const faites = [...(data.savedSets[sus.id] ?? [])].sort(
            (a, b) => a.setIndex - b.setIndex,
          );
          return (
            <section key={sus.id} className={styles.suspendu}>
              <div className={styles.suspenduTitre}>{sus.name} — suspendu temporairement</div>
              <p className={styles.suspenduRaison}>{sus.reason}</p>
              {faites.length > 0 && (
                <>
                  <p className={styles.suspenduFait}>
                    Ce que tu avais fait ce jour-là — conservé, non modifiable
                  </p>
                  <ul className={styles.suspenduSeries}>
                    {faites.map((set) => (
                      <li key={set.setIndex} className={styles.suspenduSerie}>
                        <span className={styles.suspenduIndex}>{set.setIndex + 1}</span>
                        <span className="tnum">{setSummary(set)}</span>
                        {set.failed && <span className={styles.suspenduRate}>Rep ratée</span>}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          );
        })}

        {/*
        Ajouter un exercice — en bas de la liste, après tout ce qui était
        prévu. Jamais au milieu : glisser un ajout entre deux exercices
        prescrits déplacerait le travail du programme.
      */}
        {enCours && (
          <section className={styles.addZone}>
            {ajoutsPasses.length > 0 && (
              <div className={styles.addPrev}>
                {ajoutsPasses.map((r) => (
                  <div key={r.id ?? `${r.exerciseId}-${r.at}`} className={styles.addPrevRow}>
                    <span className={styles.addPrevText}>➕ {additionChip(r)}</span>
                    {/*
                    « Reprendre » refait le même choix en un geste. Il ne
                    l'applique pas tout seul : un exercice ajouté une fois
                    n'est pas une modification du programme.
                  */}
                    <button
                      type="button"
                      className={styles.addPrevButton}
                      onClick={() =>
                        void handleSaveCustom({
                          exerciseId: r.exerciseId,
                          name: r.name,
                          sets: r.sets,
                          reps: r.reps,
                          kg: r.kg,
                          restSec: r.restSec,
                        })
                      }
                    >
                      Reprendre
                    </button>
                  </div>
                ))}
              </div>
            )}

            {panneau?.ajout ? (
              <ExercisePanel
                titre="Ajouter un exercice"
                sousTitre="Il n’entre pas au programme : il compte pour cette séance."
                used={dejaUtilises}
                onCancel={() => setPanneau(null)}
                onSave={(spec) => void handleSaveCustom(spec)}
              />
            ) : (
              <button
                type="button"
                className={styles.addButton}
                onClick={() => setPanneau({ ajout: true })}
              >
                ＋ Ajouter un exercice
              </button>
            )}
          </section>
        )}

        {/*
        Confirmation d'annulation — elle dit ce qui part, parce que des séries
        déjà saisies partent avec.
      */}
        {annuleCustom && (
          <div className={styles.resetConfirm} style={{ margin: '0 var(--pad) 16px' }}>
            <p className={styles.resetAsk}>
              Annuler cet exercice ? Les {annuleCustom.series} série
              {annuleCustom.series > 1 ? 's' : ''} déjà saisie
              {annuleCustom.series > 1 ? 's' : ''} dessus seront supprimées.
            </p>
            <div className={styles.resetActions}>
              <button
                type="button"
                className={styles.resetYes}
                onClick={() => void confirmCancelCustom()}
              >
                Oui, annuler et supprimer les séries
              </button>
              <button
                type="button"
                className={styles.resetNo}
                onClick={() => setAnnuleCustom(null)}
              >
                Garder
              </button>
            </div>
          </div>
        )}

        {/*
        La remarque de séance, en bas, comme avant — mais appendue elle aussi.
        Même composant que les remarques de mouvement : une remarque de séance
        n'est qu'une remarque sans mouvement, et en faire un second mécanisme
        les aurait fait divergir au premier correctif.
      */}
        <section className={styles.notes}>
          <ExerciseNote
            exerciseId={null}
            context={{ week, day, date: data.date ?? '' }}
            label="Remarque de séance — douleur, sommeil, sensation"
            placeholder="Genou droit sensible en fin de série. 5 h de sommeil."
          />
        </section>

        {reminder && (
          <section className={styles.guidance} role="status">
            <strong>Tout va bien ? 😊</strong>
            <p>Ta séance dépasse de 50 % sa durée prévue. Tu es toujours à l’entraînement ?</p>
            <div className={styles.guidanceActions}>
              <button type="button" onClick={() => void dismissReminder()}>
                Je continue
              </button>
              <button type="button" onClick={() => void handleFinish()}>
                Terminer ma séance
              </button>
            </div>
          </section>
        )}
        {previousIncomplete && row?.status !== 'done' && (
          <section className={styles.guidance}>
            <strong>Un point sur ta dernière séance 💪</strong>
            <p>
              Certaines séries de la semaine précédente n’ont pas été terminées. Tu peux suivre les
              charges de cette semaine ou reprendre une charge réellement utilisée, seulement si
              elle est compatible. Les exercices non compatibles conservent leur programmation. Les
              prochaines progressions continueront à utiliser tes performances réelles.
            </p>
            <div className={styles.guidanceActions}>
              <button type="button" onClick={() => void chooseFollowup('programme')}>
                Suivre le programme
              </button>
              <button type="button" onClick={() => void chooseFollowup('previous')}>
                Reprendre les charges compatibles
              </button>
            </div>
          </section>
        )}
        <RappelSauvegarde joursDeLaSemaine={data.joursDeLaSemaine} jour={day} />
        <button
          type="button"
          className={`${styles.finish} ${row?.status === 'done' ? styles.finishDone : ''}`}
          onClick={() => void handleFinish()}
        >
          {row?.status === 'done' ? 'Séance terminée — annuler' : 'Séance terminée'}
        </button>
        {row?.status !== 'done' && (
          <button type="button" className={styles.nonFaite} onClick={() => void handleNonFaite()}>
            {row?.status === 'skipped'
              ? 'Marquée non faite — annuler'
              : 'Séance non faite — passer à la suivante'}
          </button>
        )}

        <div className={styles.summary}>
          <h2>Résumé</h2>
          <dl>
            <dt>Séries validées</dt>
            <dd>
              {doneSets} / {plannedSets}
            </dd>
            <dt>Échauffement</dt>
            <dd>
              {row?.warmupChecked.length ?? 0} / {session.warmup?.items.length ?? 0}
            </dd>
            {data.readiness && (
              <>
                <dt>Readiness</dt>
                <dd>
                  {data.readiness.level.toUpperCase()} · {data.readiness.jumpCm} cm (
                  {data.readiness.pctDelta > 0 ? '+' : ''}
                  {fr(data.readiness.pctDelta)} %)
                </dd>
              </>
            )}
            <dt>Tonnage</dt>
            <dd>{fr(tonnage(data.savedSets))} kg</dd>
            <dt>Durée</dt>
            <dd className="tnum">
              {chrono ?? '—'}
              {verdict && (
                <span className={styles.summaryRef}> / {verdict.plannedMin} min prévu</span>
              )}
            </dd>
            {verdict && (
              <>
                <dt>Écart</dt>
                <dd className="tnum">{gapLabel(verdict)}</dd>
              </>
            )}
          </dl>

          {/*
          Ce qui a bougé dans la séance, au même endroit. Chaque ajustement est
          déjà affiché sur la carte de son exercice ; ici on les relit d'un coup,
          sans remonter la page. Rien n'est recalculé : c'est le libellé du
          moteur, et le choix réellement fait sur la suggestion de charge.
        */}
          {recap.length > 0 && (
            <>
              <h3 className={styles.recapTitre}>Ajustements de la séance</h3>
              <ul className={styles.recap}>
                {recap.map((r, n) => (
                  <li key={`${n}-${r.nom}`} className={styles.recapLigne}>
                    <span className={styles.recapNom}>{r.nom}</span>
                    {r.details.map((d, i) => (
                      <span key={i} className={styles.recapDetail}>
                        {d}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </>
          )}

          {/*
          Un constat, pas un reproche. L'appli ne sait pas si la séance a
          débordé parce que la salle était pleine, parce qu'un repos a traîné
          ou parce que l'échauffement a été fait sérieusement — donc elle ne
          tranche pas et ne conseille rien.
        */}
          {verdict?.warn && (
            <p className={styles.summaryWarn}>
              Séance plus longue que prévu de {gapLabel(verdict)}. À vérifier : les repos tenus, et
              le temps passé entre deux stations.
            </p>
          )}

          {/*
          Remise à zéro du chrono — avec confirmation, parce qu'elle efface la
          seule chose que le chrono sait : son heure de début.
        */}
          {row &&
            (resetDemande ? (
              <div className={styles.resetConfirm}>
                <p className={styles.resetAsk}>
                  Repartir de maintenant ? L’heure de début enregistrée sera perdue.
                </p>
                <div className={styles.resetActions}>
                  <button
                    type="button"
                    className={styles.resetYes}
                    onClick={() => void handleResetClock()}
                  >
                    Oui, repartir de maintenant
                  </button>
                  <button
                    type="button"
                    className={styles.resetNo}
                    onClick={() => setResetDemande(false)}
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className={styles.resetClock}
                onClick={() => setResetDemande(true)}
              >
                <Icon name="stopwatch" size="18px" />
                Remettre le chrono à zéro
              </button>
            ))}
        </div>
      </div>
      {bilan !== null && (
        <BilanDeSeance
          titre={session.title}
          bilan={bilan}
          nomDe={(exerciseId) =>
            session.exercises.find((e) => e.id === exerciseId)?.def.name ?? exerciseId
          }
          allegee={data.readiness?.level === 'orange' || data.readiness?.level === 'rouge'}
          onContinuer={
            cycleClos !== null && onCycleTermine ? () => onCycleTermine(cycleClos) : onBack
          }
        />
      )}
    </RecordsSeanceContext.Provider>
  );
}

function tonnage(saved: Record<string, { actualKg: number | null; actualReps: number | null }[]>) {
  let total = 0;
  for (const list of Object.values(saved)) {
    for (const s of list) {
      if (s.actualKg && s.actualReps) total += s.actualKg * s.actualReps;
    }
  }
  return Math.round(total);
}

/** La section du document d'où vient un bloc (programme importé), ou rien. */
function sectionDe(bloc: Bloc): string | undefined {
  return bloc.kind === 'circuit' ? bloc.exs[0]?.section : bloc.ex.section;
}

/**
 * Les répétitions PRÉVUES d'une série, telles qu'enregistrées : un nombre
 * fixe seulement. Une fourchette ou « max » ne prévoit pas de nombre : `null`.
 */
function repsPrevues(work: Work): number | null {
  return work.kind === 'reps' && typeof work.reps === 'number' ? work.reps : null;
}
