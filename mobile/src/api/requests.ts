// Medicine requests. The server returns only the requests this person submitted.
import { callApi } from './client';

export type RequestStatus = 'review' | 'arranged' | 'delivered';

export interface SavedRequest {
  id: string;
  sadhu: string;
  med: string;
  place: string;
  name: string;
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

export const listRequests = (cursor?: string | null) =>
  callApi<RequestPage>(`/requests${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`);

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
