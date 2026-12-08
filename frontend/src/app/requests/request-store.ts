// Saves and lists sadhu-seva requests through the backend API.
// Local runs call the API on localhost (environment.ts). Deployed builds use environment.prod.ts.
import { environment } from '../../environments/environment';
import { sessionToken } from '../auth/auth-store';

// One saved request, as the API returns it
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

// Where a request is in the aushadhi flow. The Aushadhi admin sets it.
export type RequestStatus = 'review' | 'arranged' | 'delivered';

// What the browser sends. The id is made in the browser, the same way the prototype does.
export type NewRequest = Omit<SavedRequest, 'created_at' | 'status'>;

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
  // The list holds names and places, so only a signed-in person can read it
  const res = await fetch(`${environment.apiBase}/requests${query}`, {
    headers: { Authorization: `Bearer ${sessionToken()}` },
  });
  if (!res.ok) {
    throw new Error(`Loading requests failed: HTTP ${res.status}`);
  }
  return (await res.json()) as RequestPage;
}

// Moves a request to another status. Only the Aushadhi admin (or platform admin) can do this.
// Rejects with the HTTP status in the message, so the screen can say why (401 not signed in, 403 not allowed).
export async function updateRequestStatus(id: string, status: RequestStatus): Promise<SavedRequest> {
  const res = await fetch(`${environment.apiBase}/requests/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken()}` },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error(`Updating the status failed: HTTP ${res.status}`);
  }
  return (await res.json()) as SavedRequest;
}
