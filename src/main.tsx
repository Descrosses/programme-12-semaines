import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { demarrerSauvegardeAuto } from './cloud/sauvegarde';
import { GardeErreurs } from './components/GardeErreurs';
import { db } from './db/db';
import { hydraterProgrammesImportes } from './db/programmesImportes';
import { effacerAncienBilan } from './state/ancienBilan';
import { protegerSiDonnees } from './state/stockagePersistant';
import { suivreOuvertures } from './state/mesuresUsage';
import './styles/global.css';

/**
 * Les programmes importés (ME, MYSELF & I) sont lus AVANT le premier écran :
 * le catalogue et le registre les cherchent de façon synchrone, en mémoire.
 *
 * La garde de 3 s empêche une base lente de bloquer l'ouverture. Dans ce cas
 * l'application démarre quand même ; la mémoire se remplit dès que la lecture
 * aboutit. Elle ne lève jamais : POWER, MASS et FEMMES n'en dépendent pas.
 */
const GARDE_MS = 3000;

async function demarrer(): Promise<void> {
  // Mesures d'usage : l'heure d'ouverture, le temps de la visite (jamais enregistrée).
  suivreOuvertures();
  await Promise.race([
    hydraterProgrammesImportes(),
    new Promise<void>((fin) => setTimeout(fin, GARDE_MS)),
  ]);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {/* Écran de secours : une erreur d'affichage ne donne plus un écran blanc. */}
      <GardeErreurs>
        <App />
      </GardeErreurs>
    </StrictMode>,
  );
  // Compte en ligne (facultatif) : envoi dû à l'ouverture, et au retour du réseau.
  demarrerSauvegardeAuto();
  // Demande au navigateur de ne pas vider le stockage, dès qu'un cycle existe.
  void protegerSiDonnees(async () => (await db.cycles.count()) > 0);
  // Le bilan sportif long est retiré : ses réponses de santé ne restent pas.
  effacerAncienBilan();
}

void demarrer();
