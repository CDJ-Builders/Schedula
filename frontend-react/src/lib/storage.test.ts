import { beforeEach, describe, expect, it } from 'vitest';
import { storage } from './storage';

describe('storage wrapper', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('persists and reads theme', () => {
    expect(storage.getTheme()).toBeNull();
    storage.setTheme('dark');
    expect(storage.getTheme()).toBe('dark');
  });

  it('persists and clears demo state', () => {
    storage.setDemoState('{"blocks":[]}');
    expect(storage.getDemoState()).toBe('{"blocks":[]}');
    storage.clearDemoState();
    expect(storage.getDemoState()).toBeNull();
  });

  it('persists plotter background and handles malformed JSON gracefully', () => {
    storage.setPlotterBackground({ color: '#111111', gradient: 'none' });
    expect(storage.getPlotterBackground()).toEqual({ color: '#111111', gradient: 'none' });
    window.localStorage.setItem('plotter-canvas-background', '{bad-json');
    expect(storage.getPlotterBackground()).toBeNull();
  });

  it('persists sessionStorage keys and clears on delete', () => {
    storage.setLocalDevSignup('{"email":"a@b.com"}');
    storage.setSettingsTeamId('42');
    expect(storage.getLocalDevSignup()).toBe('{"email":"a@b.com"}');
    expect(storage.getSettingsTeamId()).toBe('42');
    storage.clearUserPreferencesOnDelete();
    expect(storage.getLocalDevSignup()).toBeNull();
    expect(storage.getSettingsTeamId()).toBeNull();
  });
});
