// Keeps the sign-in token in the phone's secure storage (Keychain on iPhone, Keystore on Android)
import * as SecureStore from 'expo-secure-store';

const KEY = 'vaiyavratti.session';

export const readToken = () => SecureStore.getItemAsync(KEY);
export const writeToken = (token: string) => SecureStore.setItemAsync(KEY, token);
export const clearToken = () => SecureStore.deleteItemAsync(KEY);
