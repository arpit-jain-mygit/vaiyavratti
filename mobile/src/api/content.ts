// The lists admins edit. Anyone may read them; saving needs the right admin role.
import { callApi } from './client';
import { setSavedContent, type ContentKind, type StoredList } from '@/data/content-store';

// fresh: for the admin pages, which must start from the latest version, not the browser's minute-old copy
export const fetchContent = (fresh = false) => callApi<Partial<Record<ContentKind, StoredList>>>('/content', { fresh });

// Loads the saved lists once the app opens. Without internet the built-in lists stay.
export async function loadContent(): Promise<void> {
  try {
    setSavedContent(await fetchContent());
  } catch {
    // The built-in lists are shown instead
  }
}

// version: the one the admin started from (0 for a list never saved). 409 when someone else saved meanwhile.
export async function saveContent<T>(kind: ContentKind, version: number, data: T): Promise<StoredList<T>> {
  const saved = await callApi<StoredList<T>>(`/content/${kind}`, { method: 'PUT', body: { version, data } });
  setSavedContent({ [kind]: saved });
  return saved;
}
