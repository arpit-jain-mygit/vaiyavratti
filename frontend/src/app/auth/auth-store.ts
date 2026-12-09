// Email login codes and sign-in sessions through the backend API. The screen decides what each answer means.
import { environment } from '../../environments/environment';

// Asks the API to email a 6-digit code. Resolves with the HTTP status (202 = sent).
export async function requestCode(email: string): Promise<number> {
  const res = await fetch(`${environment.apiBase}/auth/otp/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return res.status;
}

// Checks the code the user typed. Resolves with the HTTP status (200 = right code)
// and, when right, the sign-in token for this browser.
export async function verifyCode(email: string, code: string): Promise<{ status: number; token?: string }> {
  const res = await fetch(`${environment.apiBase}/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  if (res.status !== 200) return { status: res.status };
  const body = (await res.json()) as { token?: string };
  return { status: 200, token: body.token };
}

// The sign-in token is kept in this browser's storage and sent back on requests.
// Only the server knows what it is worth: the server checks it, the browser just keeps it.
const TOKEN_KEY = 'vaiyavratti.session';

// True when this browser holds a sign-in token. The server still checks the token itself.
export function isSignedIn(): boolean {
  return !!localStorage.getItem(TOKEN_KEY);
}

// The stored sign-in token, or an empty string
export function sessionToken(): string {
  return localStorage.getItem(TOKEN_KEY) ?? '';
}

// Keeps the token after a correct code
export function markSignedIn(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

// The role the server gives this person (for example "aushadhi_admin"), or null if none
const ROLE_KEY = 'vaiyavratti.role';

// Asks the server for this token's role. Resolves to null if the server does not answer.
export async function fetchRole(token: string): Promise<string | null> {
  try {
    const res = await fetch(`${environment.apiBase}/auth/session`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status !== 200) return null;
    const body = (await res.json()) as { role?: string | null };
    return body.role ?? null;
  } catch {
    return null;
  }
}

// Keeps the role for the menu. An empty string means no role.
export function saveRole(role: string): void {
  localStorage.setItem(ROLE_KEY, role);
}

// The role saved at sign-in, or an empty string. The server checks the role again on every change.
export function savedRole(): string {
  return localStorage.getItem(ROLE_KEY) ?? '';
}

// Sent on window when the server no longer accepts the token. The app then opens the login screen.
export const SESSION_EXPIRED_EVENT = 'vaiyavratti-session-expired';

function forgetSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

// Call this when the API answers 401: forgets the dead token and tells the app
export function sessionExpired(): void {
  forgetSession();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

// Ends the session on the server, then forgets the token in this browser
export async function signOut(): Promise<void> {
  const token = sessionToken();
  try {
    if (token) {
      await fetch(`${environment.apiBase}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } finally {
    forgetSession();
  }
}
