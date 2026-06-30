"use client";

import { useEffect, useState } from "react";
import { ProviderId, PROVIDERS } from "@/lib/providers";

export interface Settings {
  provider: ProviderId;
  model: string;
  apiKeys: Partial<Record<ProviderId, string>>;
}

const STORAGE_KEY = "scribely-settings-v1";

const defaultSettings: Settings = {
  provider: "groq",
  model: PROVIDERS.groq.defaultModel,
  apiKeys: {},
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Settings;
        setSettings({ ...defaultSettings, ...parsed });
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings, loaded]);

  return { settings, setSettings, loaded };
}
