import { createInitialState } from '../data/mock';
import { MOCK_TEAM } from '../data/mock/team';
import { ConnectHubState } from '../types';

const STORAGE_KEY = 'connecthub_crm_state_v1';

export function loadConnectHubState(): ConnectHubState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<ConnectHubState>;
    const fallback = createInitialState();
    const mergedTeam = (parsed.team ?? fallback.team).map((member) => {
      const mockMatch = MOCK_TEAM.find((m) => m.id === member.id);
      return {
        ...member,
        avatarUrl: member.avatarUrl || mockMatch?.avatarUrl,
      };
    });
    return {
      ...fallback,
      ...parsed,
      team: mergedTeam,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveConnectHubState(state: ConnectHubState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetConnectHubState(): ConnectHubState {
  const initial = createInitialState();
  saveConnectHubState(initial);
  return initial;
}
