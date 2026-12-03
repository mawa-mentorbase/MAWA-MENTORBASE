"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SETTINGS, settingsStore, type SiteSettings } from "@/lib/settings-store";

interface SettingsContextValue {
  settings: SiteSettings;
  /** False until saved settings load, so a hidden hiring button never flashes on screen. */
  ready: boolean;
  error: string | null;
  update: (patch: Partial<SiteSettings>) => Promise<boolean>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const saved = await settingsStore.load();
        if (active) {
          setSettings(saved);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setSettings(DEFAULT_SETTINGS);
          setError(loadError instanceof Error ? loadError.message : "Could not load shared site settings.");
        }
      } finally {
        if (active) setReady(true);
      }
    };

    void refresh();
    const unsubscribe = settingsStore.subscribe(() => { void refresh(); });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const update = async (patch: Partial<SiteSettings>) => {
    const next = { ...settings, ...patch };
    try {
      await settingsStore.save(next);
      setSettings(next);
      setError(null);
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save shared site settings.");
      return false;
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, ready, error, update }}>
      {error && <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-800">Shared site settings are unavailable: {error}</div>}
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside SettingsProvider");
  return value;
}
