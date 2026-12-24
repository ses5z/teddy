import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ConsentChoice, PrivacySettings, PrivacyState } from '@teddy/shared';
import { USER_ID_KEY, api } from '../services/api';
import { clearAll, load, loadAll, save } from '../services/storage';

interface PrivacyValue {
  /** null while loading or when the server cannot be reached */
  state: PrivacyState | null;
  needsConsent: boolean;
  /** true until the first answer from the server */
  loading: boolean;
  /** Asks the server again, e.g. after it answered consent_required */
  reload: () => Promise<void>;
  giveConsent: (choice: ConsentChoice) => Promise<void>;
  updateSettings: (patch: Partial<PrivacySettings>) => Promise<void>;
  exportData: () => Promise<void>;
  deleteAll: () => Promise<void>;
}

const PrivacyContext = createContext<PrivacyValue | null>(null);

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrivacyState | null>(null);

  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setState(await api.privacyState());
    } catch {
      setState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // The id is created only now: nothing is stored before the student chooses.
  const giveConsent = useCallback(
    async (choice: ConsentChoice) => {
      if (!load<string | null>(USER_ID_KEY, null)) save(USER_ID_KEY, crypto.randomUUID());
      await api.consent(choice);
      await reload();
    },
    [reload],
  );

  // Shown at once; the server's answer wins, and a failure puts the old value back.
  const updateSettings = useCallback(
    async (patch: Partial<PrivacySettings>) => {
      const previous = state?.settings;
      setState((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...patch } } : prev));
      try {
        const settings = await api.updatePrivacy(patch);
        setState((prev) => (prev ? { ...prev, settings } : prev));
      } catch (error) {
        if (previous) setState((prev) => (prev ? { ...prev, settings: previous } : prev));
        throw error;
      }
    },
    [state?.settings],
  );

  const exportData = useCallback(async () => {
    const server = load<string | null>(USER_ID_KEY, null) ? await api.exportData() : null;
    const blob = new Blob([JSON.stringify({ server, device: loadAll() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `teddy-data-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  // Full reload afterwards so every provider starts again from empty storage.
  const deleteAll = useCallback(async () => {
    if (load<string | null>(USER_ID_KEY, null)) await api.deleteData();
    clearAll();
    window.location.href = '/welcome';
  }, []);

  const value = useMemo(
    () => ({ state, needsConsent: state?.needsConsent ?? true, loading, reload, giveConsent, updateSettings, exportData, deleteAll }),
    [state, loading, reload, giveConsent, updateSettings, exportData, deleteAll],
  );

  return <PrivacyContext.Provider value={value}>{children}</PrivacyContext.Provider>;
}

export function usePrivacy() {
  const value = useContext(PrivacyContext);
  if (!value) throw new Error('usePrivacy must be used inside PrivacyProvider');
  return value;
}
