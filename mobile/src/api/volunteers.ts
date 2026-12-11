// Joining the seva as a volunteer. The server keeps one registration for each signed-in email.
import type { Role } from './auth';
import { callApi } from './client';

export interface Registration {
  name: string;
  city: string;
  // In Hindi, like भारत. Older registrations come back as भारत.
  country: string;
  mobile: string;
  // Empty for people who joined before it was asked
  gender: Gender | '';
}

export type Gender = 'male' | 'female';

interface Answer {
  registration: Registration | null;
}

export const myRegistration = async () => (await callApi<Answer>('/volunteers/me')).registration;

export const saveRegistration = (registration: Registration) =>
  callApi<Answer>('/volunteers/me', { method: 'PUT', body: registration });

// Join without an email code (for now). Answers 409 when the email already joined: that person logs in instead.
export const signUp = (registration: Registration, email: string) =>
  callApi<{ token: string; registration: Registration }>('/volunteers/signup', { method: 'POST', body: { ...registration, email } });

export interface Volunteer extends Registration {
  email: string;
  joined_at: string;
  role: Role | null;
}

// Platform admin only. Everyone who joined, newest first.
export const listVolunteers = async () => (await callApi<{ items: Volunteer[] }>('/volunteers')).items;
