import { useEffect, useState, type CSSProperties } from 'react';
import { planHistoriqueAffiche } from '../engine/planHistorique';
import type { DayKind } from '../data/nutrition';
import { cibleDuJour } from '../engine/cibleDuJour';
import { WEEK_BLOCKS, blocInfo, isCombineDay } from '../data/program';
import { moduleDuCycle, nutritionMass } from '../programmes/registre';
import { textesCycle } from '../programmes/textesCycle';
import type { ModuleProgramme } from '../programmes/types';
import { DAY_LABELS, type DayIndex, type WeekIndex } from '../data/types';
import {
  humanDate,
  isMonday,
  locateToday,
  nearestMonday,
  type TodayState,
} from '../engine/calendar';
import { CarteReprise, SeancesEnRetard } from '../components/CalendrierSouple';
import { fr } from '../engine/format';
import { bilanS12Pret } from '../engine/bilanS12';
import { TEXTES_BILAN_S12 } from '../data/bilanS12';
import { TEXTES_FIN_DE_CYCLE } from '../data/finDeCycle';
import { programmeParId } from '../data/catalogue';
import { arreterCycle, cloreCycle, cyclesAuBout } from '../db/finDeCycle';
import { aUnBilanDeFin, type ConditionsDeFin } from '../engine/finDeCycle';
import { CloreCycle } from '../components/CloreCycle';

import {
  allegementAccepte,
  decisionEnAttente,
  explosiveTrend,
  type ExplosiveTrend,
} from '../engine/trends';
import { apercuSeance, type LigneApercu } from '../engine/apercuSeance';
import {
  combinesDuCycle,
  cycleActif,
  allReadiness,
  allSessions,
  allSets,
  buildHistoryIndex,
  getSettingsRow,
  saveSettings,
  toEngineSettings,
  toReadinessRecords,
} from '../db/repo';
import type { SessionRow, SettingsRow } from '../db/db';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';
import { PeseeDuJour } from '../components/PeseeDuJour';
import { OnboardingScreen } from './OnboardingScreen';
import { enteteAccueilFixe, enteteDe } from '../data/famillesVisuel';
import type { VisuelNom } from '../data/visuels';
import styles from './Today.module.css';

/**
 * La photo de l'en-tête dit ce que la journée contient.
 *
 * Elle n'est pas un papier peint : un jour de force montre une barre, un jour
 * de puissance montre un départ, un jour de combine montre une réception, un
 * jour de repos montre le stade vide. On sait ce qui attend avant d'avoir lu
 * le titre — et c'est exactement ce qu'on regarde en ouvrant l'appli le matin.
 */
function visuelDuJour(today: TodayState, week: WeekIndex | null): VisuelNom {
  if (today.kind === 'finished') return 'athlete';
  if (today.kind !== 'session') return 'stade';
  if (week === 0) return 'reception';
  switch (WEEK_BLOCKS[week ?? 1]) {
    case 'power':
    case 'taper':
      return 'sprint';
    case 'test':
      return 'reception';
    case 'maxforce':
      return 'squat';
    default:
      return 'force';
  }
}

/**
 * Écran d'ouverture.
 *
 * Défaut n°11 du prototype : il fallait retrouver la bonne semaine et le bon
 * jour à la main. Ici la date fait tout le travail, et le bouton reste
 * disponible pour les jours où le programme décale.
 */
export function TodayScreen({
  onOpen,
  onGoWeek,
  onGoSettings,
  onGoNutrition,
  onDataChanged,
  onFinDeCycle,
  todayKind,
}: {
  onOpen: (week: WeekIndex, day: DayIndex) => void;
  /** Ouvre l'écran « Cycle terminé » de ce cycle (`regles-fin-de-cycle.md`). */
  onFinDeCycle?: (cycleId: number) => void;
  onGoWeek: (week: WeekIndex) => void;
  onGoSettings: () => void;
  onGoNutrition: () => void;
  /**
   * Prévient l'application qu'un réglage vient de changer.
   *
   * Indispensable après la saisie de la date de début : le palier alimentaire
   * du jour (`todayKind`) est calculé au-dessus, à partir de cette date. Sans
   * ce signal, la carte Nutrition resterait sur « jour de repos » alors qu'une
   * séance est déjà prévue aujourd'hui.
   */
  onDataChanged: () => void;
  /** Palier alimentaire du jour affiché — pas celui d'une semaine entière. */
  todayKind: DayKind;
}) {
  /** Le programme du cycle en cours : c'est lui qui dit s'il y a un bloc. */
  const [programme, setProgramme] = useState<ModuleProgramme | null>(null);
  useEffect(() => {
    void cycleActif().then((c) => setProgramme(moduleDuCycle(c)));
  }, []);

  /**
   * Fin de cycle POWER : le bilan du combine final existe-t-il ?
   * (`regles-bilan-s12.md` §6 : la carte renvoie à l'écran Combine.)
   */
  const [bilanPret, setBilanPret] = useState(false);
  /**
   * La fin du cycle affiché (`regles-fin-de-cycle.md` §1 à §3) : `termine` =
   * il a son écran « Cycle terminé » ; `auBout` = encore « en cours » alors
   * qu'il est arrivé au bout (ses conditions disent s'il peut se clore) ;
   * `arrete` = arrêté, il renvoie au catalogue.
   */
  const [finDuCycle, setFinDuCycle] = useState<
    | { id: number; etat: 'termine' | 'arrete' }
    | { id: number; etat: 'auBout'; nom: string; semaines: number; conditions: ConditionsDeFin }
    | null
  >(null);
  useEffect(() => {
    void (async () => {
      const c = await cycleActif();
      if (c?.id === undefined || c.programmeId !== 'power12') return setBilanPret(false);
      const rows = await combinesDuCycle(c.id);
      setBilanPret(bilanS12Pret(rows.find((r) => r.phase === 'final')?.metrics ?? null));
    })();
  }, []);

  const [state, setState] = useState<{
    loading: boolean;
    today: TodayState | null;
    title: string;
    intensity: string;
    duration: string;
    /** La séance annoncée, exercice par exercice — vide quand il n'y en a pas. */
    apercu: LigneApercu[];
    /** Vrai si les charges annoncées bougeront encore après le readiness test. */
    apercuAvantReadiness: boolean;
    rows: SessionRow[];
    trend: ExplosiveTrend;
    /** Ancre du calendrier, telle qu'elle est en base. */
    startDate: string;
    /** Le combine est aujourd'hui ou c'est la prochaine séance. */
    combineAhead: boolean;
    bodyweightKg: number | null;
    /** Les réglages complets — le parcours d'accueil en a besoin en entier. */
    settingsRow: SettingsRow | null;
    /** Le combine a mesuré des 1RM qui ne pilotent pas encore les charges. */
  }>({
    loading: true,
    today: null,
    title: '',
    intensity: '',
    duration: '',
    apercu: [],
    apercuAvantReadiness: false,
    rows: [],
    trend: {
      declining: false,
      consecutiveDrops: 0,
      weekly: [],
      message: '',
      debut: null,
    },
    startDate: '',
    combineAhead: false,
    bodyweightKg: null,
    settingsRow: null,
  });
  /* Relance le chargement après une réponse à l'alerte « sauts en baisse ». */
  const [version, setVersion] = useState(0);

  useEffect(() => {
    void (async () => {
      const settingsRow = await getSettingsRow();
      const todayIso = new Date().toISOString().slice(0, 10);
      /*
        Le calendrier et la séance viennent du PROGRAMME du cycle. Sans ça,
        un cycle MASS 4 annonçait « Upper Strength — bench + tractions » un
        mercredi, qui est un jour de repos chez lui : les noms comme les jours
        étaient ceux de POWER 12.
      */
      const cycle = await cycleActif();
      // Avec le cycle : ses remplacements de fin de cycle viennent de sa ligne.
      const settings = toEngineSettings(settingsRow, cycle);
      const module = moduleDuCycle(cycle);
      const today = locateToday(settings.startDate, todayIso, module, cycle?.pauses);
      const auBout =
        cycle?.id === undefined
          ? undefined
          : (await cyclesAuBout(todayIso).catch(() => [])).find((c) => c.cycle.id === cycle.id);
      setFinDuCycle(
        cycle?.id === undefined
          ? null
          : aUnBilanDeFin(cycle)
            ? { id: cycle.id, etat: 'termine' }
            : cycle.statut === 'arrete'
              ? { id: cycle.id, etat: 'arrete' }
              : auBout !== undefined
                ? {
                    id: cycle.id,
                    etat: 'auBout',
                    nom: programmeParId(cycle.programmeId)?.nom ?? cycle.programmeId,
                    semaines: module.dureeSemaines,
                    conditions: auBout.conditions,
                  }
                : null,
      );

      const [sets, readinessRows, rows] = await Promise.all([
        allSets(),
        allReadiness(),
        allSessions(),
      ]);
      const history = buildHistoryIndex(sets);
      const trend = explosiveTrend(toReadinessRecords(readinessRows));

      // Aperçu de la séance : seul l'en-tête nous intéresse ici.
      let title = '';
      let intensity = '';
      let duration = '';
      let apercu: LigneApercu[] = [];
      let apercuAvantReadiness = false;
      // « before » compte aussi : c'est le meilleur moment pour rappeler le
      // relevé de poids, quelques jours avant le premier test.
      const target =
        today?.kind === 'session'
          ? today.session
          : today?.kind === 'rest'
            ? today.next
            : today?.kind === 'before'
              ? today.first
              : null;
      if (target) {
        const s = module.getSession(target.week, target.day, {
          settings,
          history,
          readiness: null,
          explosiveDecline: allegementAccepte(trend, settingsRow.decisionSauts),
          ...(cycle?.massForce === undefined ? {} : { choixCycle: cycle.massForce.choix }),
        });
        title = s?.title ?? '';
        // Programme importé : ni intensité ni durée inventées.
        intensity = s?.sansIntensite === true ? '' : (s?.intensity ?? '');
        duration = s?.sansDuree === true ? '' : (s?.durationLabel ?? '');
        apercu = s ? apercuSeance(s.exercises) : [];
        apercuAvantReadiness = s?.readinessTest ?? false;
      }

      setState({
        loading: false,
        today,
        title,
        intensity,
        duration,
        apercu,
        apercuAvantReadiness,
        rows,
        trend,
        startDate: settings.startDate,
        combineAhead: target ? isCombineDay(target.week, target.day) : false,
        bodyweightKg: settingsRow.bodyweightKg,
        settingsRow,
      });
    })();
  }, [version]);

  if (state.loading) return <div className={styles.loading}>Chargement…</div>;

  const { today, trend } = state;

  /*
   * Premier lancement : le parcours d'accueil prend la main. Il demande
   * l'ancre du calendrier — sans elle rien ne peut s'afficher — puis propose
   * les maxima et les mesures facultatives, sans jamais rien préremplir.
   */
  if (!today && state.settingsRow) {
    // Le parcours dépend du programme : on attend de le connaître.
    if (programme === null) return <div className={styles.loading}>Chargement…</div>;
    return (
      <OnboardingScreen row={state.settingsRow} programme={programme} onFini={onDataChanged} />
    );
  }
  if (!today) return <div className={styles.loading}>Chargement…</div>;

  const status = (week: number, day: DayIndex) =>
    state.rows.find((r) => r.week === week && r.day === day)?.status ?? 'planned';

  /*
   * La cible du raccourci nutrition vient de la MÊME source que l'onglet :
   * les menus quand ils sont affichés, les chiffres saisis sinon. Lire le
   * plan en dur ici l'annonçait à des gens qui ne le voient nulle part
   * ailleurs.
   */
  /* MASS : sa Nutrition ne montre jamais les menus du plan historique — le
     raccourci non plus (c'était le défaut d'origine : 3 226 kcal annoncées
     sous un cycle MASS). Seule sa cible posée ou calculée compte. */
  const mass = programme === null ? null : nutritionMass(programme);
  const cibleNutrition =
    state.settingsRow === null
      ? null
      : (cibleDuJour(todayKind, {
          menus: mass === null && planHistoriqueAffiche(state.settingsRow),
          cibles: state.settingsRow.ciblesNutrition,
        })?.cible ?? null);

  /*
   * L'en-tête ne décide de rien : il reçoit un sur-titre, un titre et un
   * sous-titre déjà choisis ici, à partir du même `today` qu'avant. Les
   * quatre cas de journée sont strictement les mêmes qu'avant la refonte.
   */
  const semaineDuJour: WeekIndex | null =
    today.kind === 'session'
      ? today.session.week
      : today.kind === 'rest'
        ? today.next.week
        : today.kind === 'before'
          ? today.first.week
          : today.last.week;

  /*
   * Le bloc vient du PROGRAMME du cycle, pas de POWER 12. Un programme sans
   * périodisation — MASS 4 — rend `null`, et la pastille de bloc disparaît au
   * lieu d'emprunter celle du voisin.
   */
  const blocSemaine =
    programme === null || semaineDuJour === null ? null : programme.blocDeLaSemaine(semaineDuJour);
  const bloc = blocInfo(blocSemaine);

  const textes = textesCycle(programme);
  /*
   * Calendrier fini : le titre suit l'ÉTAT du cycle (`regles-fin-de-cycle.md`
   * §2). « Programme terminé » ne se dit que d'un cycle terminé, ou prêt à
   * l'être ; jamais d'un cycle arrêté ni d'un cycle à qui il manque des
   * séances ou des tests.
   */
  const finNonTerminee =
    finDuCycle?.etat === 'arrete'
      ? TEXTES_FIN_DE_CYCLE.carteArrete
      : finDuCycle?.etat === 'auBout' && !finDuCycle.conditions.remplies
        ? TEXTES_FIN_DE_CYCLE.calendrierTermine
        : null;
  const entete =
    today.kind === 'session'
      ? { titre: state.title, sous: bloc ? bloc.name : undefined }
      : today.kind === 'rest'
        ? { titre: 'Repos', sous: 'Récupération' }
        : today.kind === 'before'
          ? { titre: 'Ça commence bientôt', sous: textes.sousAvant }
          : finNonTerminee !== null
            ? { titre: finNonTerminee, sous: undefined }
            : { titre: textes.fin, sous: 'Programme terminé' };

  /*
   * MASS : un en-tête PERMANENT (décision de Guillaume). La marque, le nom
   * exact du cycle, « Semaine X / Y ». Ce qui change d'un jour à l'autre —
   * « Ça commence bientôt », le titre de la séance, « Repos » — descend dans
   * la zone d'information, juste dessous : rien n'est supprimé, tout est
   * déplacé. POWER garde son en-tête du jour.
   */
  const enteteFixe =
    programme === null
      ? null
      : enteteAccueilFixe(programme.id, programme.dureeSemaines, semaineDuJour);

  return (
    <div className={styles.screen}>
      <ScreenHeader
        {...(enteteFixe?.detail === undefined
          ? { eyebrow: humanDate(new Date().toISOString().slice(0, 10)) }
          : {})}
        title={enteteFixe?.titre ?? entete.titre}
        subtitle={enteteFixe === null ? entete.sous : enteteFixe.sous}
        {...(enteteFixe !== null ? { marque: enteteFixe.marque } : {})}
        {...(programme === null || programme.id === 'power12'
          ? { visuel: visuelDuJour(today, semaineDuJour) }
          : enteteDe(programme.id, 'accueil') !== undefined
            ? { visuel: enteteDe(programme.id, 'accueil')! }
            : {})}
        prioritaire
      >
        {enteteFixe?.detail !== undefined && (
          <p className={styles.detailProgramme}>{enteteFixe.detail}</p>
        )}
        {enteteFixe !== null && <h2 className={styles.titreJour}>{entete.titre}</h2>}

        {today.kind === 'session' && (
          <div className={styles.meta}>
            {state.intensity !== '' && (
              <span
                className={`${styles.metaItem} ${styles.metaBloc}`}
                style={
                  {
                    '--bloc': programme?.couleurDuBloc(today.session.week) ?? 'transparent',
                  } as CSSProperties
                }
              >
                {state.intensity}
              </span>
            )}
            <span className={styles.metaItem}>
              Semaine <b>{today.session.week === 0 ? 'de test' : today.session.week}</b>
            </span>
            <span className={styles.metaItem}>{DAY_LABELS[today.session.day]}</span>
            {state.duration !== '' && (
              <span className={styles.metaItem}>
                <Icon name="stopwatch" size="14px" />
                <b>{state.duration}</b>
              </span>
            )}
          </div>
        )}

        {today.kind === 'rest' && (
          <p className={styles.lead}>
            Prochaine séance {today.daysUntil === 1 ? 'demain' : `dans ${today.daysUntil} jours`},{' '}
            <b>{DAY_LABELS[today.next.day].toLowerCase()}</b> : {state.title}.
          </p>
        )}

        {today.kind === 'before' && (
          <p className={styles.lead}>
            {textes.attente} dans {today.daysUntil} jour
            {today.daysUntil > 1 ? 's' : ''}, le {humanDate(today.first.date)}.
          </p>
        )}

        {today.kind === 'finished' && (
          <p className={styles.lead}>
            Dernière séance le {humanDate(today.last.date)}.
            {textes.comparerCombines &&
              finNonTerminee === null &&
              ' Regarde l’écran Progression pour comparer tes trois combines.'}
          </p>
        )}
      </ScreenHeader>

      {/*
        Calendrier souple (`regles-calendrier-souple.md` §3) : « Tu reprends ? »
        quand la séance de reprise a 7 jours de retard, ou la date de reprise
        pendant une pause posée. Rien ne glisse sans son bouton.
      */}
      <CarteReprise
        onChange={() => {
          setVersion((v) => v + 1);
          onDataChanged();
        }}
      />

      {/*
        Fin de cycle (`regles-fin-de-cycle.md` §2 et §3), tous programmes : le
        cycle terminé mène à son bilan ; encore « en cours » au bout de son
        calendrier, il propose de se clore.
      */}
      {finDuCycle?.etat === 'termine' && (
        <a
          className={styles.finCycle}
          href={`#/fin-de-cycle/${finDuCycle.id}`}
          data-carte-fin-de-cycle
        >
          <span className={styles.nutriIcon} aria-hidden="true">
            <Icon name="check" size="22px" />
          </span>
          <span className={styles.nutriText}>
            <b>{TEXTES_FIN_DE_CYCLE.carteAujourdhui}</b>
            <span>{TEXTES_FIN_DE_CYCLE.carteAujourdhuiSous}</span>
          </span>
        </a>
      )}
      {finDuCycle?.etat === 'arrete' && (
        <a className={styles.finCycle} href="#/catalogue" data-carte-cycle-arrete>
          <span className={styles.nutriIcon} aria-hidden="true">
            <Icon name="book" size="22px" />
          </span>
          <span className={styles.nutriText}>
            <b>{TEXTES_FIN_DE_CYCLE.carteArrete}</b>
            <span>{TEXTES_FIN_DE_CYCLE.choisisTonProchain}</span>
          </span>
        </a>
      )}
      {finDuCycle?.etat === 'auBout' && (
        <CloreCycle
          nom={finDuCycle.nom}
          semaines={finDuCycle.semaines}
          conditions={finDuCycle.conditions}
          onClore={async () => {
            const id = finDuCycle.id;
            // Refusée en base si les conditions ne tiennent plus : pas de bilan.
            const clos = await cloreCycle(id);
            onDataChanged();
            if (clos) onFinDeCycle?.(id);
          }}
          onArreter={async () => {
            await arreterCycle(finDuCycle.id);
            onDataChanged();
          }}
        />
      )}

      {/*
        Fin de cycle POWER : le questionnaire des remplacements
        (`regles-remplacements.md`). Le même écran est dans les Réglages.
      */}
      {today.kind === 'finished' && programme?.id === 'power12' && (
        <a className={styles.finCycle} href="#/remplacements/fin">
          <span className={styles.nutriIcon} aria-hidden="true">
            <Icon name="repeat" size="22px" />
          </span>
          <span className={styles.nutriText}>
            <b>Mes exercices du prochain cycle</b>
            <span>J’aime, neutre ou je n’aime pas : remplace ceux que tu n’aimes pas.</span>
          </span>
        </a>
      )}
      {today.kind === 'finished' && programme?.id === 'power12' && bilanPret && (
        <a className={styles.finCycle} href="#/combine" data-carte-bilan-s12>
          <span className={styles.nutriIcon} aria-hidden="true">
            <Icon name="stopwatch" size="22px" />
          </span>
          <span className={styles.nutriText}>
            <b>{TEXTES_BILAN_S12.carteAujourdhui}</b>
            <span>{TEXTES_BILAN_S12.carteAujourdhuiSous}</span>
          </span>
        </a>
      )}

      {/*
        La pesée du jour, tout de suite sous l'en-tête : c'est le geste du
        réveil, et « Aujourd'hui » est l'écran qui s'ouvre avec le programme.
        Elle était d'abord sur l'écran Semaine, où il fallait un appui de plus
        pour la trouver. C'est la même donnée que dans Nutrition.
      */}
      <PeseeDuJour />

      {/*
        Raccourci nutrition. Il vit ici et nulle part ailleurs : l'écran Semaine
        mélange des jours d'entraînement et des jours de repos, donc une carte
        unique y afficherait une cible fausse pour au moins un des jours listés.
      */}
      {textes.raccourciNutrition && (
        <button type="button" className={styles.nutriCard} onClick={onGoNutrition}>
          <span className={styles.nutriIcon} aria-hidden="true">
            <Icon name="meal" size="22px" />
          </span>
          <span className={styles.nutriText}>
            <b>Nutrition — {todayKind === 'train' ? 'jour d’entraînement' : 'jour de repos'}</b>
            <span>
              {/*
              CE RACCOURCI ANNONÇAIT LES CHIFFRES DE GUILLAUME À TOUT LE MONDE.
              Il lisait `NUTRITION_TARGETS` en dur, hors de toute condition :
              une installation neuve, qui ne voit pourtant aucun plan dans
              l'onglet Nutrition, se faisait annoncer ici 3 226 kcal et 190 g
              de protéines — la diète de quelqu'un d'autre.
              Il lit maintenant la même source que l'onglet : les menus quand
              ils sont affichés, les cibles saisies sinon, et rien du tout
              quand il n'y a ni l'un ni l'autre.
            */}
              {cibleNutrition === null
                ? mass === null
                  ? 'Pose tes cibles dans les Réglages'
                  : mass.principes
                    ? 'Tes principes, et une cible à faire calculer'
                    : 'Fais calculer ta cible'
                : `${cibleNutrition.kcal.toLocaleString('fr-FR')} kcal${
                    cibleNutrition.proteinG === null
                      ? ''
                      : ` · ${String(cibleNutrition.proteinG)} g de protéines`
                  }`}
            </span>
          </span>
          <span className={styles.nutriChevron} aria-hidden="true">
            <Icon name="arrow-right" size="20px" />
          </span>
        </button>
      )}

      {state.startDate !== '' && !isMonday(state.startDate) && (
        <button
          type="button"
          className={`${styles.alert} ${styles.alertRouge}`}
          onClick={onGoSettings}
        >
          <span className={styles.alertIcon} aria-hidden="true">
            <Icon name="alert" size="18px" />
          </span>
          <span>
            Ta date de début est un {humanDate(state.startDate).split(' ')[0]}, pas un lundi :
            toutes les séances tombent le mauvais jour. Appuie ici pour la corriger en{' '}
            {humanDate(nearestMonday(state.startDate))}.
          </span>
        </button>
      )}

      {/* §12 — la moyenne de 3 matins se prépare avant, pas à Basic-Fit. */}
      {state.combineAhead && (
        <button type="button" className={styles.alert} onClick={onGoSettings}>
          <span className={styles.alertIcon} aria-hidden="true">
            <Icon name="alert" size="18px" />
          </span>
          <span>
            {state.bodyweightKg === null
              ? 'Combine : n’oublie pas ta moyenne de poids de corps (3 matins, à jeun). Elle se saisit dans Réglages, pas en salle.'
              : `Combine : poids de corps enregistré à ${fr(state.bodyweightKg)} kg. À mettre à jour dans Réglages si ta moyenne a bougé.`}
          </span>
        </button>
      )}

      {trend.declining && trend.debut !== null && (
        /*
         * Les sauts baissent : on DEMANDE avant d'alléger (§11 cas 7).
         * Une fois la réponse donnée, la carte dit clairement ce qui
         * s'applique — séance allégée ou séance normale — et permet de
         * changer d'avis. C'est la réponse à « je ne sais pas si
         * l'entraînement est plus soft ou pas ».
         */
        <section className={`${styles.alert} ${styles.alertQuestion}`} aria-label="Sauts en baisse">
          <span className={styles.alertIcon} aria-hidden="true">
            <Icon name="chart" size="18px" />
          </span>
          <div className={styles.alertCorps}>
            <p>{trend.message}</p>
            {decisionEnAttente(trend, state.settingsRow?.decisionSauts) ? (
              <>
                <p>
                  <b>Alléger tes séances ?</b> Lifts principaux ramenés à 3 séries, conditioning
                  supprimé, tant que les sauts n’ont pas remonté. Si tes relevés de readiness sont
                  incomplets, la baisse peut être fausse : garde le programme normal.
                </p>
                <div className={styles.alertBoutons}>
                  <button
                    type="button"
                    className={styles.alertOui}
                    onClick={() =>
                      void (async () => {
                        await saveSettings({
                          decisionSauts: { debut: trend.debut!, accepte: true },
                        });
                        setVersion((v) => v + 1);
                      })()
                    }
                  >
                    Alléger
                  </button>
                  <button
                    type="button"
                    className={styles.alertNon}
                    onClick={() =>
                      void (async () => {
                        await saveSettings({
                          decisionSauts: { debut: trend.debut!, accepte: false },
                        });
                        setVersion((v) => v + 1);
                      })()
                    }
                  >
                    Garder le programme
                  </button>
                </div>
              </>
            ) : (
              <p>
                {allegementAccepte(trend, state.settingsRow?.decisionSauts) ? (
                  <b>Séances allégées : lifts principaux à 3 séries, sans conditioning.</b>
                ) : (
                  <b>Tu as gardé le programme normal.</b>
                )}{' '}
                <button
                  type="button"
                  className={styles.alertLien}
                  onClick={() =>
                    void (async () => {
                      await saveSettings({ decisionSauts: null });
                      setVersion((v) => v + 1);
                    })()
                  }
                >
                  Changer d’avis
                </button>
              </p>
            )}
          </div>
        </section>
      )}

      {today.kind === 'session' && (
        <>
          {status(today.session.week, today.session.day) === 'done' ? (
            <>
              <p className={`${styles.alert} ${styles.alertVert}`}>
                <span className={styles.alertIcon} aria-hidden="true">
                  <Icon name="check" size="18px" />
                </span>
                <span>
                  Séance déjà marquée comme terminée. Tu peux la rouvrir pour corriger une saisie.
                </span>
              </p>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => onOpen(today.session.week, today.session.day)}
              >
                <Icon name="repeat" size="18px" />
                Rouvrir la séance
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.primary}
              onClick={() => onOpen(today.session.week, today.session.day)}
            >
              <Icon name="play" size="22px" />
              Commencer la séance
            </button>
          )}
          <button
            type="button"
            className={styles.secondary}
            onClick={() => onGoWeek(today.session.week)}
          >
            <Icon name="calendar" size="18px" />
            Voir la semaine · changer de jour
          </button>
        </>
      )}

      {(today.kind === 'rest' || today.kind === 'before') && (
        <>
          <button
            type="button"
            className={styles.primary}
            onClick={() =>
              onOpen(
                today.kind === 'rest' ? today.next.week : today.first.week,
                today.kind === 'rest' ? today.next.day : today.first.day,
              )
            }
          >
            <Icon name="play" size="22px" />
            Ouvrir la prochaine séance
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => onGoWeek(today.kind === 'rest' ? today.next.week : today.first.week)}
          >
            <Icon name="calendar" size="18px" />
            Voir la semaine · changer de jour
          </button>
        </>
      )}

      {/* §2 du calendrier souple : les séances en retard de la semaine. */}
      {today.kind !== 'finished' && <SeancesEnRetard onOpen={onOpen} version={version} />}

      {/*
        La séance annoncée, avant d'y entrer. Commune à tous les programmes :
        elle ne lit que ce que `getSession` rend. Les charges sont celles du
        plan — le readiness test, quand la séance en a un, peut encore les
        changer, et la carte le dit plutôt que de laisser croire le contraire.
      */}
      {today.kind !== 'finished' && state.apercu.length > 0 && (
        <section className={styles.apercu} aria-labelledby="apercu-titre">
          <div className={styles.apercuTete}>
            <h2 id="apercu-titre" className={styles.apercuTitre}>
              Au programme
            </h2>
            <span className={styles.apercuCompte}>
              {state.apercu.length} exercice{state.apercu.length > 1 ? 's' : ''}
            </span>
          </div>
          <ol className={styles.apercuListe}>
            {state.apercu.map((l) => (
              <li key={l.numero} className={styles.apercuLigne}>
                <span className={`${styles.apercuNumero} tnum`} aria-hidden="true">
                  {l.numero}
                </span>
                <span className={styles.apercuNom}>
                  {l.nom}
                  {l.etiquette !== null && (
                    <span className={styles.apercuEtiquette}>{l.etiquette}</span>
                  )}
                </span>
                <span className={`${styles.apercuPrescription} tnum`}>{l.prescription}</span>
              </li>
            ))}
          </ol>
          {state.apercuAvantReadiness && (
            <p className={styles.apercuNote}>
              Charges du plan : le readiness test du début de séance peut encore les ajuster.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
