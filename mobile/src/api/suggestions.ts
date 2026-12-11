// Suggestions from anyone, logged in or not. The name and mobile number are optional.
import { callApi } from './client';

export interface NewSuggestion {
  text: string;
  name: string;
  mobile: string;
}

export const sendSuggestion = (suggestion: NewSuggestion) =>
  callApi<{ saved: boolean }>('/suggestions', { method: 'POST', body: suggestion });

// नया → देख रहे हैं → पूरा / बंद
export type SuggestionStatus = 'new' | 'in_progress' | 'done' | 'closed';

// Only admins see comments
export interface SuggestionComment {
  by: string;
  text: string;
  at: string;
}

export interface Suggestion extends NewSuggestion {
  id: string;
  email: string;
  sent_at: string;
  status: SuggestionStatus;
  comments: SuggestionComment[];
}

// Platform admin only, newest first
export const listSuggestions = async () => (await callApi<{ suggestions: Suggestion[] }>('/suggestions')).suggestions;

export const setSuggestionStatus = (id: string, status: SuggestionStatus) =>
  callApi<Suggestion>(`/suggestions/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } });

export const addSuggestionComment = (id: string, text: string) =>
  callApi<Suggestion>(`/suggestions/${encodeURIComponent(id)}/comments`, { method: 'POST', body: { text } });
