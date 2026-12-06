/**
 * Où vivent les mesures d'usage (`regles-mesures-usage.md` §5) et ce qui les
 * nourrit : la carte dans Réglages → Sauvegarde et dans le Profil LADIES,
 * les deux gestes notés aux bons endroits, et rien n'est envoyé.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TEXTES_MESURES } from './MesuresUsageCarte';

const lire = (p: string) => readFileSync(p, 'utf8');

describe('la carte', () => {
  const carte = lire('src/components/MesuresUsageCarte.tsx');

  it('dit que rien n’est envoyé, montre le texte EXACT avant de le copier', () => {
    expect(TEXTES_MESURES.intro).toContain('Rien n’est envoyé.');
    // Le texte affiché et le texte copié sont la même variable.
    expect(carte).toContain('const texte = texteMesures(mesures);');
    expect(carte).toMatch(/data-texte-copie[\s\S]*?\{texte\}/);
    expect(carte).toContain('void copier(texte)');
  });

  it('aucun envoi : ni réseau, ni compte en ligne, ni partage', () => {
    for (const f of [
      'src/components/MesuresUsageCarte.tsx',
      'src/engine/mesuresUsage.ts',
      'src/state/mesuresUsage.ts',
      'src/db/mesuresUsage.ts',
    ]) {
      expect(lire(f), f).not.toMatch(
        /fetch\(|XMLHttpRequest|sendBeacon|supabase|navigator\.share|from '\.\.\/cloud/,
      );
    }
  });

  it('Réglages → Sauvegarde, sous l’état du stockage', () => {
    const reglages = lire('src/screens/SettingsScreen.tsx');
    const sauvegarde = reglages.slice(
      reglages.indexOf('<h2 className={styles.cardTitle}>Sauvegarde</h2>'),
      reglages.indexOf('Sauvegarde des photos'),
    );
    expect(sauvegarde).toMatch(/<EtatDuStockage \/>\s*<MesuresUsageCarte \/>/);
  });

  it('LADIES : dans le Profil, section « Statistiques »', () => {
    expect(lire('src/screens/femmes/FemmesScreens.tsx')).toMatch(
      /Statistiques<\/h2>\s*<div className=\{s\.carte\}>\s*<MesuresUsageCarte \/>/,
    );
  });
});

describe('les deux gestes notés', () => {
  it('l’ouverture : au lancement et au retour au premier plan', () => {
    expect(lire('src/main.tsx')).toContain('suivreOuvertures();');
    expect(lire('src/state/mesuresUsage.ts')).toMatch(
      /visibilitychange[\s\S]*?visibilityState === 'visible'[\s\S]*?noterOuverture\(\)/,
    );
  });

  it('« Démarrer », ou la première série d’une séance pas encore démarrée', () => {
    const seance = lire('src/screens/SessionScreen.tsx');
    expect(seance).toMatch(
      /if \(row\?\.startedAt === undefined\) noterDemarrage\(\);\s*await startSession\(id\);/,
    );
    expect(seance).toMatch(
      /if \(row\?\.startedAt === undefined && row\?\.status !== 'done'\) noterDemarrage\(\);\s*await startSession\(id\);\s*await saveSet/,
    );
  });

  it('les écrans Progrès : toutes les vues « progress… », et celui de LADIES', () => {
    expect(lire('src/App.tsx')).toMatch(
      /vueOnglet\?\.startsWith\('progress'\) === true\) noterProgresOuvert\(\)/,
    );
    expect(lire('src/screens/femmes/EcransFemmes.tsx')).toContain(
      "if (vue === 'progres') noterProgresOuvert();",
    );
  });

  it('jamais en base : ni table, ni réglage, ni export', () => {
    expect(lire('src/db/db.ts')).not.toMatch(/mesuresUsage|delais|progresOuverts/);
    expect(lire('src/db/export.ts')).not.toMatch(/mesuresUsage/);
  });
});
