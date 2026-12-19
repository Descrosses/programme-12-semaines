/**
 * Le point d'entrée des écrans FEMMES : il détient le cycle et fait les
 * écritures.
 *
 * ── Ce qui vit où ─────────────────────────────────────────────────────────
 *
 * - En BASE : le profil de départ (niveau, deux réponses de sécurité), posé
 *   sur la ligne du cycle, et les séances faites (`femmesSeances`).
 * - En MÉMOIRE : ce qu'on regarde — semaine, jour, maison ou salle, exercice
 *   ouvert. À l'ouverture, on se place sur la prochaine séance à faire.
 *
 * Tant que le profil n'est pas rempli, seul l'écran de départ s'affiche :
 * aucune séance ne s'ouvre sans les deux réponses de sécurité.
 */

import { noterProgresOuvert } from '../../state/mesuresUsage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CycleRow, FemmesSeanceRow } from '../../db/db';
import {
  FEMMES_PROGRAMME_ID,
  enregistrerProfilFemmes,
  majSeanceFemmes,
  marquerSeanceFemmesNonFaite,
  modifierExerciceFemmes,
  rouvrirSeanceFemmes,
  seancesFemmes,
  terminerSeanceFemmes,
} from '../../db/femmesRepo';
import { cycleActif } from '../../db/repo';
import { arreterCycle, cloreCycle } from '../../db/finDeCycle';
import { programmeParId } from '../../data/catalogue';
import { WEEKS } from '../../data/femmes/types';
import { conditionsLadies } from '../../engine/finDeCycle';
import { avancement, historique } from '../../engine/femmes/avancement';
import { DEFAULT_SETTINGS, type SessionContext } from '../../engine/femmes/types';
import { appliquerNote, appliquerTour, type ContexteTour } from '../../engine/femmes/tours';
import type { ResolvedSlot } from '../../data/femmes/types';
import type { RestTimer } from '../../state/useRestTimer';
import { SeanceFemmes, type ResumeSeanceFemmes } from './SeanceFemmes';
import { applique } from './etat';
import {
  ETAT_INITIAL,
  FemmesAujourdhui,
  FemmesProfil,
  FemmesSemaine,
  type DonneesFemmes,
  type EtatFemmes,
  type FinDuCycleFemmes,
  type ProfilSaisi,
} from './FemmesScreens';
import type { OngletFemmes } from './Pieces';
import { FemmesNutrition } from './NutritionFemmes';
import { FemmesProgres } from './ProgresFemmes';
import { sauvegardeAuto } from '../../cloud/sauvegarde';
import { BilanDeSeance } from '../../components/BilanDeSeance';
import { EXERCISES as EXERCICES_FEMMES } from '../../data/femmes/exercises';
import { seancesFemmesDesAutresCycles } from '../../db/femmesRepo';
import { bilanSeanceFemmes, seriesFemmes } from '../../engine/femmes/progres';
import type { BilanSeance } from '../../engine/progres';
import s from './Femmes.module.css';

export type VueFemmes =
  | 'aujourdhui'
  | 'semaine'
  | 'seance'
  | 'exercice'
  | 'securite'
  | 'nutrition'
  | 'progres';

export function EcransFemmes({
  vue,
  onNaviguer,
  onSortir,
  onDataChanged,
  onFinDeCycle,
  timer,
}: {
  vue: VueFemmes;
  /** Le chrono de repos de l'App, le même que POWER : la barre du bas l'affiche. */
  timer: RestTimer;
  onNaviguer: (v: VueFemmes) => void;
  /*
   * La sortie du programme, vers l'accueil MAJK — le bouton « MAJK » de la
   * barre du bas.
   */
  onSortir: () => void;
  /** Prévient l'App qu'un cycle vient de se terminer. */
  onDataChanged: () => void;
  /** Ouvre l'écran « Cycle terminé » d'un cycle (`regles-fin-de-cycle.md` §8.3). */
  onFinDeCycle?: (cycleId: number) => void;
}) {
  /* `undefined` : pas encore lu. `null` : pas de cycle FEMMES actif. */
  const [cycle, setCycle] = useState<CycleRow | null | undefined>(undefined);
  const [seances, setSeances] = useState<FemmesSeanceRow[]>([]);
  /* Les séances LADIES des autres cycles : lues une fois, pour les records. */
  const [anciennes, setAnciennes] = useState<FemmesSeanceRow[]>([]);
  const [etat, setEtat] = useState<EtatFemmes>(ETAT_INITIAL);
  /*
   * Le bilan de fin de séance (`regles-progres.md` §3), entre « Séance
   * terminée » et Aujourd'hui. `suite` : ce que « Séance terminée » faisait
   * avant lui, remis à « Continuer ».
   */
  const [bilan, setBilan] = useState<{
    titre: string;
    bilan: BilanSeance;
    suite: () => void;
  } | null>(null);

  const relire = useCallback(async () => {
    const c = await cycleActif();
    if (c?.programmeId !== FEMMES_PROGRAMME_ID || c.id === undefined) {
      setCycle(null);
      return null;
    }
    const lignes = await seancesFemmes(c.id);
    setCycle(c);
    setSeances(lignes);
    return { c, lignes };
  }, []);

  /* Mesures d'usage (`regles-mesures-usage.md`) : l'écran Progrès ouvert. */
  useEffect(() => {
    if (vue === 'progres') noterProgresOuvert();
  }, [vue]);

  /* À l'ouverture : on se place sur la prochaine séance à faire. */
  useEffect(() => {
    void relire().then((lu) => {
      if (!lu) return;
      if (lu.c.id !== undefined) {
        void seancesFemmesDesAutresCycles(lu.c.id)
          .then(setAnciennes)
          .catch(() => setAnciennes([]));
      }
      const p = avancement(lu.lignes).prochaine;
      setEtat((e) => ({
        ...e,
        niveau: lu.c.femmes?.niveau ?? e.niveau,
        ...(p ? { semaine: p.semaine, jour: p.jour } : {}),
      }));
    });
  }, [relire]);

  const donnees: DonneesFemmes | null = useMemo(() => {
    if (!cycle) return null;
    const ctx: SessionContext = {
      settings: {
        ...DEFAULT_SETTINGS,
        safety: cycle.femmes?.safety ?? DEFAULT_SETTINGS.safety,
      },
      history: historique(seances),
    };
    const avance = avancement(seances);
    /*
     * La fin du cycle (§8.4) : terminé, arrêté, ou encore en cours alors que
     * plus aucune séance n'attend — c'est qu'il manque des séances « faites ».
     */
    const fin: FinDuCycleFemmes | undefined =
      cycle.statut === 'termine'
        ? { etat: 'termine' }
        : cycle.statut === 'arrete'
          ? { etat: 'arrete' }
          : cycle.statut === 'en-cours' && avance.termine
            ? {
                etat: 'au-bout',
                nom: programmeParId(cycle.programmeId)?.nom ?? cycle.programmeId,
                semaines: WEEKS.length,
                conditions: conditionsLadies(avance),
              }
            : undefined;
    return {
      ctx,
      seances,
      anciennes,
      avance,
      depuis: cycle.createdAt,
      ...(fin !== undefined ? { fin } : {}),
    };
  }, [cycle, seances, anciennes]);

  /* Les onglets du bas ne mènent qu'aux écrans qui existent ; les autres
     ramènent à Aujourd'hui plutôt que d'ouvrir une page vide. */
  const aller = (o: OngletFemmes) => {
    if (o === 'majk') onSortir();
    else if (o === 'semaine') onNaviguer('semaine');
    else if (o === 'reglages') onNaviguer('securite');
    else if (o === 'nutrition') onNaviguer('nutrition');
    else if (o === 'progres') onNaviguer('progres');
    else onNaviguer('aujourdhui');
  };

  if (cycle === undefined) return <div className={s.page} />;
  // Sans cycle FEMMES, l'App renvoie au catalogue : rien à afficher ici.
  if (cycle === null || cycle.id === undefined || donnees === null) {
    return <div className={s.page} />;
  }
  const cycleId = cycle.id;

  async function enregistrerProfil(p: ProfilSaisi) {
    await enregistrerProfilFemmes(cycleId, p);
    setEtat((e) => applique(e, { niveau: p.niveau }));
    await relire();
  }

  // Le départ : obligatoire tant que le profil n'existe pas.
  if (cycle.femmes === undefined) {
    return (
      <FemmesProfil
        initial={null}
        depart
        onValider={async (p) => {
          await enregistrerProfil(p);
          onNaviguer('aujourdhui');
        }}
        onAller={aller}
      />
    );
  }

  /* La séance ouverte, telle que la base la désigne. */
  const cible = { cycleId, semaine: etat.semaine, jour: etat.jour, version: etat.version };
  const ctxTour = (slot: ResolvedSlot, planned: number): ContexteTour => ({
    exerciseId: slot.exercise.id,
    week: etat.semaine,
    day: etat.jour,
    date: new Date().toISOString().slice(0, 10),
    version: etat.version,
    planned,
  });
  const ligneOuverte = seances.find((x) => x.semaine === etat.semaine && x.jour === etat.jour);

  async function terminer(resume: ResumeSeanceFemmes) {
    const debut = ligneOuverte?.debut;
    const { semaine, jour } = etat;
    const fin = await terminerSeanceFemmes({ cycleId, semaine, jour, version: etat.version });
    const lu = await relire();
    const suite = () => {
      setBilan(null);
      // On passe à la séance suivante : c'est elle que montre Aujourd'hui.
      const p = lu ? avancement(lu.lignes).prochaine : null;
      if (p) setEtat((e) => applique(e, { semaine: p.semaine, jour: p.jour }));
      if (fin) onDataChanged();
      // Le cycle vient de se clore : son écran « Cycle terminé » (§8.3).
      if (fin && onFinDeCycle) onFinDeCycle(cycleId);
      else onNaviguer('aujourdhui');
    };
    /*
     * Le bilan avant de revenir à Aujourd'hui. S'il ne peut pas être calculé,
     * on y revient comme avant : un bilan raté ne retient personne sur une
     * séance finie.
     */
    try {
      const id = lu?.lignes.find((x) => x.semaine === semaine && x.jour === jour)?.id;
      if (lu === null || id === undefined) return suite();
      setBilan({
        titre: resume.titre,
        bilan: bilanSeanceFemmes(seriesFemmes([...anciennes, ...lu.lignes]), {
          id,
          ...(debut !== undefined ? { debut } : {}),
          fin: Date.now(),
          toursValides: resume.toursValides,
          toursPrevus: resume.toursPrevus,
        }),
        suite,
      });
    } catch {
      suite();
    }
  }

  /*
   * « Séance non faite » sur la séance ouverte. En la passant, on se place
   * sur la prochaine à faire et on revient à Aujourd'hui ; en annulant, on
   * reste sur la séance.
   */
  async function nonFaite(semaine: EtatFemmes['semaine'], jour: EtatFemmes['jour'], oui: boolean) {
    const fin = await marquerSeanceFemmesNonFaite({
      cycleId,
      semaine,
      jour,
      version: etat.version,
      nonFaite: oui,
    });
    const lu = await relire();
    if (fin) onDataChanged();
    if (!oui) return;
    const p = lu ? avancement(lu.lignes).prochaine : null;
    if (p) setEtat((e) => applique(e, { semaine: p.semaine, jour: p.jour }));
    onNaviguer('aujourdhui');
  }

  if (vue === 'semaine') {
    return (
      <FemmesSemaine
        etat={etat}
        donnees={donnees}
        onSemaine={(w) => setEtat(applique(etat, { semaine: w }))}
        onJour={(d) => {
          setEtat(applique(etat, { jour: d }));
          onNaviguer('seance');
        }}
        onAller={aller}
      />
    );
  }
  /*
   * La séance, sur UN écran comme POWER. L'ancienne vue « exercice » (un
   * exercice en plein écran) y mène aussi : un lien gardé en favori ne tombe
   * pas sur une page vide.
   */
  if (vue === 'seance' || vue === 'exercice') {
    return (
      <>
        <SeanceFemmes
          etat={etat}
          donnees={donnees}
          timer={timer}
          actions={{
            onRetour: () => onNaviguer('semaine'),
            onVersion: (v) => setEtat(applique(etat, { version: v })),
            onDemarrer: async () => {
              await majSeanceFemmes({ ...cible, patch: { debut: Date.now() } });
              await relire();
            },
            onEchauffement: async (ids) => {
              await majSeanceFemmes({ ...cible, patch: { echauffement: ids } });
              await relire();
            },
            onTour: async (slot, i, tour, planned) => {
              // Le premier tour validé démarre la séance, comme la première
              // série validée démarre le chrono de POWER.
              if (ligneOuverte?.debut === undefined) {
                await majSeanceFemmes({ ...cible, patch: { debut: Date.now() } });
              }
              await modifierExerciceFemmes({
                ...cible,
                exerciseId: slot.exercise.id,
                modifier: (ancien) => appliquerTour(ancien, ctxTour(slot, planned), i, tour),
              });
              await relire();
            },
            onNote: async (slot, planned, patch) => {
              await modifierExerciceFemmes({
                ...cible,
                exerciseId: slot.exercise.id,
                modifier: (ancien) => appliquerNote(ancien, ctxTour(slot, planned), patch),
              });
              await relire();
            },
            onTerminer: async (resume) => {
              timer.skip();
              await terminer(resume);
              // Compte en ligne : la séance part en sauvegarde, sans rien attendre.
              sauvegardeAuto();
            },
            onRouvrir: async () => {
              await rouvrirSeanceFemmes(cible);
              await relire();
            },
            onNonFaite: (oui) => void nonFaite(etat.semaine, etat.jour, oui),
          }}
        />
        {bilan !== null && (
          <BilanDeSeance
            titre={bilan.titre}
            bilan={bilan.bilan}
            nomDe={(id) => EXERCICES_FEMMES[id]?.name ?? id}
            onContinuer={bilan.suite}
          />
        )}
      </>
    );
  }
  if (vue === 'nutrition') {
    return <FemmesNutrition seances={seances} onAller={aller} />;
  }
  if (vue === 'progres') {
    return <FemmesProgres cycleId={cycle.id} onAller={aller} />;
  }
  if (vue === 'securite') {
    return (
      <FemmesProfil
        initial={cycle.femmes}
        depart={false}
        onValider={enregistrerProfil}
        onAller={aller}
      />
    );
  }

  return (
    <FemmesAujourdhui
      etat={etat}
      donnees={donnees}
      onAller={aller}
      onCommencer={() => onNaviguer('seance')}
      onNonFaite={() => void nonFaite(etat.semaine, etat.jour, true)}
      {...(onFinDeCycle ? { onVoirBilan: () => onFinDeCycle(cycleId) } : {})}
      onClore={async () => {
        // Refusée en base si les 24 séances n'y sont pas (§8.4).
        const clos = await cloreCycle(cycleId);
        await relire();
        onDataChanged();
        if (clos) onFinDeCycle?.(cycleId);
      }}
      onArreter={async () => {
        await arreterCycle(cycleId);
        await relire();
        onDataChanged();
      }}
    />
  );
}
