// The lists admins can change (medicines, sadhus, categories, quotes), as last loaded from the server.
// Each data file merges these with the copy built into the app, so the app works before loading and offline.
// No imports from the data files, so they can all read from here without a loop.
import { useSyncExternalStore } from 'react';

export type ContentKind = 'medicines' | 'categories' | 'quotes' | 'sadhus';

export interface StoredList<T = unknown> {
  data: T;
  // Sent back when saving, so two admins never overwrite each other unknowingly
  version: number;
  updatedAt?: string;
}

export type SavedContent = Partial<Record<ContentKind, StoredList>>;

// Replaced as a whole on every change, never changed in place, so a new object means new lists
let saved: SavedContent = {};
const listeners = new Set<() => void>();

export function setSavedContent(next: SavedContent): void {
  saved = { ...saved, ...next };
  listeners.forEach((listener) => listener());
}

// For tests
export function clearSavedContent(): void {
  saved = {};
  listeners.forEach((listener) => listener());
}

export const currentSaved = (): SavedContent => saved;

// One list from the saved ones. The data files take the saved lists as an argument instead of reading
// them here, because the React Compiler keeps the result of a call whose arguments did not change.
export const savedList = <T>(kind: ContentKind, from: SavedContent) => from[kind] as StoredList<T> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The saved lists; a screen using them draws again when they change
export function useSavedContent(): SavedContent {
  return useSyncExternalStore(subscribe, currentSaved, currentSaved);
}
