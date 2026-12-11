// One place that calls the backend: adds the sign-in token, reads JSON, and turns failures into ApiError.
import { apiBase } from './base-url';

const TIMEOUT_MS = 20_000;

// status is the HTTP status, or 0 when the server could not be reached
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(status === 0 ? 'Could not reach the server' : `The server answered HTTP ${status}`);
  }
}

let token: string | null = null;
let onExpired: () => void = () => {};

export function setApiToken(value: string | null): void {
  token = value;
}

// Called when the server no longer accepts the sign-in token
export function setExpiredHandler(handler: () => void): void {
  onExpired = handler;
}

// fresh: skip any copy the browser kept, for a page that is about to change what it reads
export async function callApi<T>(path: string, init: { method?: string; body?: unknown; fresh?: boolean } = {}): Promise<T> {
  const sentToken = token;
  const url = `${apiBase()}${path}`;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: init.method ?? 'GET',
      headers: {
        ...(init.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: abort.signal,
      ...(init.fresh ? { cache: 'no-store' as const } : {}),
    });
    if (!res.ok) {
      // A 401 without a token is a wrong login code, not an ended session.
      // A late answer for an older token must not end a newer session.
      if (res.status === 401 && sentToken && sentToken === token) onExpired();
      throw new ApiError(res.status);
    }
    return (await res.json()) as T;
  } catch (err) {
    throw err instanceof ApiError ? err : new ApiError(0);
  } finally {
    clearTimeout(timer);
  }
}
