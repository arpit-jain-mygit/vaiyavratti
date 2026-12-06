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
