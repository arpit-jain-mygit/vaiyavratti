// Login by email code, and the sign-in session
import { callApi } from './client';

export type Role = 'platform_admin' | 'sadhu_pratinidhi' | 'aushadhi_admin';

export interface SessionInfo {
  email: string;
  role: Role | null;
}

export const requestCode = (email: string) =>
  callApi<{ sent: boolean }>('/auth/otp/request', { method: 'POST', body: { email } });

export const verifyCode = (email: string, code: string) =>
  callApi<{ token: string }>('/auth/otp/verify', { method: 'POST', body: { email, code } });

export const fetchSession = () => callApi<SessionInfo>('/auth/session');

export const endSession = () => callApi<{ signed_out: boolean }>('/auth/logout', { method: 'POST' });

// Deletes the person's requests, registration, role and every sign-in
export const deleteAccount = () => callApi<{ deleted: boolean }>('/account', { method: 'DELETE' });

// Who may see everyone's requests and change their status. The server decides; this only hides the screen.
export const isRequestAdmin = (role: Role | null) => role === 'aushadhi_admin' || role === 'platform_admin';
