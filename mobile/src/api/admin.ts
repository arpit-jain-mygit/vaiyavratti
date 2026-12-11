// The admin area: counts for the admin home, the activity timeline, and giving or taking roles.
// The server decides what each admin role may see; the app shows whatever comes back.
import type { Role } from './auth';
import { callApi } from './client';
import type { RequestStatus } from './requests';
import type { SuggestionStatus } from './suggestions';

interface WeekCounts {
  total: number;
  // The last 7 days, and the 7 days before that
  thisWeek: number;
  lastWeek: number;
}

export interface Overview {
  role: Role;
  areas: string[];
  counts: {
    people?: WeekCounts;
    requests?: WeekCounts & { byStatus: Partial<Record<RequestStatus, number>> };
    suggestions?: WeekCounts & { byStatus: Partial<Record<SuggestionStatus, number>> };
  };
}

export const getOverview = () => callApi<Overview>('/admin/overview');

// One thing that happened. Which details come with it depends on the kind.
export interface Activity {
  kind: string;
  area: string;
  at: string;
  // Who did it: an email, or empty for a guest
  actor: string;
  [detail: string]: string | undefined;
}

export interface ActivityPage {
  items: Activity[];
  // null on the last page
  nextCursor: string | null;
}

export const getActivity = (cursor?: string | null) =>
  callApi<ActivityPage>(`/admin/activity${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`);

// Platform admin only. null takes the role away.
export const changeRole = (email: string, role: Role | null) =>
  callApi<{ email: string; role: Role | null }>('/admin/roles', { method: 'PUT', body: { email, role } });
