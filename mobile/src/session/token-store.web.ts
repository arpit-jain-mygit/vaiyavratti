// Browsers have no secure storage, so the web version keeps the token in localStorage
const KEY = 'vaiyavratti.session';

export const readToken = async () => localStorage.getItem(KEY);
export const writeToken = async (token: string) => localStorage.setItem(KEY, token);
export const clearToken = async () => localStorage.removeItem(KEY);
