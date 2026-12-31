import { createInitialState, type GameState } from './data';

const STORAGE_KEY = 'click-atelier-save-v1';

export function loadGameState(): GameState {
  const initial = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object') return initial;

    return {
      ...initial,
      ...parsed,
      upgrades:
        parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {},
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      cpsRecords:
        parsed.cpsRecords && typeof parsed.cpsRecords === 'object' ? parsed.cpsRecords : {},
    };
  } catch {
    return initial;
  }
}

export function saveGameState(state: GameState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearGameState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
