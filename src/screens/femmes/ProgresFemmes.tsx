/**
 * L'onglet Progrès de LADIES (`regles-progres.md` §4 : « LADIES récupère un
 * onglet Progrès », retiré le 4 décembre parce qu'il était vide).
 *
 * Les quatre blocs du Progrès commun, sur ses séances à elle, sous son
 * bandeau et son menu. Lecture seule.
 */
import { useEffect, useState } from 'react';
import { BlocsProgres } from '../../components/ProgresCommun';
import { chargerProgresFemmes, type DonneesProgres } from '../../state/progresCommun';
import { Bandeau, NavFemmes, type OngletFemmes } from './Pieces';
import s from './Femmes.module.css';

export function FemmesProgres({
  cycleId,
  onAller,
}: {
  cycleId: number;
  onAller: (o: OngletFemmes) => void;
}) {
  const [donnees, setDonnees] = useState<DonneesProgres | null>(null);
  useEffect(() => {
    let vivant = true;
    void chargerProgresFemmes(cycleId).then((d) => {
      if (vivant) setDonnees(d);
    });
    return () => {
      vivant = false;
    };
  }, [cycleId]);

  return (
    <div className={s.pageNutrition} data-progres-femmes>
      <Bandeau photo="femmesProgres" titre="Progrès" taille="xl" sousTitre="Mes évolutions" />
      {donnees !== null && <BlocsProgres donnees={donnees} />}
      <NavFemmes actif="progres" onAller={onAller} />
    </div>
  );
}
