// Suggestions from anyone, logged in or not. The name and mobile number are optional.
import { callApi } from './client';

export interface NewSuggestion {
  text: string;
  name: string;
  mobile: string;
}

export const sendSuggestion = (suggestion: NewSuggestion) =>
  callApi<{ saved: boolean }>('/suggestions', { method: 'POST', body: suggestion });

export interface Suggestion extends NewSuggestion {
  email: string;
  sent_at: string;
}

// Platform admin only, newest first
export const listSuggestions = async () => (await callApi<{ suggestions: Suggestion[] }>('/suggestions')).suggestions;
