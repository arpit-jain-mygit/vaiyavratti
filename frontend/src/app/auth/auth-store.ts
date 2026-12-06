// Email login codes through the backend API. The screen decides what each answer means.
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

// Checks the code the user typed. Resolves with the HTTP status (200 = right code).
export async function verifyCode(email: string, code: string): Promise<number> {
  const res = await fetch(`${environment.apiBase}/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  return res.status;
}

// Remembers on this browser that the email was verified. This is a prototype gate only:
// the flag lives in the browser, so it is not real security. A session token comes later.
const SIGNED_IN_KEY = 'vaiyavratti.signedIn';

// True when this browser has verified an email code before
export function isSignedIn(): boolean {
  return localStorage.getItem(SIGNED_IN_KEY) === 'true';
}

// Sets the flag after a successful code check
export function markSignedIn(): void {
  localStorage.setItem(SIGNED_IN_KEY, 'true');
}
