import { noterProgresOuvert } from './state/mesuresUsage';
import { useCallback, useEffect, useState, type CSSProperties, type ReactElement } from 'react';
import { Icon, type IconName } from './components/Icon';
import { RestBar } from './components/RestBar';
import type { DayIndex, WeekIndex } from './data/types';
import { AccueilScreen } from './screens/AccueilScreen';
import { CatalogueScreen, actionPour } from './screens/CatalogueScreen';
import { PremierLancementScreen } from './screens/PremierLancementScreen';
import { premierLancementVu } from './state/premierLancement';
import { EcransFemmes } from './screens/femmes/EcransFemmes';
import { AdminScreen } from './screens/AdminScreen';
import { RemplacementsScreen } from './screens/RemplacementsScreen';
import { QuestionnairePlanScreen } from './screens/QuestionnairePlanScreen';
import { EvaluationScreen } from './screens/EvaluationScreen';
import { ParcoursScreen } from './screens/ParcoursScreen';
import { CombineScreen } from './screens/CombineScreen';
import { MesuresScreen } from './screens/MesuresScreen';
import { NutritionPrincipesScreen } from './screens/NutritionPrincipesScreen';
import { ProgresForceScreen } from './screens/massforce/ProgresForce';
import { ProgressVolumeScreen } from './screens/ProgressVolumeScreen';
import { ProgresCommunScreen } from './screens/ProgresCommunScreen';
import { NutritionScreen } from './screens/NutritionScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { SessionScreen } from './screens/SessionScreen';
import { FinDeCycleScreen } from './screens/FinDeCycleScreen';
import { cycleParId } from './db/finDeCycle';
import { SettingsScreen } from './screens/SettingsScreen';
import { TodayScreen } from './screens/TodayScreen';
import { WeekScreen } from './screens/WeekScreen';
import { AVenirScreen } from './screens/AVenirScreen';
import { PorteMassForce } from './screens/massforce/PorteMassForce';
import { MASS_FORCE_PROGRAMME_ID } from './db/massForceRepo';
import { ID_PROGRAMME_INDISPONIBLE, moduleDuCycle } from './programmes/registre';
import { ProgrammeIndisponibleScreen } from './screens/ProgrammeIndisponibleScreen';
import { FEMMES_PROGRAMME_ID } from './db/femmesRepo';
import type { ModuleProgramme, OngletProgramme } from './programmes/types';
import { MARQUE_CAPITALES } from './data/marque';
import { themePour } from './state/theme';
import {
  enteteDe,
  familleVisuelle,
  titresBandeauDe,
  type EcranEntete,
} from './data/famillesVisuel';
import type { VisuelNom } from './data/visuels';
import { useAppUpdate } from './state/useAppUpdate';
import { useRestTimer } from './state/useRestTimer';
import { useRoute, type Route } from './state/useRoute';
import { weekForTab, writeLastWeek } from './state/lastWeek';
import { useViewportOffset } from './state/useViewportOffset';
import { currentWeek, locateToday } from './engine/calendar';
import {
  activerCycle,
  cycleActif,
  dayKindOverride,
  demarrerCycle,
  getSettingsRow,
  tousLesCycles,
} from './db/repo';
import type { DayKind } from './data/nutrition';
import styles from './App.module.css';
import { BibliothequeScreen } from './screens/BibliothequeScreen';
import { programmeParId } from './data/catalogue';

type PlateformeName = 'accueil' | 'catalogue' | 'parcours';

/*
 * La barre du bas N'EST PLUS ÉCRITE ICI.
 *
 * Elle l'a été longtemps, et c'était juste tant qu'il n'existait qu'un
 * programme. Dès qu'un second est arrivé, cette liste en dur lui a imposé les
 * onglets du premier : un cycle MASS affichait un onglet Combine qui réclame
 * des 1RM à un programme qui n'en prescrit aucun, et un onglet Progrès qui
 * traçait une courbe de développé couché dans un programme où le développé
 * couché ne figure pas.
 *
 * Chaque programme déclare donc ses propres onglets dans son module
 * (`programmes/types.ts`), et l'application lit cette liste. POWER 12 déclare
 * exactement les six onglets qu'il avait : rien n'a bougé de son côté.
 */

/*
 * La barre de la PLATEFORME, et non celle du programme.
 *
 * Deux barres plutôt qu'une seule à huit entrées : les onglets de POWER 12
 * servent à mener une séance, ceux-ci à choisir ce qu'on fait. Les mélanger
 * donnerait une barre où « Nutrition » et « Catalogue » voisinent sans rapport
 * l'un avec l'autre, et obligerait à toucher la navigation de POWER 12 —
 * exactement ce que le brief interdit.
 */
const PLATEFORME: Array<{ name: PlateformeName; label: string; icon: IconName }> = [
  { name: 'accueil', label: 'Accueil', icon: 'home' },
  { name: 'catalogue', label: 'Programmes', icon: 'book' },
  { name: 'parcours', label: 'Parcours', icon: 'repeat' },
];

/**
 * Les routes qui désignent un onglet de programme.
 *
 * Sert à distinguer « cette adresse est un onglet qui n'existe pas dans ce
 * programme » — on ramène alors à la séance du jour — de « cette adresse
 * n'est pas un onglet du tout », comme une séance ou le catalogue, qu'il ne
 * faut surtout pas détourner.
 */
const ONGLETS_POSSIBLES = new Set<Route['name']>([
  'today',
  'week',
  'nutrition',
  'progress',
  'combine',
  'mesures',
  'settings',
]);

/*
 * Les routes qui appartiennent à un programme POWER ou MASS — ses onglets et
 * ses séances. Sous un cycle FEMMES, aucune ne doit s'afficher : elles
 * montreraient le squat de POWER sous un cycle FEMMES, parce qu'un programme
 * sans module retombe sur POWER 12.
 */
const ROUTES_MODULE = new Set<Route['name']>([...ONGLETS_POSSIBLES, 'session']);

export function App() {
  const [alerts, setAlerts] = useState({ sound: true, vibration: true });
  /**
   * Jour d'entraînement ou jour de repos, au sens du plan alimentaire.
   *
   * Calculé ici et non dans l'écran Nutrition : l'écran Aujourd'hui en a besoin
   * aussi pour sa carte de raccourci, et deux calculs séparés finiraient par
   * diverger. Une séance prévue aujourd'hui = jour d'entraînement, le reste
   * (mardi, jeudi, avant le début, après la fin) = jour de repos.
   *
   * Un choix enregistré pour la journée l'emporte sur le programme : une séance
   * déplacée au jeudi doit se manger comme une séance, pas comme un repos.
   */
  const [todayKind, setTodayKind] = useState<DayKind>('rest');
  /**
   * Ce que le PROGRAMME prévoit aujourd'hui, avant tout détournement.
   *
   * Gardé à part de `todayKind` : l'écran Nutrition doit pouvoir dire « le
   * programme prévoyait repos » et proposer d'y revenir, ce qu'il ne pourrait
   * plus faire si les deux étaient fondus en une seule valeur.
   */
  const [kindProgramme, setKindProgramme] = useState<DayKind>('rest');
  /**
   * Jour de programme de la séance prévue aujourd'hui, `null` s'il n'y en a
   * pas. Lu ici, à la même source que `todayKind`, pour que la carte de
   * carburant de l'écran Nutrition n'ait pas sa propre idée du planning.
   */
  const [todayDay, setTodayDay] = useState<DayIndex | null>(null);
  /**
   * Semaine de programme en cours, `null` hors programme.
   *
   * C'est elle qui dit à l'écran Nutrition dans quelle PHASE on se trouve — une
   * semaine de deload allège les féculents des jours d'entraînement.
   *
   * Elle vient de `currentWeek` et non de la séance du jour : le mardi d'une
   * semaine de deload est un jour de repos, mais on est bien encore dans cette
   * semaine-là, et le bandeau doit le dire.
   */
  const [todayWeek, setTodayWeek] = useState<WeekIndex | null>(null);
  /**
   * Le module du programme en cours, `null` tant qu'on ne le sait pas encore.
   *
   * `null` plutôt que POWER 12 par défaut : au démarrage à froid, la lecture
   * du cycle actif est asynchrone. Avec POWER 12 comme valeur initiale, un
   * cycle MASS affichait une fraction de seconde la barre de POWER — six
   * onglets dont un Combine — avant de se corriger. La barre est donc
   * simplement absente le temps de la lecture, ce qui ne montre rien de faux.
   */
  const [programme, setProgramme] = useState<ModuleProgramme | null>(null);
  const timer = useRestTimer(alerts);
  const [route, navigate] = useRoute();
  const appUpdate = useAppUpdate();
  /** Incrémenté quand les réglages changent : force les écrans à se recharger. */
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    void (async () => {
      const row = await getSettingsRow();
      setAlerts({ sound: row.soundEnabled, vibration: row.vibrationEnabled });
      const iso = new Date().toISOString().slice(0, 10);
      const cycle = await cycleActif();
      const moduleActif = moduleDuCycle(cycle);
      setProgramme(moduleActif);
      const today = locateToday(row.startDate, iso, moduleActif, cycle?.pauses);
      const duProgramme: DayKind = today?.kind === 'session' ? 'train' : 'rest';
      setKindProgramme(duProgramme);
      setTodayKind((await dayKindOverride(iso)) ?? duProgramme);
      setTodayDay(today?.kind === 'session' ? today.session.day : null);
      setTodayWeek(
        currentWeek(
          row.startDate,
          new Date().toISOString().slice(0, 10),
          moduleActif,
          cycle?.pauses,
        ),
      );
    })();
  }, [dataVersion]);

  const openSession = useCallback(
    (week: WeekIndex, day: DayIndex) => navigate({ name: 'session', week, day }),
    [navigate],
  );

  const refresh = useCallback(() => setDataVersion((v) => v + 1), []);

  /*
   * « Ouvrir le programme » — depuis l'accueil, le catalogue ou le parcours.
   *
   * Le cycle est relu AU MOMENT de l'appui, pas pris dans l'état : le
   * catalogue vient souvent de le créer ou de l'activer, et l'état de l'App
   * n'a pas encore suivi.
   */
  const ouvrirProgramme = useCallback(() => {
    void (async () => {
      const cycle = await cycleActif();
      if (cycle?.programmeId === FEMMES_PROGRAMME_ID) {
        navigate({ name: 'femmes', vue: 'aujourdhui' });
      } else navigate({ name: 'today' });
    })();
  }, [navigate]);

  /*
   * « Commencer ce programme » depuis le premier lancement : le geste du
   * catalogue (`actionPour`), sans doublon. Un cycle ouvert se reprend ; un
   * programme jamais fait démarre, sans date (Réglages la pose) ; un programme
   * déjà terminé ou arrêté se recommence au catalogue, qui le fait confirmer.
   */
  const commencerProgramme = useCallback(
    (programmeId: string) => {
      void (async () => {
        const def = programmeParId(programmeId);
        if (def === null) return;
        const cycles = await tousLesCycles();
        const action = actionPour(def, cycles);
        if (action === 'reprendre') {
          const sien = cycles.find(
            (c) =>
              c.programmeId === programmeId && (c.statut === 'en-cours' || c.statut === 'prevu'),
          );
          if (sien?.id !== undefined) await activerCycle(sien.id);
        } else if (action === 'commencer') {
          await demarrerCycle({ programmeId, programmeVersion: def.version, startDate: '' });
        } else {
          navigate({ name: 'catalogue', famille: def.familleId });
          return;
        }
        refresh();
        ouvrirProgramme();
      })();
    },
    [navigate, refresh, ouvrirProgramme],
  );

  /*
   * « Et maintenant » de l'écran « Cycle terminé » : ouvrir un écran DU
   * programme d'un cycle, qui redevient le programme affiché.
   *
   * Le module est posé TOUT DE SUITE, avant de changer d'adresse : sinon la
   * garde « cet onglet n'existe pas dans ce programme » jugerait la nouvelle
   * adresse avec le programme d'avant (`#/combine` sous MASS ramène à
   * Aujourd'hui).
   */
  const ouvrirDansCycle = useCallback(
    (cycleId: number, vers: Route) => {
      void (async () => {
        const cycle = await activerCycle(cycleId);
        if (cycle === null) return;
        setProgramme(moduleDuCycle(cycle));
        refresh();
        navigate(vers);
      })();
    },
    [navigate, refresh],
  );

  /*
   * Le premier lancement (`regles-premier-lancement.md` §1) : une seule fois,
   * à l'ouverture sur l'Accueil, quand le téléphone n'a AUCUN cycle et que
   * l'écran n'a jamais été vu ni passé. `replace` : le bouton Retour ne doit
   * pas rebondir dessus.
   */
  useEffect(() => {
    if (route.name !== 'accueil' || premierLancementVu()) return;
    let vivant = true;
    void (async () => {
      const aucunCycle = (await tousLesCycles()).length === 0;
      if (vivant && aucunCycle) navigate({ name: 'bienvenue' }, true);
    })();
    return () => {
      vivant = false;
    };
  }, [route.name, navigate]);

  /*
   * L'aiguillage FEMMES, dans les deux sens.
   *
   * - Cycle FEMMES actif + route d'un module (`#/today` gardé en favori, le
   *   bouton Retour…) → les écrans FEMMES.
   * - Écrans FEMMES sans cycle FEMMES actif → le catalogue, où l'on démarre.
   *   Ils n'ont plus de mode « aperçu » : sans cycle, rien à enregistrer.
   *
   * `replace` : le bouton Retour ne doit pas rebondir sur l'écran écarté.
   *
   * Le cycle est RELU en base à chaque changement de route, pas pris dans un
   * état de l'App : juste après « Commencer », l'état n'a pas encore suivi,
   * et l'aiguillage renvoyait au catalogue un cycle FEMMES qui venait de
   * naître (vu au test navigateur).
   */
  useEffect(() => {
    const concerne = ROUTES_MODULE.has(route.name) || route.name === 'femmes';
    if (!concerne) return;
    let vivant = true;
    void (async () => {
      const femmesActif = (await cycleActif())?.programmeId === FEMMES_PROGRAMME_ID;
      if (!vivant) return;
      if (femmesActif && ROUTES_MODULE.has(route.name)) {
        /* FEMMES a sa Nutrition : le retour du questionnaire alimentaire
           (`#/nutrition`) y mène, plutôt qu'à Aujourd'hui. */
        navigate(
          { name: 'femmes', vue: route.name === 'nutrition' ? 'nutrition' : 'aujourdhui' },
          true,
        );
      } else if (!femmesActif && route.name === 'femmes') {
        navigate({ name: 'catalogue' }, true);
      }
    })();
    return () => {
      vivant = false;
    };
  }, [route, navigate, dataVersion]);

  /*
   * La semaine consultée se retient d'un onglet à l'autre.
   *
   * Elle ne vivait que dans l'URL : en passant par Nutrition, elle disparaissait
   * avec elle, et l'onglet Semaine rouvrait la 1. On la note donc à chaque fois
   * qu'on la regarde, y compris depuis une séance ouverte — c'est bien la
   * semaine où l'on se trouve.
   */
  useEffect(() => {
    if (route.name === 'week' || route.name === 'session') writeLastWeek(route.week);
  }, [route]);

  // Pendant une séance, la barre de navigation disparaît : l'écran est long,
  // le pouce navigue dedans, et une barre de plus multiplierait les appuis ratés.
  /*
   * FEMMES 8 porte SA barre de navigation, dans ses propres écrans.
   *
   * Sans cette ligne, les deux se superposaient : on lisait « Combine » —
   * un onglet de POWER 12 — sous un écran FEMMES. Chacun garde la sienne,
   * et on ne voit jamais les deux à la fois, comme pour la plateforme.
   */
  const premierLancement = route.name === 'bienvenue';
  const inSession = route.name === 'session' || route.name === 'femmes' || premierLancement;
  // Deux niveaux : la plateforme choisit un programme, le programme mène une
  // séance. Chacun garde sa barre, et on ne voit jamais les deux à la fois.
  const dansPlateforme =
    route.name === 'accueil' ||
    route.name === 'catalogue' ||
    route.name === 'parcours' ||
    route.name === 'evaluation' ||
    route.name === 'bienvenue' ||
    route.name === 'bibliotheque' ||
    route.name === 'fin-de-cycle' ||
    route.name === 'admin';
  const ecranFemmes = route.name === 'femmes';
  /*
   * « Cycle terminé » (`regles-fin-de-cycle.md` §4) : l'écran de la plateforme
   * qui parle d'UN cycle. Il prend le thème de SA famille, que ce cycle soit
   * le programme affiché ou non.
   */
  const finDeCycleId = route.name === 'fin-de-cycle' ? route.cycleId : null;

  /*
   * L'univers graphique se pose sur la racine du document, et non sur un
   * conteneur React : la barre de navigation, les feuilles modales et la
   * couleur de fond du navigateur vivent toutes en dehors de l'arbre des
   * écrans. Un attribut sur `<html>` les atteint toutes d'un coup.
   */
  useEffect(() => {
    let vivant = true;
    void (async () => {
      const cycle = await cycleActif();
      const clos = finDeCycleId === null ? null : await cycleParId(finDeCycleId);
      if (!vivant) return;
      document.documentElement.dataset.theme = themePour(
        cycle?.programmeId ?? null,
        dansPlateforme,
        ecranFemmes
          ? 'femmes'
          : clos !== null
            ? (familleVisuelle(clos.programmeId) ?? undefined)
            : undefined,
      );
      /*
       * Un programme importé peut porter le thème de POWER ou de MASS : ses
       * illustrations (dessins sur fond blanc) gardent pourtant leur fond
       * blanc sans voile. Ce repère le dit aux styles, quel que soit le thème.
       */
      const importe =
        !dansPlateforme &&
        !ecranFemmes &&
        cycle !== null &&
        programmeParId(cycle.programmeId)?.familleId === 'perso';
      if (importe) document.documentElement.dataset.importe = '';
      else delete document.documentElement.dataset.importe;
    })();
    return () => {
      vivant = false;
    };
  }, [dansPlateforme, ecranFemmes, finDeCycleId, dataVersion]);

  /**
   * L'onglet du programme que la route désigne, `null` si elle n'en désigne
   * aucun.
   *
   * `null` arrive dans deux cas : la route n'est pas un onglet (une séance,
   * l'accueil), ou c'est un onglet d'un AUTRE programme — un `#/combine`
   * gardé en favori puis ouvert pendant un cycle MASS, qui n'a pas de combine.
   */
  const onglet = programme?.onglets.find((o) => o.route === route.name) ?? null;

  /*
   * Une route d'onglet qui n'appartient pas au programme en cours ramène à la
   * séance du jour.
   *
   * Sans ça, `#/combine` sous MASS laissait l'URL sur un onglet inexistant :
   * aucun onglet de la barre n'était marqué actif, et le contenu affiché ne
   * correspondait plus à l'adresse. On remplace l'entrée d'historique plutôt
   * que d'en ajouter une, pour que le bouton Retour ne rebondisse pas.
   */
  useEffect(() => {
    if (programme === null) return;
    const estUnOnglet = ONGLETS_POSSIBLES.has(route.name);
    if (estUnOnglet && !programme.onglets.some((o) => o.route === route.name)) {
      navigate({ name: 'today' }, true);
    }
  }, [programme, route, navigate]);

  /*
   * Sur iOS, un élément en `position: fixed` est ancré au layout viewport, pas
   * à ce qu'on voit. Pendant le défilement, la barre de chrono remontait donc
   * au milieu de l'écran. On publie l'écart ici, une seule fois, et les deux
   * barres du bas s'en servent. Il vaut 0 partout ailleurs.
   */
  const vvOffset = useViewportOffset();

  /* Mesures d'usage (`regles-mesures-usage.md`) : un écran Progrès ouvert. */
  const vueOnglet = onglet?.vue;
  useEffect(() => {
    if (vueOnglet?.startsWith('progress') === true) noterProgresOuvert();
  }, [vueOnglet]);

  return (
    <div
      className={inSession ? styles.app : `${styles.app} ${styles.withNav}`}
      style={{ '--vv-offset': `${vvOffset}px` } as CSSProperties}
    >
      {appUpdate.ready && (
        <div className={styles.updateBar} role="status">
          <span>Nouvelle version disponible.</span>
          <button type="button" className={styles.updateButton} onClick={appUpdate.update}>
            Mettre à jour
          </button>
          <button type="button" className={styles.updateLater} onClick={appUpdate.dismiss}>
            Plus tard
          </button>
        </div>
      )}

      <main>
        {renderScreen(
          route,
          programme,
          onglet,
          dataVersion,
          todayKind,
          kindProgramme,
          todayDay,
          todayWeek,
          openSession,
          navigate,
          refresh,
          timer,
          ouvrirProgramme,
          commencerProgramme,
          ouvrirDansCycle,
        )}
      </main>

      <RestBar timer={timer} />

      {/* Le premier lancement n'a pas de menu : une question par écran. */}
      {dansPlateforme && !premierLancement && (
        <nav className={styles.nav} aria-label={`Navigation ${MARQUE_CAPITALES}`}>
          {PLATEFORME.map((tab) => {
            // La bibliothèque s'ouvre depuis l'Accueil : son onglet reste allumé.
            const active =
              route.name === tab.name || (tab.name === 'accueil' && route.name === 'bibliotheque');
            return (
              <button
                key={tab.name}
                type="button"
                className={`${styles.tab} ${active ? styles.tabOn : ''}`}
                onClick={() => navigate({ name: tab.name })}
                aria-current={active ? 'page' : undefined}
              >
                <span className={styles.tabIcon}>
                  <Icon name={tab.icon} size="21px" />
                </span>
                <span className={styles.tabLabel}>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {!inSession && !dansPlateforme && programme !== null && (
        <nav className={styles.nav} aria-label={`Navigation ${programme.id}`}>
          {/*
            Le retour vers l'accueil, en PREMIÈRE case de la barre.

            ── Pourquoi dans la barre, et pas dans les en-têtes ────────────

            Il vivait dans l'écran Aujourd'hui, et nulle part ailleurs : une
            puce « ← Dcross-fit » posée au-dessus du bandeau, qui rallongeait
            cet écran-là et décalait sa photo vers le bas. Les cinq autres
            rubriques n'avaient aucun retour — il fallait repasser par
            Aujourd'hui pour sortir du programme.

            Le mettre ici le rend identique partout, au même pixel, sans
            ajouter un seul bandeau ni toucher à un seul en-tête. Et il vaut
            pour TOUS les programmes, présents et à venir : il est posé par
            l'application, pas déclaré par chaque module.

            Il n'apparaît pas pendant une séance — la barre entière disparaît
            alors, et c'est voulu : on ne sort pas d'une séance en cours par
            un appui à côté.
          */}
          <button
            type="button"
            className={`${styles.tab} ${styles.tabRetour}`}
            onClick={() => navigate({ name: 'accueil' })}
          >
            <span className={styles.tabIcon}>
              <Icon name="arrow-left" size="21px" />
            </span>
            <span className={styles.tabLabel}>{MARQUE_CAPITALES}</span>
          </button>

          {programme.onglets.map((tab) => {
            const active = route.name === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                className={`${styles.tab} ${active ? styles.tabOn : ''}`}
                onClick={() =>
                  navigate(
                    tab.route === 'week'
                      ? { name: 'week', week: weekForTab(route) }
                      : { name: tab.route },
                  )
                }
                aria-current={active ? 'page' : undefined}
              >
                <span className={styles.tabIcon}>
                  <Icon name={tab.icon} size="21px" />
                </span>
                <span className={styles.tabLabel}>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

function renderScreen(
  route: Route,
  programme: ModuleProgramme | null,
  onglet: OngletProgramme | null,
  dataVersion: number,
  todayKind: DayKind,
  kindProgramme: DayKind,
  todayDay: DayIndex | null,
  todayWeek: WeekIndex | null,
  openSession: (week: WeekIndex, day: DayIndex) => void,
  navigate: (route: Route) => void,
  refresh: () => void,
  timer: ReturnType<typeof useRestTimer>,
  ouvrirProgramme: () => void,
  commencerProgramme: (programmeId: string) => void,
  ouvrirDansCycle: (cycleId: number, vers: Route) => void,
) {
  /* « Cycle terminé » : le bilan d'un cycle clos (`regles-fin-de-cycle.md`). */
  const ouvrirFinDeCycle = (cycleId: number) => navigate({ name: 'fin-de-cycle', cycleId });
  /*
   * MASS FORCE : tant que les choix du cycle et le combiné ne sont pas faits,
   * la séance du jour, la semaine et les séances cèdent la place à l'écran de
   * départ. Les autres onglets restent ouverts — le Combiné d'abord.
   */
  const porte = (ecran: ReactElement) =>
    /*
     * Un cycle dont le programme est inconnu (lot 3 de l'ADR perso) : la
     * séance du jour, la semaine et les séances cèdent la place à l'écran
     * « indisponible ». Réglages reste ouvert, pour restaurer une sauvegarde.
     */
    programme?.id === ID_PROGRAMME_INDISPONIBLE ? (
      <ProgrammeIndisponibleScreen
        onReglages={() => navigate({ name: 'settings' })}
        onAccueil={() => navigate({ name: 'accueil' })}
      />
    ) : programme?.id === MASS_FORCE_PROGRAMME_ID ? (
      <PorteMassForce
        key={`porte-${dataVersion}`}
        onCombine={() => navigate({ name: 'combine' })}
        onChanged={refresh}
      >
        {ecran}
      </PorteMassForce>
    ) : (
      ecran
    );

  switch (route.name) {
    /*
     * FEMMES 8 a ses propres écrans, branchés sur SON cycle : ils lisent et
     * écrivent `femmesSeances`, jamais les séances de POWER.
     */
    case 'femmes':
      return (
        <EcransFemmes
          vue={route.vue}
          onNaviguer={(v) => navigate({ name: 'femmes', vue: v })}
          onSortir={() => navigate({ name: 'accueil' })}
          onDataChanged={refresh}
          onFinDeCycle={ouvrirFinDeCycle}
          timer={timer}
        />
      );

    case 'accueil':
      return (
        <AccueilScreen
          key={dataVersion}
          onReprendre={ouvrirProgramme}
          onCatalogue={() => navigate({ name: 'catalogue' })}
          onFamille={(famille) => navigate({ name: 'catalogue', famille })}
          onProgramme={commencerProgramme}
          onFinDeCycle={ouvrirFinDeCycle}
          onOuvrirCycle={(cycleId) => ouvrirDansCycle(cycleId, { name: 'today' })}
          onDonneesChangees={refresh}
          onParcours={() => navigate({ name: 'parcours' })}
          onBibliotheque={() => navigate({ name: 'bibliotheque' })}
          onQuestionnaire={() => navigate({ name: 'questionnaire' })}
          onReglages={() => navigate({ name: 'settings' })}
        />
      );

    case 'bibliotheque':
      return <BibliothequeScreen />;

    case 'fin-de-cycle':
      return (
        <FinDeCycleScreen
          key={`${route.cycleId}-${dataVersion}`}
          cycleId={route.cycleId}
          onCatalogue={(famille) =>
            navigate(famille === null ? { name: 'catalogue' } : { name: 'catalogue', famille })
          }
          onMesExercices={() => navigate({ name: 'remplacements', finDeCycle: true })}
          onEcranDuProgramme={(cycleId, ecran) =>
            ouvrirDansCycle(
              cycleId,
              // LADIES a ses propres écrans : son Progrès est un onglet à elle.
              ecran === 'progres-ladies' ? { name: 'femmes', vue: 'progres' } : { name: ecran },
            )
          }
          onAccueil={() => navigate({ name: 'accueil' })}
        />
      );

    case 'bienvenue':
      return (
        <PremierLancementScreen
          key={route.questions === true ? 'questions' : 'bienvenue'}
          depart={route.questions === true ? 'questions' : 'bienvenue'}
          onCommencer={commencerProgramme}
          onCatalogue={() => navigate({ name: 'catalogue' })}
          onImporter={() => navigate({ name: 'catalogue', famille: 'perso' })}
        />
      );

    case 'catalogue':
      return (
        <CatalogueScreen
          key={`${dataVersion}-${route.famille ?? ''}`}
          familleOuverte={route.famille}
          onOuvrirProgramme={ouvrirProgramme}
          onDataChanged={refresh}
        />
      );

    case 'evaluation':
      return <EvaluationScreen onRetour={() => navigate({ name: 'catalogue', famille: 'mass' })} />;

    case 'admin':
      return <AdminScreen onRetour={() => navigate({ name: 'accueil' })} />;

    case 'questionnaire':
      return (
        <QuestionnairePlanScreen
          onRetour={() => {
            refresh();
            navigate({ name: 'nutrition' });
          }}
        />
      );

    case 'remplacements':
      // Ouvert depuis Aujourd'hui (fin de cycle) ou les Réglages : on y revient.
      return (
        <RemplacementsScreen
          finDeCycle={route.finDeCycle === true}
          onRetour={() => {
            refresh();
            if (window.history.length > 1) window.history.back();
            else navigate({ name: 'today' });
          }}
        />
      );

    case 'parcours':
      return (
        <ParcoursScreen
          key={dataVersion}
          onOuvrirProgramme={ouvrirProgramme}
          onFinDeCycle={ouvrirFinDeCycle}
          onDataChanged={refresh}
        />
      );

    case 'session':
      return porte(
        <SessionScreen
          key={`${route.week}-${route.day}-${dataVersion}`}
          week={route.week}
          day={route.day}
          timer={timer}
          onBack={() => navigate({ name: 'week', week: route.week })}
          onCycleTermine={(cycleId) => {
            refresh();
            ouvrirFinDeCycle(cycleId);
          }}
        />,
      );

    case 'week':
      /*
       * La clé ne porte PAS la semaine : la changer remontait tout l'écran, et
       * la bande des treize semaines repartait de son début — la pastille
       * choisie sortait de l'écran dès la semaine 7. Le chargement des jours
       * dépend déjà de `week` par son effet, aucun remontage n'est nécessaire.
       */
      return porte(
        <WeekScreen
          key={dataVersion}
          week={route.week}
          onChangeWeek={(w) => navigate({ name: 'week', week: w })}
          onOpen={openSession}
          onGoNutrition={() => navigate({ name: 'nutrition' })}
        />,
      );

    default:
      break;
  }

  const today = (
    <TodayScreen
      key={dataVersion}
      onOpen={openSession}
      onGoWeek={(w) => navigate({ name: 'week', week: w })}
      onGoSettings={() => navigate({ name: 'settings' })}
      onGoNutrition={() => navigate({ name: 'nutrition' })}
      onDataChanged={refresh}
      onFinDeCycle={ouvrirFinDeCycle}
      todayKind={todayKind}
    />
  );

  /*
   * Tant que le programme du cycle n'est pas lu, un onglet autre que la séance
   * du jour n'affiche rien.
   *
   * Afficher la séance du jour à sa place ferait clignoter un écran qu'on n'a
   * pas demandé — recharger `#/settings` montrait l'écran Aujourd'hui une
   * fraction de seconde. La séance du jour, elle, s'affiche tout de suite :
   * c'est l'écran d'atterrissage, et il sait se charger seul.
   */
  if (programme === null) return route.name === 'today' ? today : null;
  const todayPorte = porte(today);

  /*
   * L'aiguillage des onglets se fait sur la VUE, pas sur la route.
   *
   * C'est ce qui permet à `#/nutrition` d'ouvrir le plan au gramme près sous
   * POWER 12 et les principes sous MASS 4, sans changer d'adresse : c'est le
   * module du programme qui a dit, dans ses onglets, quel écran répond.
   */
  switch (onglet?.vue) {
    case 'progress':
      return <ProgressScreen key={dataVersion} programme={programme} />;

    case 'progress-volume':
      return <ProgressVolumeScreen key={dataVersion} programme={programme} />;

    case 'progress-force':
      return <ProgresForceScreen key={dataVersion} programme={programme} />;

    case 'progress-commun':
      return <ProgresCommunScreen key={dataVersion} programme={programme} />;

    case 'nutrition':
      /*
       * `todayKind` fait partie de la clé, pas seulement des props : l'écran
       * s'en sert pour choisir le palier affiché à l'ouverture, et cette
       * décision est prise une seule fois, au montage. Or au démarrage à froid
       * les réglages sont encore en train d'être lus, donc `todayKind` vaut
       * « repos » pendant un instant — sans cette clé, un lundi s'ouvrait sur
       * la journée de repos et y restait.
       */
      return (
        <NutritionScreen
          key={`${dataVersion}-${todayKind}`}
          todayKind={todayKind}
          kindProgramme={kindProgramme}
          todayDay={todayDay}
          todayWeek={todayWeek}
          onDayKindChange={refresh}
          // La carte « Créatine » : POWER et MASS (Guillaume, 27 novembre).
          // L'écran ne la montre jamais dans le plan historique.
          creatine
        />
      );

    case 'nutrition-principes':
    case 'nutrition-calcul':
      /*
       * MASS (Guillaume, 27 novembre) : le calcul de l'appli, lu avec le
       * regard MASS. `nutrition-principes` (MASS CONGESTION) garde ses six
       * principes en tête ; `nutrition-calcul` (MASS FORCE) n'a que le calcul.
       * Ni l'un ni l'autre n'ouvre le plan historique de POWER.
       */
      return (
        <NutritionPrincipesScreen
          key={`${dataVersion}-${todayKind}`}
          todayKind={todayKind}
          kindProgramme={kindProgramme}
          todayDay={todayDay}
          todayWeek={todayWeek}
          onDayKindChange={refresh}
          programmeId={programme.id}
          principes={onglet.vue === 'nutrition-principes'}
          {...visuelFamille(programme.id, 'nutrition')}
        />
      );

    case 'combine':
      return <CombineScreen key={dataVersion} />;

    case 'evaluation':
      return <EvaluationScreen key={dataVersion} />;

    case 'a-venir':
      return (
        <AVenirScreen
          titre={onglet?.label ?? ''}
          {...(onglet?.route === 'nutrition'
            ? visuelFamille(programme.id, 'nutrition')
            : onglet?.route === 'progress'
              ? visuelFamille(programme.id, 'progres')
              : {})}
          {...(onglet?.route === 'progress' ? titresAVenir(programme.id, 'progres') : {})}
        />
      );

    case 'mesures':
      return <MesuresScreen key={dataVersion} {...visuelFamille(programme.id, 'mesures')} />;

    case 'settings':
      return <SettingsScreen key={dataVersion} onChanged={refresh} programme={programme} />;

    default:
      return todayPorte;
  }
}

/** Sur-titre et sous-titre du bandeau de la famille, pour un onglet « à venir ». */
function titresAVenir(
  programmeId: string,
  ecran: EcranEntete,
): { surTitre?: string; sousTitre?: string } {
  const t = titresBandeauDe(programmeId, ecran);
  return t === null ? {} : { surTitre: t.marque, sousTitre: t.sous };
}

/** Le bandeau de la famille du programme pour cet écran, prêt à étaler en props. */
function visuelFamille(programmeId: string, ecran: EcranEntete): { visuel?: VisuelNom } {
  const v = enteteDe(programmeId, ecran);
  return v === undefined ? {} : { visuel: v };
}
