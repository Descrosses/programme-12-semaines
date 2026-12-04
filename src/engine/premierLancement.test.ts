/**
 * Premier lancement — les textes relus dans `regles-premier-lancement.md`
 * (VALIDÉ le 4 décembre) et la recommandation rejouée profil par profil.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BIENVENUE,
  NOMBRE_DE_QUESTIONS,
  QUESTIONS,
  QUESTION_BARRES,
  RESULTAT,
  SECURITE,
} from '../data/premierLancement';
import {
  OBJECTIF,
  demandeLesBarres,
  prochainLundi,
  recommander,
  seancesParSemaine,
  type ReponsesCourtes,
} from './premierLancement';

const MD = readFileSync(join(__dirname, '..', '..', 'regles-premier-lancement.md'), 'utf8');
/** Le .md sur une ligne, sans gras ni retours : pour y retrouver un texte coupé. */
const PLAT = MD.replace(/\*\*/g, '').replace(/\n\s*/g, ' ').replace(/\s+/g, ' ');
const dansLeMd = (t: string) => expect(PLAT, t).toContain(t.replace(/’/g, "'"));
const PLAT_DROIT = PLAT.replace(/’/g, "'");
const present = (t: string) => expect(PLAT_DROIT, t).toContain(t.replace(/’/g, "'"));

const profil = (p: Partial<ReponsesCourtes>): ReponsesCourtes => ({
  objectif: OBJECTIF.force,
  sexe: 1,
  niveau: 2,
  seances: 3,
  duree: 2,
  lieu: 0,
  securite: [],
  ...p,
});

describe('les séances par semaine viennent du programme', () => {
  it('POWER 5, MASS FORCE 4, LADIES 3 à 4 ; un programme inconnu ne dit rien', () => {
    expect(seancesParSemaine('power12')).toBe('5 séances par semaine');
    expect(seancesParSemaine('mass-force')).toBe('4 séances par semaine');
    expect(seancesParSemaine('femmes8')).toBe('3 à 4 séances par semaine');
    expect(seancesParSemaine('inconnu')).toBeNull();
  });
});

describe('les textes, mot pour mot dans le .md', () => {
  it('le .md est validé', () => {
    expect(MD).toContain('VALIDÉ par Guillaume le 4 décembre');
    void dansLeMd;
  });

  it('§2 : bienvenue', () => {
    for (const p of BIENVENUE.promesses) {
      present(p.titre);
      present(p.texte);
    }
    present(`${BIENVENUE.bouton} · ${BIENVENUE.duree}`);
    present(BIENVENUE.lien);
  });

  it('§3 : les six questions et leurs réponses, dans l’ordre du tableau', () => {
    const lignes = MD.split('\n').filter((l) => /^\| [1-6] /.test(l));
    expect(lignes).toHaveLength(6);
    lignes.forEach((l, i) => {
      const c = l.split('|').map((x) => x.trim());
      expect(c[2]).toBe(QUESTIONS[i]!.titre);
      expect(c[3]!.split(' · ')).toEqual([...QUESTIONS[i]!.reponses]);
    });
    expect(NOMBRE_DE_QUESTIONS).toBe(7);
    present(QUESTION_BARRES.texte);
  });

  it('§4 : la question de sécurité et son message', () => {
    present(SECURITE.phrase);
    for (const s of SECURITE.situations) present(s);
    present(SECURITE.aucune);
    present(SECURITE.titreArret);
    present(SECURITE.texteArret);
  });

  it('§5 : les messages du résultat', () => {
    for (const t of [
      RESULTAT.commencer,
      RESULTAT.autres,
      RESULTAT.autrePossibilite,
      RESULTAT.massBientot,
      RESULTAT.aucunTitre,
      RESULTAT.aucunTexte,
      RESULTAT.poidsTitre,
      RESULTAT.poidsTexte,
    ])
      present(t);
  });

  it('perte de poids : AUCUNE promesse par la nutrition (Guillaume)', () => {
    expect(`${RESULTAT.poidsTitre} ${RESULTAT.poidsTexte}`).not.toMatch(/nutrition|cible|calcul/i);
  });
});

describe('la recommandation (règles d’orientation inchangées)', () => {
  it('POWER : force, intermédiaire, 5 séances de 60 min, salle, trois barres', () => {
    const r = recommander(profil({ barres: true }));
    expect(r).toMatchObject({ type: 'recommande', principal: { programme: 'power12' } });
    if (r.type !== 'recommande') throw new Error();
    expect(r.principal.nom).toBe('POWER CYCLE 1');
    expect(r.principal.faits).toEqual(['12 semaines', '5 séances par semaine', 'En salle']);
    expect(r.principal.raisons).toContain('Tu as 5 jours d’au moins 60 minutes');
  });

  it('POWER : une seule condition manque → pas POWER', () => {
    expect(recommander(profil({ barres: false })).type).toBe('aucun');
    expect(recommander(profil({ barres: true, seances: 2 })).type).toBe('aucun'); // 4 séances
    expect(recommander(profil({ barres: true, duree: 1 })).type).toBe('aucun'); // 45-60 min
    expect(recommander(profil({ barres: true, lieu: 1 })).type).toBe('aucun'); // maison
    expect(recommander(profil({ barres: true, niveau: 1 })).type).toBe('aucun'); // débutant
  });

  it('la question des trois barres n’est posée que si POWER peut correspondre', () => {
    expect(demandeLesBarres(profil({}))).toBe(true);
    expect(demandeLesBarres(profil({ objectif: OBJECTIF.muscle }))).toBe(false);
    expect(demandeLesBarres(profil({ seances: 1 }))).toBe(false);
  });

  it('MASS : MASS FORCE en attendant HYPERTROPHIE, avec la mention', () => {
    const r = recommander(profil({ objectif: OBJECTIF.muscle, niveau: 1, seances: 2 }));
    expect(r).toMatchObject({
      type: 'recommande',
      principal: { programme: 'mass-force' },
      massBientot: true,
      autre: null,
    });
    // « Jamais pratiqué » est écarté de MASS.
    expect(recommander(profil({ objectif: OBJECTIF.muscle, niveau: 0, seances: 2 })).type).toBe(
      'aucun',
    );
  });

  it('LADIES : seulement « Une femme » ; 3 séances courtes à la maison suffisent', () => {
    const femme = profil({
      objectif: OBJECTIF.renfort,
      sexe: 0,
      niveau: 0,
      seances: 1,
      duree: 0,
      lieu: 1,
    });
    const r = recommander(femme);
    expect(r).toMatchObject({ type: 'recommande', principal: { programme: 'femmes8' } });
    if (r.type !== 'recommande') throw new Error();
    // 3 séances en phase 1, 4 ensuite : le programme, pas le minimum de la règle.
    expect(r.principal.faits).toEqual([
      '8 semaines',
      '3 à 4 séances par semaine',
      'Maison ou salle',
    ]);
    expect(recommander({ ...femme, sexe: 1 }).type).toBe('aucun');
    expect(recommander({ ...femme, sexe: 2 }).type).toBe('aucun');
  });

  it('deux programmes correspondent : MASS d’abord, LADIES en « autre possibilité »', () => {
    const r = recommander(profil({ objectif: OBJECTIF.muscle, sexe: 0, seances: 2 }));
    expect(r).toMatchObject({
      type: 'recommande',
      principal: { programme: 'mass-force' },
      autre: { programme: 'femmes8' },
    });
  });

  it('sécurité : une situation cochée bloque TOUTE recommandation', () => {
    for (const i of [0, 1, 2, 3]) {
      expect(recommander(profil({ barres: true, securite: [i] })).type).toBe('securite');
    }
    expect(recommander(profil({ objectif: OBJECTIF.programme, securite: [0] })).type).toBe(
      'securite',
    );
  });

  it('« J’ai déjà mon programme » et « Perdre du poids »', () => {
    expect(recommander(profil({ objectif: OBJECTIF.programme })).type).toBe('programme');
    expect(recommander(profil({ objectif: OBJECTIF.poids })).type).toBe('poids');
  });
});

describe('§6 — la date pré-remplie', () => {
  it('le prochain lundi, ou aujourd’hui si on est lundi', () => {
    expect(prochainLundi('2026-12-04')).toBe('2026-12-07'); // vendredi
    expect(prochainLundi('2026-12-07')).toBe('2026-12-07'); // lundi
    expect(prochainLundi('2026-12-06')).toBe('2026-12-07'); // dimanche
    expect(prochainLundi('2026-12-08')).toBe('2026-12-14'); // mardi
    expect(prochainLundi('2026-12-29')).toBe('2027-01-04'); // passage d'année
  });
});
