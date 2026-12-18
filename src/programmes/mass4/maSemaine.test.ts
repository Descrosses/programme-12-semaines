/**
 * MASS CONGESTION — « Ma semaine » (`regles-mass-cinq-seances.md` §7, VALIDÉ
 * « go lot B »). Ce que ces tests gardent :
 * - §7.2 : le tableau des jours ouverts, relu case par case ; à 4 séances
 *   aucun jour fermé ; chaque jour fermé a SA phrase, celle du .md ;
 * - §7.3 : un toucher rend TOUJOURS une semaine qui respecte les règles ; la
 *   séance touchée y est ; ce que la personne a placé reste ; aucune
 *   impasse, 4 touchers au plus, 3 séances déplacées au plus ;
 * - §7.4 : le texte des règles, mot pour mot ;
 * - §7.5 : des places fausses sont ignorées, la semaine proposée ne s'écrit
 *   pas ; §7.6 : une séance déplacée garde son contenu, sa consigne nomme la
 *   séance, à 4 séances aussi.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { DayIndex } from '../../data/types';
import { EMPTY_CONTEXT } from '../../engine/types';
import {
  ACCENTS_MASS4,
  SEMAINES_5,
  clesDe,
  formulesValides,
  lignesDeLaCase,
  nomDuJour,
  placesDeLaSemaine,
  placesRetenues,
  poserFormule,
  reglesEnfreintes,
  semaineDe,
  semaineDeLaFormule,
  semaineDesPlaces,
  type AccentMass4,
  type CleSeance,
  type PlacesMass4,
} from './cinqSeances';
import {
  RAISONS_JOUR_FERME,
  REGLES_MA_SEMAINE,
  TEXTES_MA_SEMAINE,
  annonceDuToucher,
  jourOuvert,
  nomDeLaLigne,
  placer,
  placesProposees,
  raisonJourFerme,
  reglesAffichees,
  resumeDeLaSemaine,
  seancesDeplacees,
  semainesPossibles,
  type EtatMaSemaine,
} from './maSemaine';
import { MASS4, moduleMass4 } from './module';

const REGLES = readFileSync('regles-mass-cinq-seances.md', 'utf8');
const SECTION_7 = REGLES.slice(REGLES.indexOf('\n## 7. '), REGLES.indexOf('\n## 8. '));
/** Le texte à plat : sans retour à la ligne, sans chevron de citation ni gras. */
const plat = (s: string) => s.replace(/^> ?/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
const TEXTE_7 = plat(SECTION_7);

const FORMULES: (AccentMass4 | null)[] = [null, ...ACCENTS_MASS4.map((a) => a.id)];
const JOURS = [0, 1, 2, 3, 4, 5, 6] as const;
const libelle = (id: AccentMass4) => ACCENTS_MASS4.find((a) => a.id === id)!.libelle;
const idDe = (nom: string) => ACCENTS_MASS4.find((a) => a.libelle === nom)!.id;
const depart = (accent: AccentMass4 | null): EtatMaSemaine => ({
  places: placesProposees(accent),
  placees: [],
});
const respecte = (accent: AccentMass4 | null, places: PlacesMass4): boolean => {
  const semaine = semaineDesPlaces(accent, places);
  return semaine !== null && reglesEnfreintes(semaine).length === 0;
};

/** « mardi à dimanche », « mercredi, samedi » → les jours. */
function joursEcrits(texte: string): number[] {
  const rang = (nom: string) => {
    const j = JOURS.find((x) => nomDuJour(x) === nom.trim());
    expect(j, nom).toBeDefined();
    return j!;
  };
  const plage = /^(\S+) à (\S+)$/.exec(texte.trim());
  if (plage) return JOURS.filter((j) => j >= rang(plage[1]!) && j <= rang(plage[2]!));
  return texte.split(',').map(rang);
}

describe('§7.2 — les jours fermés', () => {
  it('les semaines possibles : 336 à 4 séances, 12 / 52 / 12 / 48 à 5', () => {
    expect(FORMULES.map((a) => semainesPossibles(a).length)).toEqual([336, 12, 52, 12, 48]);
    for (const accent of FORMULES) {
      for (const w of semainesPossibles(accent)) expect(respecte(accent, w)).toBe(true);
      expect(respecte(accent, placesProposees(accent))).toBe(true);
    }
  });

  it('à 4 séances, aucun jour n’est fermé : les 28 cases sont ouvertes', () => {
    expect(TEXTE_7).toContain("À 4 séances, aucun jour n'est fermé (les 28 cases sont ouvertes)");
    for (const cle of clesDe(null)) {
      for (const jour of JOURS) {
        expect(jourOuvert(null, cle, jour)).toBe(true);
        expect(raisonJourFerme(null, cle, jour)).toBeNull();
      }
    }
  });

  it('le tableau du .md, case par case : les jours ouverts de chaque séance', () => {
    const lignes = SECTION_7.split('\n')
      .filter((l) => l.startsWith('|'))
      .map((l) =>
        l
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      )
      .filter((c) => ACCENTS_MASS4.some((a) => a.libelle === c[0]));
    expect(lignes.map((l) => l[0])).toEqual(ACCENTS_MASS4.map((a) => a.libelle));
    for (const [nom, complete, deuxieme, autres] of lignes) {
      const accent = idDe(nom!);
      const ouverts = (cle: CleSeance) => JOURS.filter((j) => jourOuvert(accent, cle, j));
      expect(ouverts(accent), nom).toEqual(joursEcrits(complete!));
      expect(ouverts('deuxieme'), nom).toEqual(joursEcrits(deuxieme!));
      const lues = new Set<AccentMass4>();
      for (const morceau of autres!.split(' · ')) {
        const [noms, jours] = morceau.split(' : ') as [string, string];
        for (const n of noms.split(', ')) {
          lues.add(idDe(n));
          expect(ouverts(idDe(n)), `${nom} — ${n}`).toEqual(joursEcrits(jours));
        }
      }
      // Les trois autres séances, toutes, et aucune autre.
      expect([...lues].sort()).toEqual(clesDe(accent).slice(2).sort());
    }
  });

  it('chaque jour fermé a SA phrase, et les six phrases sont celles du .md', () => {
    for (const phrase of Object.values(RAISONS_JOUR_FERME)) {
      expect(TEXTE_7, phrase).toContain(`« ${phrase} »`);
    }
    const vues = new Set<string>();
    for (const accent of ACCENTS_MASS4.map((a) => a.id)) {
      for (const cle of clesDe(accent)) {
        for (const jour of JOURS) {
          const raison = raisonJourFerme(accent, cle, jour);
          expect(raison === null, `${accent} ${cle} ${jour}`).toBe(jourOuvert(accent, cle, jour));
          if (raison === null) continue;
          vues.add(raison);
          const ou = `${libelle(accent)} — ${cle} le ${nomDuJour(jour)}`;
          // Les cas du tableau, dans son ordre.
          const attendue =
            cle === accent
              ? RAISONS_JOUR_FERME.complete
              : cle === 'deuxieme'
                ? RAISONS_JOUR_FERME.deuxieme
                : jour === 0
                  ? RAISONS_JOUR_FERME.lundiPris
                  : (accent === 'epaules' && cle === 'pecs') ||
                      (accent === 'pecs' && cle === 'epaules')
                    ? RAISONS_JOUR_FERME.epaulesPecs
                    : (accent === 'epaules' && cle === 'jambes') ||
                        (accent === 'jambes' && cle === 'epaules')
                      ? RAISONS_JOUR_FERME.memeExercice
                      : RAISONS_JOUR_FERME.plusDePlace;
          expect(raison, ou).toBe(attendue);
          if (attendue === RAISONS_JOUR_FERME.epaulesPecs) expect([1, 3, 4, 6], ou).toContain(jour);
          if (attendue === RAISONS_JOUR_FERME.memeExercice) expect([1, 6], ou).toContain(jour);
          if (attendue === RAISONS_JOUR_FERME.plusDePlace) {
            expect([accent, cle], ou).toEqual(['pecs', 'jambes']);
            expect([3, 4], ou).toContain(jour);
          }
        }
      }
    }
    expect(vues.size).toBe(6);
  });

  it('« La Barre au front » : le seul exercice que deux séances complètes ont en commun', () => {
    const communs = new Set<string>();
    for (const a of ACCENTS_MASS4) {
      for (const b of ACCENTS_MASS4) {
        if (a.id >= b.id) continue;
        const ids = new Set(
          lignesDeLaCase({ seance: a.id, allegee: false }).map((l) => l.exerciceId),
        );
        for (const l of lignesDeLaCase({ seance: b.id, allegee: false })) {
          if (ids.has(l.exerciceId)) communs.add(`${a.id}+${b.id}:${l.exerciceId}`);
        }
      }
    }
    expect([...communs]).toEqual(['epaules+jambes:barre-au-front']);
  });
});

describe('§7.3 — un toucher', () => {
  it('la séance touchée va au jour touché, et la semaine respecte toujours les règles', () => {
    for (const accent of FORMULES) {
      const etat = depart(accent);
      for (const cle of clesDe(accent)) {
        for (const jour of JOURS) {
          const apres = placer(accent, etat, cle, jour);
          if (!jourOuvert(accent, cle, jour)) {
            expect(apres, `${accent} ${cle} ${jour}`).toBeNull();
            continue;
          }
          expect(apres!.places[cle]).toBe(jour);
          expect(respecte(accent, apres!.places)).toBe(true);
          expect(apres!.placees).toEqual([cle]);
        }
      }
    }
  });

  it('un toucher qui ne gêne personne ne déplace rien d’autre', () => {
    // Jambes : Dos du mardi au jeudi (libre).
    const apres = placer('jambes', depart('jambes'), 'dos', 3)!;
    expect(seancesDeplacees('jambes', placesProposees('jambes'), apres.places)).toEqual(['dos']);
    expect(annonceDuToucher('jambes', placesProposees('jambes'), apres.places, 'dos')).toBe(
      'Dos au jeudi.',
    );
  });

  it('l’exemple du .md : sous Jambes, Pecs au samedi → les Épaules passent au jeudi', () => {
    const avant = placesProposees('jambes');
    const apres = placer('jambes', depart('jambes'), 'pecs', 5)!;
    const annonce = annonceDuToucher('jambes', avant, apres.places, 'pecs');
    expect(annonce).toBe('Pecs au samedi. Les Épaules passent au jeudi.');
    expect(TEXTE_7).toContain(`« ${annonce} »`);
    // Jeudi plutôt que mercredi : le moins de jours de déplacement (règle 4).
    expect(apres.places.epaules).toBe(3);
  });

  it('plusieurs séances déplacées : la touchée d’abord, les autres dans l’ordre des lignes', () => {
    const avant = placesProposees(null);
    const apres = placer(null, depart(null), 'pecs', 1)!;
    const annonce = annonceDuToucher(null, avant, apres.places, 'pecs');
    expect(annonce).toBe('Pecs au mardi. Les Épaules passent au jeudi, le Dos au lundi.');
    expect(TEXTE_7).toContain('« Les Épaules passent au jeudi, le Dos au lundi. »');
    // La 2e séance a son nom à elle.
    const e = placer('epaules', depart('epaules'), 'dos', 2)!;
    expect(annonceDuToucher('epaules', placesProposees('epaules'), e.places, 'dos')).toBe(
      'Dos au mercredi. La 2e séance passe au jeudi, les Pecs au samedi, les Jambes au vendredi.',
    );
    expect(
      annonceDuToucher(
        'dos',
        placesProposees('dos'),
        placer('dos', depart('dos'), 'deuxieme', 3)!.places,
        'deuxieme',
      ),
    ).toBe('La 2e séance au jeudi.');
  });

  it('ce que la personne a placé reste à son jour tant qu’une semaine le permet', () => {
    // 4 séances : Jambes au mercredi (placée), puis Pecs au mardi.
    const un = placer(null, depart(null), 'jambes', 2)!;
    const deux = placer(null, un, 'pecs', 1)!;
    expect(deux.places.jambes).toBe(2);
    expect(deux.places.pecs).toBe(1);
    expect(deux.placees).toEqual(['jambes', 'pecs']);
    // Sans rien de placé, le même toucher aurait pu déplacer n'importe laquelle.
    for (const accent of FORMULES) {
      for (const w of semainesPossibles(accent).slice(0, 12)) {
        let etat = depart(accent);
        for (const cle of clesDe(accent)) {
          if (etat.places[cle] === w[cle]) continue;
          const avant = etat;
          etat = placer(accent, etat, cle, w[cle]!)!;
          // Toutes les séances déjà placées vers W y sont encore : W les garde.
          for (const p of avant.placees) expect(etat.places[p]).toBe(w[p]);
        }
      }
    }
  });

  it('mesuré : aucune impasse, 4 touchers au plus, 3 séances déplacées au plus', () => {
    expect(TEXTE_7).toContain(
      "aucune impasse ; toute semaine qui respecte les règles s'atteint en 4 touchers au plus ; depuis la semaine proposée, un toucher déplace au plus 3 autres séances sous Épaules et sous Pecs, 2 ailleurs",
    );
    const ordres = <T>(a: T[]): T[][] =>
      a.length <= 1
        ? [a]
        : a.flatMap((x, i) => ordres([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
    const maxDeplacees: number[] = [];
    let maxTouchers = 0;
    for (const accent of FORMULES) {
      const cles = clesDe(accent);
      let max = 0;
      for (const cle of cles) {
        for (const jour of JOURS) {
          const etat = depart(accent);
          if (etat.places[cle] === jour) continue;
          const apres = placer(accent, etat, cle, jour);
          if (apres === null) continue;
          max = Math.max(max, seancesDeplacees(accent, etat.places, apres.places).length - 1);
        }
      }
      maxDeplacees.push(max);
      for (const w of semainesPossibles(accent)) {
        for (const ordre of ordres(cles)) {
          let etat = depart(accent);
          let touchers = 0;
          // La personne touche, dans cet ordre, chaque séance qui n'est pas à sa place.
          for (let passe = 0; passe < 3; passe++) {
            for (const cle of ordre) {
              if (etat.places[cle] === w[cle]) continue;
              etat = placer(accent, etat, cle, w[cle]!)!;
              touchers++;
            }
          }
          expect(cles.every((k) => etat.places[k] === w[k])).toBe(true);
          maxTouchers = Math.max(maxTouchers, touchers);
        }
      }
    }
    expect(maxDeplacees).toEqual([2, 3, 2, 3, 2]);
    expect(maxTouchers).toBe(4);
  });
});

describe('§7.1 et §7.4 — ce que l’écran écrit', () => {
  it('les textes de l’écran sont ceux du .md', () => {
    for (const texte of Object.values(TEXTES_MA_SEMAINE)) {
      expect(TEXTE_7, texte).toContain(`« ${texte} »`);
    }
  });

  it('le résumé : le jour, la séance en abrégé, un repos sans séance', () => {
    expect(TEXTE_7).toContain('(ÉPA, DOS, PEC, JAM ; la 2e : « JAM 2e »)');
    expect(
      resumeDeLaSemaine('jambes', placesProposees('jambes')).map(
        (c) => `${c.jour} ${c.seance ?? '—'}`,
      ),
    ).toEqual(['LUN JAM', 'MAR DOS', 'MER PEC', 'JEU —', 'VEN JAM 2e', 'SAM ÉPA', 'DIM —']);
    expect(resumeDeLaSemaine(null, placesProposees(null)).map((c) => c.seance)).toEqual([
      'ÉPA',
      'DOS',
      null,
      'PEC',
      null,
      'JAM',
      null,
    ]);
  });

  it('les lignes de la grille : la complète, la 2e, puis les autres dans l’ordre du §4', () => {
    expect(clesDe(null)).toEqual(['epaules', 'dos', 'pecs', 'jambes']);
    expect(clesDe('jambes')).toEqual(['jambes', 'deuxieme', 'dos', 'pecs', 'epaules']);
    for (const { id } of ACCENTS_MASS4) {
      const autres = SEMAINES_5[id].flatMap((c) => (c && c.seance !== id ? [c.seance] : []));
      expect(clesDe(id)).toEqual([id, 'deuxieme', ...autres]);
    }
    expect(nomDeLaLigne('jambes', 'jambes')).toEqual({ nom: 'Jambes', precision: 'complète' });
    expect(nomDeLaLigne('jambes', 'deuxieme')).toEqual({ nom: 'Jambes', precision: '2e' });
    expect(nomDeLaLigne('jambes', 'dos')).toEqual({ nom: 'Dos', precision: null });
    expect(nomDeLaLigne(null, 'jambes')).toEqual({ nom: 'Jambes', precision: null });
  });

  it('« Les règles de ta semaine » : le texte du .md, mot pour mot', () => {
    expect(TEXTE_7).toContain(`« ${REGLES_MA_SEMAINE.titre} »`);
    REGLES_MA_SEMAINE.regles.forEach((r, i) => {
      expect(TEXTE_7, r.regle).toContain(
        `${i + 1}. ${r.regle}${r.pourquoi === null ? '' : ` ${r.pourquoi}`}`,
      );
    });
    expect(TEXTE_7).toContain(REGLES_MA_SEMAINE.deuxieme);
    expect(TEXTE_7).toContain(REGLES_MA_SEMAINE.fin.cinq);
    expect(TEXTE_7).toContain(REGLES_MA_SEMAINE.fin.quatre);
  });

  it('à 4 séances, seules les règles 3 et 4 ; à 5, les quatre', () => {
    expect(TEXTE_7).toContain("À 4 séances, seules les règles 3 et 4 s'affichent");
    expect(reglesAffichees(null).map((r) => r.id)).toEqual(['epaules-pecs', 'meme-exercice']);
    expect(reglesAffichees('dos').map((r) => r.id)).toEqual([
      'deux-jours-entre',
      'lundi-puis-jeudi-ou-vendredi',
      'epaules-pecs',
      'meme-exercice',
    ]);
  });
});

describe('§7.5 — ce qui est enregistré', () => {
  const PLACEE: PlacesMass4 = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 };

  it('la semaine proposée ne s’écrit pas ; une semaine fausse ou mal formée est ignorée', () => {
    for (const accent of FORMULES) {
      expect(placesRetenues(accent, placesProposees(accent))).toBeUndefined();
      expect(placesRetenues(accent, undefined)).toBeUndefined();
    }
    expect(placesRetenues('jambes', PLACEE)).toEqual(PLACEE);
    // Épaules le dimanche, Jambes complète le lundi : la Barre au front deux jours de suite.
    expect(placesRetenues('jambes', { ...PLACEE, epaules: 6 })).toBeUndefined();
    // Deux séances le même jour, une séance en moins, un jour qui n'existe pas, pas un objet.
    expect(placesRetenues('jambes', { ...PLACEE, epaules: 1 })).toBeUndefined();
    expect(
      placesRetenues('jambes', { jambes: 0, dos: 1, epaules: 3, deuxieme: 4 }),
    ).toBeUndefined();
    expect(placesRetenues('jambes', { ...PLACEE, pecs: 7 })).toBeUndefined();
    expect(placesRetenues('jambes', 'lundi')).toBeUndefined();
    // Les places d'une autre formule ne valent pas.
    expect(placesRetenues(null, PLACEE)).toBeUndefined();
    expect(placesRetenues('dos', PLACEE)).toBeUndefined();
  });

  it('une formule relue garde ses places si elles tiennent, les perd sinon — et reste', () => {
    expect(formulesValides([{ depuisSemaine: 1, accent: 'jambes', places: PLACEE }])).toEqual([
      { depuisSemaine: 1, accent: 'jambes', places: PLACEE },
    ]);
    expect(
      formulesValides([{ depuisSemaine: 1, accent: 'jambes', places: { ...PLACEE, epaules: 6 } }]),
    ).toEqual([{ depuisSemaine: 1, accent: 'jambes' }]);
    expect(semaineDeLaFormule({ accent: 'jambes', places: { ...PLACEE, epaules: 6 } })).toEqual(
      semaineDe('jambes'),
    );
  });

  it('poser une formule : les places comptent ; la même semaine ne réécrit rien', () => {
    const un = poserFormule([], 1, 'jambes', PLACEE);
    expect(un).toEqual([{ depuisSemaine: 1, accent: 'jambes', places: PLACEE }]);
    expect(poserFormule(un, 2, 'jambes', PLACEE)).toEqual(un);
    // Revenir à la semaine proposée à partir de la semaine 3.
    expect(poserFormule(un, 3, 'jambes')).toEqual([...un, { depuisSemaine: 3, accent: 'jambes' }]);
    // 4 séances placées à la main : une formule, alors que la semaine du document n'en écrit pas.
    expect(poserFormule([], 1, null)).toEqual([]);
    expect(poserFormule([], 1, null, { epaules: 0, dos: 2, pecs: 3, jambes: 5 })).toEqual([
      { depuisSemaine: 1, accent: null, places: { epaules: 0, dos: 2, pecs: 3, jambes: 5 } },
    ]);
    // Des places fausses : la formule est posée, sans elles.
    expect(poserFormule([], 1, 'jambes', { ...PLACEE, epaules: 6 })).toEqual([
      { depuisSemaine: 1, accent: 'jambes' },
    ]);
  });
});

describe('§7.6 — les séances d’une semaine placée', () => {
  const PLACEE: PlacesMass4 = { jambes: 0, dos: 1, epaules: 3, deuxieme: 4, pecs: 5 };
  const QUATRE: PlacesMass4 = { dos: 0, pecs: 1, epaules: 3, jambes: 5 };

  it('5 séances placées : chaque séance à SON jour, la 2e sans son 2e groupe', () => {
    const m = moduleMass4([{ depuisSemaine: 1, accent: 'jambes', places: PLACEE }]);
    expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 3, 4, 5]);
    const titres = JOURS.map(
      (j) => m.getSession(1, j as DayIndex, EMPTY_CONTEXT)?.title ?? 'repos',
    );
    expect(titres).toEqual([
      'Jambes, triceps',
      'Dos',
      'repos',
      'Épaules, triceps, biceps',
      'Jambes · 2e de la semaine',
      'Pecs, biceps',
      'repos',
    ]);
    const proposee = moduleMass4([{ depuisSemaine: 1, accent: 'jambes' }]);
    // Les Épaules du jeudi = celles que la semaine proposée joue le samedi, au jour près.
    const jeudi = m.getSession(1, 3, EMPTY_CONTEXT)!;
    const samedi = proposee.getSession(1, 5, EMPTY_CONTEXT)!;
    expect(jeudi.exercises.map((e) => [e.id, e.def.tempo, e.def.intent])).toEqual(
      samedi.exercises.map((e) => [e.id, e.def.tempo, e.def.intent]),
    );
    expect(jeudi.plannedMin).toBe(samedi.plannedMin);
    expect(jeudi.day).toBe(3);
  });

  it('4 séances placées : le contenu du document, la consigne nomme la séance et le tempo la suit', () => {
    const m = moduleMass4([{ depuisSemaine: 1, accent: null, places: QUATRE }]);
    expect(m).not.toBe(MASS4);
    expect(m.joursDeLaSemaine(1)).toEqual([0, 1, 3, 5]);
    expect(
      JOURS.map((j) => m.getSession(1, j as DayIndex, EMPTY_CONTEXT)?.title ?? 'repos'),
    ).toEqual([
      'Dos',
      'Pecs, biceps',
      'repos',
      'Épaules, triceps, biceps',
      'repos',
      'Jambes, triceps',
      'repos',
    ]);
    const epaules = m.getSession(1, 3, EMPTY_CONTEXT)!;
    const origine = MASS4.getSession(1, 0, EMPTY_CONTEXT)!;
    expect(epaules.exercises.map((e) => e.id)).toEqual(origine.exercises.map((e) => e.id));
    expect(epaules.plannedMin).toBe(origine.plannedMin);
    const barre = epaules.exercises.find((e) => e.id === 'barre-au-front')!;
    expect(barre.def.intent).toBe(
      'Descente 3 s en superset de la séance Épaules, 2 s en superset de la séance Jambes.',
    );
    expect(barre.def.tempo?.map((t) => t.texte).join(' ')).toMatch(/3 s/);
    for (const jour of m.joursDeLaSemaine(1)) {
      for (const ex of m.getSession(1, jour, EMPTY_CONTEXT)!.exercises) {
        expect([ex.def.intent ?? '', ...(ex.def.consignesEnAvant ?? [])].join(' ')).not.toMatch(
          /lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/,
        );
      }
    }
  });

  it('la semaine du document reste le module d’origine, à l’objet près ; un module par semaine placée', () => {
    expect(moduleMass4([{ depuisSemaine: 1, accent: null }])).toBe(MASS4);
    expect(
      moduleMass4([{ depuisSemaine: 1, accent: null, places: placesDeLaSemaine(semaineDe(null)) }]),
    ).toBe(MASS4);
    const a = moduleMass4([{ depuisSemaine: 1, accent: 'jambes', places: PLACEE }]);
    expect(moduleMass4([{ depuisSemaine: 1, accent: 'jambes', places: { ...PLACEE } }])).toBe(a);
    expect(moduleMass4([{ depuisSemaine: 1, accent: 'jambes' }])).not.toBe(a);
  });

  it('en cours de cycle : les semaines d’avant gardent leur forme', () => {
    const m = moduleMass4([
      { depuisSemaine: 1, accent: 'jambes' },
      { depuisSemaine: 3, accent: 'jambes', places: PLACEE },
    ]);
    expect(m.joursDeLaSemaine(2)).toEqual([0, 1, 2, 4, 5]);
    expect(m.joursDeLaSemaine(3)).toEqual([0, 1, 3, 4, 5]);
    expect(m.getSession(2, 2, EMPTY_CONTEXT)!.title).toBe('Pecs, biceps');
    expect(m.getSession(3, 2, EMPTY_CONTEXT)).toBeNull();
  });
});
