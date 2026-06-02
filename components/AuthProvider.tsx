"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Simulated Okta session, scoped per-org.
 *
 * The real PRD-described system would manage tokens via
 * @okta/okta-auth-js (PKCE) or HttpOnly cookies (server flow).
 * For the visual mock we persist a tiny session object in
 * sessionStorage so cross-app navigation feels like SSO without
 * wiring a real IdP.
 *
 *   key: `okta-univ-app:auth:${orgId}`
 *   value: { user, signedInAt }
 *
 * Clearing the key (sign out, Universal Logout) drops the
 * session inside the same browser tab.
 */

export interface MockSession {
  user: {
    sub: string;
    name: string;
    email: string;
  };
  signedInAt: string;
}

interface AuthContextValue {
  hydrated: boolean;
  session: MockSession | null;
  signIn: (email: string) => MockSession;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function storageKey(orgId: string) {
  return `okta-univ-app:auth:${orgId}`;
}

export function AuthProvider({
  orgId,
  isLive = false,
  children,
}: {
  orgId: string;
  /** When true, the session is owned by the server (real OIDC) and read
   *  from /[org_id]/api/session. signIn/signOut delegate to the route
   *  handlers instead of touching sessionStorage. */
  isLive?: boolean;
  children: React.ReactNode;
}) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<MockSession | null>(null);

  // Hydrate: live orgs read the server session; mock orgs read sessionStorage.
  useEffect(() => {
    let cancelled = false;
    if (isLive) {
      fetch(`/${orgId}/api/session`, { cache: "no-store" })
        .then((r) => r.json())
        .then((data: { user: MockSession["user"] | null; signedInAt?: string | null }) => {
          if (cancelled) return;
          if (data.user) {
            setSession({ user: data.user, signedInAt: data.signedInAt ?? new Date().toISOString() });
          }
        })
        .catch(() => {
          /* leave unauthenticated */
        })
        .finally(() => {
          if (!cancelled) setHydrated(true);
        });
      return () => {
        cancelled = true;
      };
    }

    try {
      const raw = sessionStorage.getItem(storageKey(orgId));
      if (raw) setSession(JSON.parse(raw) as MockSession);
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
    return () => {
      cancelled = true;
    };
  }, [orgId, isLive]);

  // React to "Universal Logout" / cross-tab sign out (mock orgs only).
  useEffect(() => {
    if (isLive) return;
    function onStorage(e: StorageEvent) {
      if (e.key === storageKey(orgId) && e.newValue === null) {
        setSession(null);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [orgId, isLive]);

  const persist = useCallback(
    (next: MockSession | null) => {
      try {
        if (next) {
          sessionStorage.setItem(storageKey(orgId), JSON.stringify(next));
        } else {
          sessionStorage.removeItem(storageKey(orgId));
        }
      } catch {
        /* ignore */
      }
    },
    [orgId],
  );

  const signIn = useCallback(
    (email: string) => {
      const trimmed = email.trim() || "morgan.lee@acme.com";
      const namePart = trimmed.split("@")[0].replace(/[._-]/g, " ");
      const next: MockSession = {
        user: {
          sub: `00u${Math.random().toString(36).slice(2, 12)}`,
          name: namePart.replace(/\b\w/g, (c) => c.toUpperCase()),
          email: trimmed,
        },
        signedInAt: new Date().toISOString(),
      };
      setSession(next);
      persist(next);
      return next;
    },
    [persist],
  );

  const signOut = useCallback(() => {
    if (isLive) {
      // Server-owned session: RP-initiated logout clears the cookie.
      window.location.assign(`/${orgId}/logout`);
      return;
    }
    setSession(null);
    persist(null);
  }, [isLive, orgId, persist]);

  const value = useMemo<AuthContextValue>(
    () => ({ hydrated, session, signIn, signOut }),
    [hydrated, session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
