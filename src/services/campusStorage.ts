import { SEED_CAMPUS_STATE } from '../data/seedData';
import { CampusState } from '../types/campus';

const STORAGE_KEY = 'smartcampus_portal_state_v1';

/**
 * Repository abstraction backed by localStorage.
 * Structured so future REST/GraphQL/database adapters can replace load/save
 * without changing UI components.
 */
export const campusRepository = {
  loadState(): CampusState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CAMPUS_STATE));
        return SEED_CAMPUS_STATE;
      }
      const parsed = JSON.parse(raw) as Partial<CampusState>;
      return {
        ...SEED_CAMPUS_STATE,
        ...parsed,
        settings: {
          ...SEED_CAMPUS_STATE.settings,
          ...(parsed.settings ?? {})
        }
      };
    } catch {
      return SEED_CAMPUS_STATE;
    }
  },

  saveState(state: CampusState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully in private/restricted browsers
    }
  },

  resetState(): CampusState {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CAMPUS_STATE));
    } catch {
      // Ignore storage errors
    }
    return SEED_CAMPUS_STATE;
  }
};
