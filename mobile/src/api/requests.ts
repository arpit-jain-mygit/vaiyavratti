// Seva requests. The server returns only the requests this person submitted, unless an admin asks for all.
import { callApi } from './client';

// 'cancelled' is set only by the person who sent the request, while it is still at 'review'
export type RequestStatus = 'review' | 'arranged' | 'delivered' | 'cancelled';
export type Category = 'medicine' | 'ahar_vihar' | 'shastra' | 'other';
export type Scope = 'mine' | 'all';

export interface SavedRequest {
  id: string;
  category: Category;
  sadhu: string;
  // What is needed: the medicine and quantity, or free text for the other kinds
  med: string;
  place: string;
  name: string;
  // Empty on older requests
  mobile: string;
  sent: string;
  status: RequestStatus;
  created_at: string;
}

export type NewRequest = Omit<SavedRequest, 'status' | 'created_at'>;

export interface RequestPage {
  items: SavedRequest[];
  // null on the last page
  nextCursor: string | null;
}

export const saveRequest = (request: NewRequest) =>
  callApi<SavedRequest>('/requests', { method: 'POST', body: request });

export const listRequests = (cursor: string | null = null, scope: Scope = 'mine') =>
  callApi<RequestPage>(`/requests?scope=${scope}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);

export const updateStatus = (id: string, status: RequestStatus) =>
  callApi<SavedRequest>(`/requests/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } });

export const cancelRequest = (id: string) =>
  callApi<SavedRequest>(`/requests/${encodeURIComponent(id)}/cancel`, { method: 'POST' });

// The API has no "get one request" call yet, so this reads the person's own list until it finds the ID
export async function findRequest(id: string): Promise<SavedRequest | null> {
  let cursor: string | null = null;
  do {
    const page: RequestPage = await listRequests(cursor);
    const found = page.items.find((r) => r.id === id);
    if (found) return found;
    cursor = page.nextCursor;
  } while (cursor);
  return null;
}

// Letters and digits that are not easily confused when read aloud (no 0/O, 1/I/L)
const ID_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function newRequestId(now = new Date()): string {
  const tail = Array.from({ length: 6 }, () => ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)]);
  return `SS-${now.getFullYear()}-${tail.join('')}`;
}
