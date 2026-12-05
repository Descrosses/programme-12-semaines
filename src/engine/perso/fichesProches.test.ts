/**
 * Le choix de la fiche d'un mouvement à l'import
 * (`regles-gabarit-programme.md` §7, Guillaume, 5 décembre).
 *
 * Ce que ces tests figent, sur les VRAIES fiches de MAJK :
 * - « Squat » : plusieurs squats sont proposés (dont le back squat), et
 *   aucune fiche proche n'est retenue d'office ;
 * - « Barre au front » trouve « Barre au front EZ » ;
 * - deux noms qui ne partagent que du matériel ne sont pas proches ;
 * - la fiche au même nom reste retenue d'office (règle du 25 novembre) ;
 * - deux planches au même nom : aucune retenue, les deux proposées ;
 * - huit au plus, une planche une seule fois, les plus proches d'abord ;
 * - un exercice que le fichier de liens mentionne n'est jamais proposé.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { candidatesNatives } from '../../programmes/perso/fichesNatives';
import { validerProgramme } from './valider';
import {
  FICHES_PROCHES_MAX,
  choixDeFiches,
  fichesProches,
  motsDuNom,
  proposerFiches,
  type FicheCandidate,
} from './illustrations';

const NATIVES = candidatesNatives();
const noms = (l: readonly FicheCandidate[]) => l.map((c) => c.nom);
const fiche = (image: string, nom: string, origine = 'TEST'): FicheCandidate => ({
  image,
  nom,
  origine,
  lien: { majk: `test:${image}` },
});

describe('les mots d’un nom', () => {
  it('sans accents ni petits mots, ramenés à leur racine (pluriel et accord simples)', () => {
    expect(motsDuNom('Relevé de jambes au sol')).toEqual(['relev', 'jamb', 'sol']);
    // « verticale » et « vertical », « haltères » et « haltère » : le même mot.
    expect(motsDuNom('Tirage verticale')).toEqual(motsDuNom('tirages vertical'));
    expect(motsDuNom('Haltères')).toEqual(motsDuNom('haltère'));
    expect(motsDuNom('Twist medcines ball ( ou haltère ou autre objet )')).toEqual([
      'twist',
      'medcin',
      'ball',
      'halter',
      'autr',
      'objet',
    ]);
    expect(motsDuNom('  ')).toEqual([]);
  });
});

describe('les fiches proches, sur la bibliothèque de MAJK', () => {
  it('la bibliothèque est bien là', () => {
    expect(NATIVES.length).toBeGreaterThan(100);
  });

  it('« Squat » : plusieurs squats, dont le back squat ; jamais un mouvement sans « squat »', () => {
    const proches = fichesProches('Squat', NATIVES);
    expect(proches.length).toBeGreaterThanOrEqual(3);
    expect(proches.length).toBeLessThanOrEqual(FICHES_PROCHES_MAX);
    expect(noms(proches).some((n) => /back squat/i.test(n))).toBe(true);
    for (const n of noms(proches)) expect(n.toLowerCase()).toContain('squat');
    // Une planche une seule fois, même sous plusieurs noms (alias).
    expect(new Set(proches.map((c) => c.image)).size).toBe(proches.length);
  });

  it('« Barre au front » trouve « Barre au front EZ », en tête', () => {
    const proches = fichesProches('Barre au front', NATIVES);
    expect(proches.length).toBeGreaterThan(0);
    expect(noms(proches)[0]!.toLowerCase()).toContain('barre au front');
  });

  it('la position ou la prise seules ne rapprochent pas deux mouvements', () => {
    const lot = [
      fiche('a', 'Développé couché haltères'),
      fiche('b', 'Écarté poulie basse'),
      fiche('c', 'Leg curl allongé'),
      fiche('d', 'Curl haltères'),
      fiche('e', 'Leg extension'),
      fiche('f', 'Tirage vertical prise supination'),
    ];
    expect(noms(fichesProches('Ecarté couché', lot))).toEqual(['Écarté poulie basse']);
    // « Leg curl » : il faut « leg » ET « curl ».
    expect(noms(fichesProches('Leg curl', lot))).toEqual(['Leg curl allongé']);
    expect(noms(fichesProches('Leg extension', lot))).toEqual(['Leg extension']);
    // L'accord ne sépare pas « verticale » de « vertical ».
    expect(noms(fichesProches('Tirage verticale prise serré supination', lot))).toEqual([
      'Tirage vertical prise supination',
    ]);
  });

  it('le Training 1 réel : 24 mouvements sur 30 ont au moins une fiche à choisir', () => {
    const v = validerProgramme(
      readFileSync(new URL('./__fixtures__/training1.json', import.meta.url), 'utf8'),
    );
    if (!v.ok) throw new Error('fixture');
    const choix = choixDeFiches(v.programme.exercices, new Set(), NATIVES);
    expect(v.programme.exercices).toHaveLength(30);
    expect(choix.length).toBeGreaterThanOrEqual(20);
    const de = (nom: string) => choix.find((c) => c.nom === nom)!;
    expect(noms(de('Squat').proches)[0]).toBe('Back Squat');
    expect(de('Squat').exacte).toBeNull();
    expect(noms(de('Barre au front').proches).slice(0, 2)).toEqual([
      'Barre au front',
      'Barre au front',
    ]);
    expect(noms(de('Elévation latérale').proches)).toEqual(['Élévations latérales']);
    expect(de('Leg extension').exacte?.nom).toBe('Leg extension');
    expect(de('Leg extension').proches).toEqual([]);
  });

  it('ne partager que du matériel ne suffit pas', () => {
    const lot = [
      fiche('a', 'Curl barre'),
      fiche('b', 'Barre au front EZ'),
      fiche('c', 'Rowing barre'),
    ];
    expect(noms(fichesProches('Barre au front', lot))).toEqual(['Barre au front EZ']);
    expect(noms(fichesProches('Développé haltères', lot))).toEqual([]);
    // « Curl barre EZ » : « Curl barre » partage le mouvement, pas « Rowing barre ».
    expect(noms(fichesProches('Curl barre Ez', lot))).toEqual(['Curl barre']);
  });

  it('deux mots du mouvement en commun, dès que le nom en a deux', () => {
    const lot = [
      fiche('a', 'Relevé de jambes suspendu'),
      fiche('b', 'Relevé de buste'),
      fiche('c', 'Leg curl'),
    ];
    expect(noms(fichesProches('Relevé de jambes au sol', lot))).toEqual([
      'Relevé de jambes suspendu',
    ]);
  });

  it('les plus proches d’abord, puis le nom le plus court ; huit au plus', () => {
    const lot = [
      fiche('1', 'Squat bulgare haltères'),
      fiche('2', 'Back squat'),
      fiche('3', 'Squat'),
      ...Array.from({ length: 12 }, (_, i) =>
        fiche(`x${String(i)}`, `Squat variante ${String(i)}`),
      ),
    ];
    const proches = fichesProches('Squat', lot);
    expect(proches).toHaveLength(FICHES_PROCHES_MAX);
    expect(noms(proches).slice(0, 2)).toEqual(['Squat', 'Back squat']);
  });
});

describe('le choix offert à chaque mouvement', () => {
  const exercices = [
    { id: 'squat', nom: 'Squat' },
    { id: 'squat-2', nom: 'squat' },
    { id: 'front', nom: 'Barre au front' },
    { id: 'curl', nom: 'Curl barre Ez' },
    { id: 'inconnu', nom: 'Mouvement que personne ne connaît' },
  ];
  const lot = [
    fiche('squat-tbc', 'Squat', 'Autre programme'),
    fiche('back', 'Back Squat', 'POWER'),
    fiche('front-ez', 'Barre au front EZ', 'MASS'),
    fiche('curl-ez', 'Curl barre EZ', 'MASS'),
    fiche('curl', 'Curl barre', 'MASS FORCE'),
  ];

  it('la fiche au même nom est l’exacte ; les autres squats sont proposés à côté', () => {
    const choix = choixDeFiches(exercices, new Set(), lot);
    const squat = choix.find((c) => c.nom === 'Squat')!;
    expect(squat.exercices).toEqual(['squat', 'squat-2']);
    expect(squat.exacte?.image).toBe('squat-tbc');
    expect(noms(squat.proches)).toEqual(['Back Squat']);
    // L'exacte est la même que celle de la règle du 25 novembre.
    expect(proposerFiches(exercices, new Set(), lot).map((p) => p.candidate.image)).toEqual([
      'squat-tbc',
      'curl-ez',
    ]);
  });

  it('sans fiche au même nom : rien d’exact, la proche est offerte', () => {
    const front = choixDeFiches(exercices, new Set(), lot).find((c) => c.nom === 'Barre au front')!;
    expect(front.exacte).toBeNull();
    expect(noms(front.proches)).toEqual(['Barre au front EZ']);
  });

  it('un mouvement sans aucune fiche n’est pas listé ; un exercice déjà lié non plus', () => {
    const tous = choixDeFiches(exercices, new Set(), lot);
    expect(tous.map((c) => c.nom)).toEqual(['Squat', 'Barre au front', 'Curl barre Ez']);
    const lies = choixDeFiches(exercices, new Set(['squat', 'squat-2', 'front']), lot);
    expect(lies.map((c) => c.nom)).toEqual(['Curl barre Ez']);
  });

  it('deux planches au même nom : aucune d’office, les deux proposées', () => {
    const deux = [fiche('p', 'Leg curl allongé', 'POWER'), fiche('m', 'Leg curl allongé', 'MASS')];
    const [c] = choixDeFiches([{ id: 'lc', nom: 'Leg curl allongé' }], new Set(), deux);
    expect(c!.exacte).toBeNull();
    expect(c!.proches.map((x) => x.image).sort()).toEqual(['m', 'p']);
  });

  it('le .md dit la règle : deux mots du mouvement, ni matériel ni position, huit au plus', () => {
    const md = readFileSync(
      new URL('../../../regles-gabarit-programme.md', import.meta.url),
      'utf8',
    ).replace(/\s+/g, ' ');
    expect(md).toContain('**au moins deux mots du mouvement**');
    expect(md).toContain("**un seul** quand le nom de l'exercice n'en a qu'un");
    expect(md).toContain('**le matériel**');
    expect(md).toContain('**la position ou la prise**');
    expect(md).toContain('**huit au plus**');
    expect(md).toContain("PROPOSÉES, jamais retenues d'office");
    expect(FICHES_PROCHES_MAX).toBe(8);
  });
});
