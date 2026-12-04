/**
 * Protection du stockage (P0 de l'audit du 4 décembre) : la demande est faite
 * quand il y a des données, jamais devinée, et ne lève jamais d'erreur.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { demanderProtection, etatStockage, protegerSiDonnees } from './stockagePersistant';

function navigateur(storage: unknown) {
  vi.stubGlobal('navigator', { storage });
}

afterEach(() => vi.unstubAllGlobals());

describe('stockage persistant', () => {
  it('sans l’interface du navigateur : « inconnu », jamais deviné', async () => {
    navigateur(undefined);
    expect(await etatStockage()).toBe('inconnu');
    expect(await demanderProtection()).toBe('inconnu');
  });

  it('déjà protégé : rien n’est redemandé', async () => {
    const persist = vi.fn(async () => true);
    navigateur({ persisted: async () => true, persist });
    expect(await demanderProtection()).toBe('protege');
    expect(persist).not.toHaveBeenCalled();
  });

  it('non protégé : la demande est faite, et son résultat est rendu', async () => {
    const persist = vi.fn(async () => true);
    navigateur({ persisted: async () => false, persist });
    expect(await etatStockage()).toBe('non-protege');
    expect(await demanderProtection()).toBe('protege');
    expect(persist).toHaveBeenCalledTimes(1);

    navigateur({ persisted: async () => false, persist: async () => false });
    expect(await demanderProtection()).toBe('non-protege');
  });

  it('une erreur du navigateur ne remonte jamais', async () => {
    navigateur({
      persisted: async () => {
        throw new Error('refusé');
      },
      persist: async () => true,
    });
    expect(await etatStockage()).toBe('inconnu');
    expect(await demanderProtection()).toBe('inconnu');
  });

  it('au lancement : rien n’est demandé sans données', async () => {
    const persist = vi.fn(async () => true);
    navigateur({ persisted: async () => false, persist });
    expect(await protegerSiDonnees(async () => false)).toBe('non-protege');
    expect(persist).not.toHaveBeenCalled();
    expect(await protegerSiDonnees(async () => true)).toBe('protege');
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('au lancement : une base illisible ne bloque pas le démarrage', async () => {
    navigateur({ persisted: async () => false, persist: async () => true });
    expect(
      await protegerSiDonnees(async () => {
        throw new Error('base fermée');
      }),
    ).toBe('inconnu');
  });
});
