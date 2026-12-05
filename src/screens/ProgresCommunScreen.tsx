/**
 * L'onglet Progrès d'un programme qui n'a pas d'écran à lui : les programmes
 * importés (ME, MYSELF & I), dont l'onglet disait « À venir »
 * (`regles-progres.md` §4).
 */
import { ProgresCommun } from '../components/ProgresCommun';
import { ScreenHeader } from '../components/ScreenHeader';
import { enteteDe, titresBandeauDe } from '../data/famillesVisuel';
import type { ModuleProgramme } from '../programmes/types';
import styles from './Screens.module.css';

export function ProgresCommunScreen({ programme }: { programme: ModuleProgramme }) {
  const visuel = enteteDe(programme.id, 'progres');
  const titres = titresBandeauDe(programme.id, 'progres');
  return (
    <div className={styles.screen}>
      <ScreenHeader
        {...(titres === null ? {} : { eyebrow: titres.marque })}
        title="Progrès"
        subtitle={titres?.sous ?? 'Ce que tu as réellement fait'}
        {...(visuel === undefined ? {} : { visuel })}
      />
      <ProgresCommun programme={programme} />
    </div>
  );
}
