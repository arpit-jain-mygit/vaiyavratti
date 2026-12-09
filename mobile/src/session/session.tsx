// Who is signed in. The root layout shows the login screen or the app from this.
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { deleteAccount as deleteOnServer, endSession, fetchSession, type SessionInfo } from '@/api/auth';
import { setApiToken, setExpiredHandler } from '@/api/client';
import { clearToken, readToken, writeToken } from './token-store';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface Session {
  status: Status;
  // null until the server has answered, for example when the app opens without internet
  info: SessionInfo | null;
  // Why the person is signed out, when it was not a plain log out. The login screen shows it.
  endedBy: 'expired' | 'deleted' | null;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  // Throws when the server did not delete the account. The person then stays signed in.
  deleteAccount: () => Promise<void>;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [endedBy, setEndedBy] = useState<Session['endedBy']>(null);

  const forget = useCallback(async () => {
    setApiToken(null);
    setInfo(null);
    setStatus('signedOut');
    await clearToken().catch(() => {});
  }, []);

  const refresh = useCallback(async () => {
    try {
      setInfo(await fetchSession());
    } catch {
      // 401 is handled by the expired handler. Without internet the person stays signed in.
    }
  }, []);

  useEffect(() => {
    setExpiredHandler(() => {
      setEndedBy('expired');
      void forget();
    });
    void (async () => {
      const token = await readToken().catch(() => null);
      if (!token) {
        setStatus('signedOut');
        return;
      }
      setApiToken(token);
      setStatus('signedIn');
      await refresh();
    })();
    return () => setExpiredHandler(() => {});
  }, [forget, refresh]);

  const signIn = useCallback(
    async (token: string) => {
      await writeToken(token);
      setApiToken(token);
      setEndedBy(null);
      setStatus('signedIn');
      await refresh();
    },
    [refresh],
  );

  const signOut = useCallback(async () => {
    // Tell the server first, while the token is still set. Signing out must work offline too.
    await endSession().catch(() => {});
    setEndedBy(null);
    await forget();
  }, [forget]);

  const deleteAccount = useCallback(async () => {
    await deleteOnServer();
    setEndedBy('deleted');
    await forget();
  }, [forget]);

  const value = useMemo(
    () => ({ status, info, endedBy, signIn, signOut, deleteAccount, refresh }),
    [status, info, endedBy, signIn, signOut, deleteAccount, refresh],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession must be used inside SessionProvider');
  return session;
}
