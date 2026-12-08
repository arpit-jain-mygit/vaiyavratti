// Where the backend is.
// EXPO_PUBLIC_API_URL wins when set; every release build must set it.
// In development the backend runs on the same computer as Expo, on port 8080. A phone cannot reach
// that computer as "localhost", so the address comes from the Expo server the phone is connected to.
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export function resolveApiBase(
  configured: string | undefined,
  isDev: boolean,
  devHost: string | undefined,
): string {
  if (configured) return configured.replace(/\/+$/, '');
  if (!isDev) throw new Error('EXPO_PUBLIC_API_URL is not set for this build');
  return `http://${devHost || 'localhost'}:8080`;
}

export function apiBase(): string {
  const devHost =
    Platform.OS === 'web' ? window.location.hostname : Constants.expoConfig?.hostUri?.split(':')[0];
  return resolveApiBase(process.env.EXPO_PUBLIC_API_URL, __DEV__, devHost);
}
