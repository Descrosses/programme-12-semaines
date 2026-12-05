/**
 * La page d'import d'un programme illustré (ME, MYSELF & I).
 *
 * - le sélecteur accepte un .json ET un .zip ;
 * - l'aperçu compte les illustrations et nomme les exercices sans image ;
 * - les fiches retrouvées sont des cases COCHÉES, chacune nommant d'où vient
 *   la fiche : rien n'est rattaché sans être passé sous les yeux.
 */
import { readFileSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Candidate } from '../../db/fichesRetrouvees';
import { pngFactice } from '../../media/imagesFactices';
import { analyserArchive } from '../../programmes/perso/archiveIllustree';
import { ApercuIllustrations, ChoixDesFiches, cleChoix, selectionDeDepart } from './Illustrations';
import { ImportProgramme } from './ImportProgramme';

const T1 = readFileSync(
  new URL('../../engine/perso/__fixtures__/training1.json', import.meta.url),
  'utf8',
);

describe('le sélecteur de fichier', () => {
  it('accepte un programme .json et une archive .zip', () => {
    const html = renderToStaticMarkup(<ImportProgramme onImporte={() => {}} />);
    expect(html).toContain('accept="application/json,.json,application/zip,.zip"');
    expect(html).toContain('une archive .zip');
  });
});

describe('l’aperçu des illustrations', () => {
  it('compte les images et les exercices, et nomme ceux qui resteront sans image', async () => {
    const manifeste = {
      format: 'majk-illustrations',
      schemaVersion: 1,
      programmeUid: 'training1guillaume201005',
      illustrations: [
        { id: 'squat', fichier: 'images/squat.png', nom: 'Squat' },
        { id: 'fentes', fichier: 'images/fentes.png', nom: 'Fentes' },
      ],
      liens: { squat: 'squat', fentes: 'fentes', arnold: 'squat' },
    };
    const r = await analyserArchive(
      zipSync({
        'programme.json': strToU8(T1),
        'majk-illustrations.json': strToU8(JSON.stringify(manifeste)),
        'images/squat.png': pngFactice(300, 200, 1),
        'images/fentes.png': pngFactice(300, 200, 2),
      }),
      () => null,
    );
    if (!r.ok) throw new Error('archive');
    const html = renderToStaticMarkup(<ApercuIllustrations analyse={r.analyse} />);
    expect(html).toContain('2 illustrations pour 3 exercices · sans illustration : ');
    expect(html).toContain('Arrière épaule oiseau à la poulie haute');
    expect(html).not.toMatch(/sans illustration : [^<]*Fentes/);
    expect(html.match(/<li>/g)).toHaveLength(2);
  });
});

describe('les fiches retrouvées', () => {
  const exacte: Candidate = {
    image: 'fiches/curl-barre-ez.webp',
    nom: 'Curl barre EZ',
    origine: 'MASS CONGESTION',
    lien: { majk: 'mass4:curl-barre-ez' },
  };
  const proche: Candidate = {
    image: 'fiches/curl-barre.webp',
    nom: 'Curl barre',
    origine: 'MASS FORCE',
    lien: { majk: 'mass-force:curl-barre' },
  };
  const choix = {
    nom: 'Curl barre Ez',
    exercices: ['curl-ez', 'curl-ez-2'],
    exacte,
    proches: [proche],
  };

  it('une ligne par mouvement : la fiche au même nom est retenue, et dit d’où elle vient', () => {
    const html = renderToStaticMarkup(
      <ChoixDesFiches choix={[choix]} selection={selectionDeDepart([choix])} onChoix={() => {}} />,
    );
    expect(html).toContain('change-la ou retire-la si elle ne montre pas le même mouvement');
    expect(html).toContain('<b>Curl barre Ez</b> (2 exercices)');
    expect(html).toContain('fiche de MASS CONGESTION « Curl barre EZ »');
    expect(html).toMatch(/src="[^"]*\/fiches\/curl-barre-ez\.webp"/);
    // « Changer de fiche » : l'exacte (cochée), la proche, puis « Aucune fiche ».
    expect(html).toContain('Changer de fiche (2 fiches)');
    expect(html.match(/type="radio"/g)).toHaveLength(3);
    expect(html.match(/type="radio"[^>]*checked=""/g)).toHaveLength(1);
    expect(html.indexOf('MASS CONGESTION · même nom')).toBeLessThan(
      html.indexOf('<b>Curl barre</b>'),
    );
    expect(html.indexOf('<b>Curl barre</b>')).toBeLessThan(html.indexOf('<b>Aucune fiche</b>'));
  });

  it('une fiche PROCHE n’est jamais retenue d’office ; « Aucune fiche » se choisit', () => {
    const sansExacte = { ...choix, exacte: null };
    const depart = selectionDeDepart([sansExacte]);
    expect(depart.get(cleChoix(sansExacte))).toBeNull();
    const html = renderToStaticMarkup(
      <ChoixDesFiches choix={[sansExacte]} selection={depart} onChoix={() => {}} />,
    );
    expect(html).toContain('data-fiche="aucune"');
    expect(html).toContain('Aucune fiche retenue');
    expect(html).toContain('Choisir une fiche (1 fiche)');
    // Seule la case « Aucune fiche » est cochée.
    expect(html.match(/type="radio"[^>]*checked=""/g)).toHaveLength(1);
    expect(html.lastIndexOf('checked=""')).toBeGreaterThan(html.indexOf('<b>Curl barre</b>'));
    // La proche choisie : c'est elle qui est retenue.
    const choisie = renderToStaticMarkup(
      <ChoixDesFiches
        choix={[sansExacte]}
        selection={new Map([[cleChoix(sansExacte), proche.image]])}
        onChoix={() => {}}
      />,
    );
    expect(choisie).toContain('fiche de MASS FORCE « Curl barre »');
    expect(choisie).toContain('data-fiche="retenue"');
    expect(
      renderToStaticMarkup(<ChoixDesFiches choix={[]} selection={new Map()} onChoix={() => {}} />),
    ).toBe('');
  });

  it('l’import enregistre la fiche RETENUE, pas la première venue', () => {
    const page = readFileSync(new URL('./ImportProgramme.tsx', import.meta.url), 'utf8');
    expect(page).toContain(
      'choixDeFiches(exercicesDe(lecture.programme), lecture.lies, candidates)',
    );
    expect(page).toContain('setSelection(selectionDeDepart(c));');
    expect(page).toMatch(
      /const image = selection\.get\(cleChoix\(c\)\) \?\? null;\s*const retenue = candidatesDe\(c\)\.find\(\(x\) => x\.image === image\);\s*if \(retenue === undefined\) continue;/,
    );
  });
});

describe('l’aperçu reste court (Guillaume, 25 novembre : « un utilisateur n’en a que faire »)', () => {
  it('le détail de l’import et la galerie sont REPLIÉS, une consigne répétée s’écrit une fois', async () => {
    const { ApercuImport } = await import('./ImportProgramme');
    const { validerProgramme } = await import('../../engine/perso/valider');
    const o = JSON.parse(T1);
    // Deux lignes hors groupe (une ligne de groupe doit garder son repos).
    const libres = o.semaines[0].seances
      .flatMap((s: { lignes: Record<string, unknown>[] }) => s.lignes)
      .filter((l: Record<string, unknown>) => l.groupe === undefined)
      .slice(0, 2);
    for (const l of libres) {
      delete l.prescription;
      l.texteOriginal = '20 lentes + 20 rapides';
    }
    const v = validerProgramme(JSON.stringify(o));
    if (!v.ok) throw new Error('fichier');
    const html = renderToStaticMarkup(
      <ApercuImport
        validation={v}
        duree={8}
        onDuree={() => {}}
        resultat={null}
        onImporter={() => {}}
        onAnnuler={() => {}}
      />,
    );
    expect(html).toMatch(/<details[^>]*><summary>Voir le détail de l’import<\/summary>/);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html.match(/20 lentes \+ 20 rapides/g)).toHaveLength(1);
    expect(html).toContain('20 lentes + 20 rapides (× 2)');
    // Ni le nom du PDF ni le nombre de lignes : ils n'aident pas à décider.
    expect(html).not.toMatch(/exercices<\/p>/);
  });
});
