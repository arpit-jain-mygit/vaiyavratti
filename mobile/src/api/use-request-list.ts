// Loads a list of requests page by page. Used by "my requests" and by the admin screen.
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { listRequests, type SavedRequest, type Scope } from './requests';

export function useRequestList(scope: Scope) {
  // null until the first answer
  const [items, setItems] = useState<SavedRequest[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState<'refresh' | 'more' | null>(null);
  const [failed, setFailed] = useState(false);
  // Only the newest call may change the list, so a slow older answer cannot overwrite it
  const latest = useRef(0);

  const load = useCallback(
    async (cursor: string | null) => {
      const call = ++latest.current;
      try {
        const page = await listRequests(cursor, scope);
        if (call !== latest.current) return;
        setItems((old) => (cursor ? [...(old ?? []), ...page.items] : page.items));
        setNextCursor(page.nextCursor);
        setFailed(false);
      } catch {
        if (call !== latest.current) return;
        setFailed(true);
      }
      setBusy(null);
    },
    [scope],
  );

  // Reload each time the screen opens, so a new request or a changed status shows
  useFocusEffect(
    useCallback(() => {
      void load(null);
    }, [load]),
  );

  return {
    items,
    setItems,
    busy,
    failed,
    hasMore: nextCursor !== null,
    refresh: () => {
      setBusy('refresh');
      void load(null);
    },
    loadMore: () => {
      setBusy('more');
      void load(nextCursor);
    },
  };
}
