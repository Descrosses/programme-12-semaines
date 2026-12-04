/**
 * `regles-orientation-programmes.md` (validé par Guillaume le 23 novembre,
 * révisé le 4 décembre) = le code.
 *
 * Ce test relit chaque tableau de conditions du .md et le compare à la
 * transcription. Puis il rejoue les décisions de Guillaume (réponses B à H)
 * sur des réponses précises. La sécurité (réponse A) est jugée par le premier
 * lancement : `engine/premierLancement.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { programmeParId } from './catalogue';
import { MAX_SUGGESTIONS, NIVEAUX, REGLES_ORIENTATION } from './orientationProgrammes';
import { QUESTIONS } from './premierLancement';
import { raisonsDe, type Reponses } from '../engine/orientation';
import { versReponses } from '../engine/premierLancement';

const MD = readFileSync(new URL('../../regles-orientation-programmes.md', import.meta.url), 'utf8');
const aplat = (t: string) => t.replace(/\s+/g, ' ');

/** Les lignes « | Condition | Valeur | Source | » d'une section du .md. */
function tableau(titre: string): Record<string, string> {
  const debut = MD.indexOf(titre);
  expect(debut, titre).toBeGreaterThan(-1);
  const fin = MD.indexOf('\n### ', debut + 1);
  const lignes = MD.slice(debut, fin === -1 ? undefined : fin).split('\n');
  const t: Record<string, string> = {};
  for (const l of lignes) {
    const c = l.split('|').map((x) => x.trim());
    if (c.length >= 4 && c[1] && c[1] !== 'Condition' && !c[1].startsWith('---')) t[c[1]] = c[2]!;
  }
  return t;
}
const guillemets = (v: string) => [...v.matchAll(/« ([^»]+) »/g)].map((m) => m[1]!);
const niveauxDu = (v: string) =>
  Object.values(NIVEAUX).filter((o) => o !== 'Jamais pratiqué' && v.includes(o.split(' (')[0]!));

const SECTIONS_MD = {
  power12: '### POWER CYCLE 1',
  'mass-force': '### Conditions de la famille MASS',
  femmes8: '### LADIES CYCLE 1',
} as const;

describe('le .md, tableau par tableau', () => {
  for (const r of REGLES_ORIENTATION) {
    it(`${r.programme} : chaque condition écrite est celle du code`, () => {
      const t = tableau(SECTIONS_MD[r.programme as keyof typeof SECTIONS_MD]);
      expect(guillemets(t.Objectif!)).toEqual(r.objectifs);
      expect(t['Séances par semaine']).toMatch(new RegExp(`^${r.seancesMin} ou plus`));
      expect(t.Disponibilités).toContain(`au moins ${r.jours} jours à ${r.minutes} min ou plus`);
      if (r.niveaux === null) expect(t.Niveau).toBe("n'importe lequel");
      else expect(niveauxDu(t.Niveau!)).toEqual(r.niveaux);
      if (r.lieux === null) expect(t.Lieu).toBe("n'importe lequel");
      else expect(t.Lieu).toBe(r.lieux.join(' ou '));
      expect(t['Exercices maîtrisés']?.split(' **et** ') ?? []).toEqual(r.exercices);
      expect(t.Sexe ?? null).toBe(r.sexe);
    });
  }

  it('chaque règle reste atteignable par les sept questions du premier lancement', () => {
    // Le bilan long est retiré : une règle que les réponses courtes ne
    // pourraient plus satisfaire serait un programme jamais recommandé.
    const n = (id: string) => QUESTIONS.find((x) => x.id === id)!.reponses.length;
    for (const r of REGLES_ORIENTATION) {
      let atteinte = false;
      for (let objectif = 0; objectif < n('objectif') && !atteinte; objectif++)
        for (let sexe = 0; sexe < n('sexe') && !atteinte; sexe++)
          for (let niveau = 0; niveau < n('niveau') && !atteinte; niveau++)
            for (let seances = 0; seances < n('seances') && !atteinte; seances++)
              for (let duree = 0; duree < n('duree') && !atteinte; duree++)
                for (let lieu = 0; lieu < n('lieu') && !atteinte; lieu++)
                  atteinte =
                    raisonsDe(
                      r,
                      versReponses({
                        objectif,
                        sexe,
                        niveau,
                        seances,
                        duree,
                        lieu,
                        barres: true,
                        securite: [],
                      }),
                    ) !== null;
      expect(atteinte, r.programme).toBe(true);
    }
  });

  it('au plus deux programmes, écrit au .md', () => {
    expect(aplat(MD)).toContain('au plus deux');
    expect(MAX_SUGGESTIONS).toBe(2);
  });

  it('plus de coach dans les règles : ni « Guillaume confirme », ni résumé envoyé', () => {
    expect(MD).not.toMatch(/Guillaume confirme|Guillaume te proposera|l'avis de Guillaume/);
    expect(MD).not.toMatch(/résumé envoyé au coach/);
  });
});

// ------------------------------------------------- les décisions rejouées --

const semaine = (jours: number, minutes: number) =>
  Object.fromEntries(Array.from({ length: jours }, (_, i) => [`jour${i}`, String(minutes)]));
const POWER: Reponses = {
  q2: { sexe: 'Homme' },
  q3: 'Devenir plus fort',
  q9: 'Intermédiaire (1 à 3 ans)',
  q11: ['Squat avec barre', 'Développé couché', 'Soulevé de terre'],
  q12: '5',
  q13: semaine(5, 70),
  q14: 'Salle',
};
/** Les programmes DISPONIBLES dont toutes les conditions passent, dans l'ordre. */
const ids = (A: Reponses) =>
  REGLES_ORIENTATION.filter(
    (r) => raisonsDe(r, A) !== null && programmeParId(r.programme)?.statut === 'disponible',
  ).map((r) => r.programme);

describe('les réponses de Guillaume, rejouées', () => {
  it('B — POWER : 5 séances et 5 jours à 60 min ; 4 jours ne suffisent pas', () => {
    expect(ids(POWER)).toEqual(['power12']);
    expect(ids({ ...POWER, q13: semaine(4, 90) })).toEqual([]);
    expect(ids({ ...POWER, q12: '4' })).toEqual([]);
    expect(ids({ ...POWER, q11: ['Squat avec barre', 'Développé couché'] })).toEqual([]);
    expect(ids({ ...POWER, q9: "Débutant (moins d'1 an)" })).toEqual([]);
  });

  it('C, D — prendre du muscle : MASS FORCE, débutant compris ; jamais pratiqué écarté', () => {
    const muscle = { ...POWER, q3: 'Prendre du muscle', q12: '4', q13: semaine(4, 60) };
    expect(ids({ ...muscle, q9: "Débutant (moins d'1 an)" })).toEqual(['mass-force']);
    expect(ids({ ...muscle, q9: 'Jamais pratiqué' })).toEqual([]);
    expect(ids({ ...muscle, q14: 'Domicile' })).toEqual([]);
  });

  it('E, F — LADIES CYCLE 1 : une femme seulement ; prise de muscle comprise', () => {
    const reprise: Reponses = {
      q3: 'Reprendre le sport',
      q12: '3',
      q13: semaine(3, 30),
      q14: 'Domicile',
    };
    expect(ids({ ...reprise, q2: { sexe: 'Femme' } })).toEqual(['femmes8']);
    expect(ids({ ...reprise, q2: { sexe: 'Homme' } })).toEqual([]);
    expect(ids({ ...reprise, q2: { sexe: '' } })).toEqual([]);
    expect(
      ids({
        ...POWER,
        q2: { sexe: 'Femme' },
        q3: 'Prendre du muscle',
        q12: '4',
        q13: semaine(4, 60),
      }),
    ).toEqual(['mass-force', 'femmes8']);
  });

  it('G — plus de règles que de programmes montrés', () => {
    expect(REGLES_ORIENTATION.length).toBeGreaterThan(MAX_SUGGESTIONS);
  });

  it('perdre du poids : aucun programme (aucun n’existe encore dans l’appli)', () => {
    expect(ids({ ...POWER, q3: 'Perdre du poids / de la masse grasse' })).toEqual([]);
  });

  it('chaque programme retenu dit ses raisons', () => {
    expect(raisonsDe(REGLES_ORIENTATION[0]!, POWER)).toEqual([
      'objectif : devenir plus fort',
      'niveau : intermédiaire (1 à 3 ans)',
      'squat, développé couché et soulevé de terre maîtrisés',
      '5 séances par semaine',
      '5 jours à 60 min ou plus',
      'lieu : salle',
    ]);
  });
});
