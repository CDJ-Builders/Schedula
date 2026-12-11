export type ThemeMode = 'light' | 'dark';

export const STORAGE_KEYS = {
  theme: 'schedula-theme',
  demo: 'schedula_demo_v1',
  plotterCanvasBackground: 'plotter-canvas-background',
  localDevSignup: 'schedula.local-dev-signup',
  settingsTeamId: 'schedula.settings.teamId',
} as const;

function readStorage(storage: Storage | undefined, key: string): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage: Storage | undefined, key: string, value: string): void {
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {
    // Storage may be unavailable in private browsing or restricted contexts.
  }
}

function removeStorage(storage: Storage | undefined, key: string): void {
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage removal errors.
  }
}

function safeLocal(): Storage | undefined {
  return typeof window !== 'undefined' ? window.localStorage : undefined;
}

function safeSession(): Storage | undefined {
  return typeof window !== 'undefined' ? window.sessionStorage : undefined;
}

export const storage = {
  getTheme(): ThemeMode | null {
    const val = readStorage(safeLocal(), STORAGE_KEYS.theme);
    return val === 'light' || val === 'dark' ? val : null;
  },
  setTheme(theme: ThemeMode): void {
    writeStorage(safeLocal(), STORAGE_KEYS.theme, theme);
  },

  getDemoState(): string | null {
    return readStorage(safeLocal(), STORAGE_KEYS.demo);
  },
  setDemoState(rawJson: string): void {
    writeStorage(safeLocal(), STORAGE_KEYS.demo, rawJson);
  },
  clearDemoState(): void {
    removeStorage(safeLocal(), STORAGE_KEYS.demo);
  },

  getPlotterBackground(): { color?: string; gradient?: string } | null {
    const raw = readStorage(safeLocal(), STORAGE_KEYS.plotterCanvasBackground);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>;
        return {
          color: typeof record.color === 'string' ? record.color : undefined,
          gradient: typeof record.gradient === 'string' ? record.gradient : undefined,
        };
      }
      return null;
    } catch {
      return null;
    }
  },
  setPlotterBackground(value: { color?: string; gradient?: string }): void {
    writeStorage(safeLocal(), STORAGE_KEYS.plotterCanvasBackground, JSON.stringify(value));
  },

  getLocalDevSignup(): string | null {
    return readStorage(safeSession(), STORAGE_KEYS.localDevSignup);
  },
  setLocalDevSignup(rawJson: string): void {
    writeStorage(safeSession(), STORAGE_KEYS.localDevSignup, rawJson);
  },
  clearLocalDevSignup(): void {
    removeStorage(safeSession(), STORAGE_KEYS.localDevSignup);
  },

  getSettingsTeamId(): string | null {
    return readStorage(safeSession(), STORAGE_KEYS.settingsTeamId);
  },
  setSettingsTeamId(teamId: string): void {
    writeStorage(safeSession(), STORAGE_KEYS.settingsTeamId, teamId);
  },
  clearSettingsTeamId(): void {
    removeStorage(safeSession(), STORAGE_KEYS.settingsTeamId);
  },

  clearUserPreferencesOnDelete(): void {
    removeStorage(safeLocal(), STORAGE_KEYS.plotterCanvasBackground);
    removeStorage(safeSession(), STORAGE_KEYS.settingsTeamId);
    removeStorage(safeSession(), STORAGE_KEYS.localDevSignup);
  },
};
