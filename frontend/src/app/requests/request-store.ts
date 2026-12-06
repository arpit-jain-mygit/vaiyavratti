// Saves and lists sadhu-seva requests through the backend API.
// Local runs call the API on localhost (environment.ts). Deployed builds use environment.prod.ts.
import { environment } from '../../environments/environment';

// One saved request, as the API returns it
export interface SavedRequest {
  id: string;
  sadhu: string;
  med: string;
  place: string;
  name: string;
  sent: string;
  created_at: string;
}

// What the browser sends. The id is made in the browser, the same way the prototype does.
export type NewRequest = Omit<SavedRequest, 'created_at'>;

export async function saveRequest(request: NewRequest): Promise<void> {
  const res = await fetch(`${environment.apiBase}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    throw new Error(`Saving the request failed: HTTP ${res.status}`);
  }
}

// One page of requests. nextCursor is null on the last page; pass it back to get the next page.
export interface RequestPage {
  items: SavedRequest[];
  nextCursor: string | null;
}

// Newest first. The API sorts the list and pages it, so the screen shows each page as it comes.
export async function listRequests(cursor?: string): Promise<RequestPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  const res = await fetch(`${environment.apiBase}/requests${query}`);
  if (!res.ok) {
    throw new Error(`Loading requests failed: HTTP ${res.status}`);
  }
  return (await res.json()) as RequestPage;
}
