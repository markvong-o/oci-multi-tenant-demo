"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SiwLayoutId } from "@/lib/siw-layouts";
import type { FeatureFlags, TenantRecord } from "@/lib/types";
import { getUseCase, type UseCaseId } from "@/lib/use-cases";

/**
 * Client-side tenant context.
 *
 * The tenant has a single demo app. Use case is the operator's
 * single dial — picking a use case writes the matching vertical,
 * brand, and content body in one shot. The auth integration is
 * picked separately via the variant toggle.
 *
 * State persists to localStorage with cross-tab sync so opening
 * the SIW in a new tab reflects the operator's latest edits
 * immediately. The org chrome stays in the neutral Okta theme;
 * theme switches are scoped to the app surface and the SIW.
 */

interface TenantContextValue {
  tenant: TenantRecord;
  setFeature: (key: keyof FeatureFlags, value: boolean) => void;
  setSiwLayout: (value: SiwLayoutId) => void;
  setUseCase: (useCase: UseCaseId) => void;
  setActiveVariant: (index: number) => void;
}

const TenantContext = createContext<TenantContextValue | null>(null);

const STORAGE_KEY = (orgId: string) => `okta-univ-app:tenant:${orgId}`;

export function TenantProvider({
  initial,
  children,
}: {
  initial: TenantRecord;
  children: React.ReactNode;
}) {
  const [tenant, setTenant] = useState<TenantRecord>(initial);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage once on mount. Persisted operator edits
  // (app, features, layout) override the server fallback, but the
  // connection identity (`live`, `orgDomain`) is server-authoritative —
  // a stale copy persisted before the live overlay existed must not
  // null it out, or the live org silently falls back to the mock path.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY(initial.orgId));
      if (raw) {
        const parsed = JSON.parse(raw) as TenantRecord;
        if (parsed && parsed.orgId === initial.orgId && parsed.app) {
          setTenant({
            ...parsed,
            orgDomain: initial.orgDomain,
            live: initial.live,
          });
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, [initial.orgId]);

  // Persist on change, but only after the initial hydration so we
  // don't clobber persisted state with the server fallback.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY(tenant.orgId),
        JSON.stringify(tenant),
      );
    } catch {
      /* ignore */
    }
  }, [tenant, hydrated]);

  // Cross-tab sync: when another tab persists a change, mirror it.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY(tenant.orgId)) return;
      if (!e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as TenantRecord;
        if (parsed && parsed.orgId === tenant.orgId) {
          setTenant({
            ...parsed,
            orgDomain: initial.orgDomain,
            live: initial.live,
          });
        }
      } catch {
        /* ignore */
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [tenant.orgId]);

  const setFeature = useCallback(
    (key: keyof FeatureFlags, value: boolean) => {
      setTenant((t) => ({ ...t, features: { ...t.features, [key]: value } }));
    },
    [],
  );

  const setSiwLayout = useCallback((value: SiwLayoutId) => {
    setTenant((t) => ({ ...t, siwLayout: value }));
  }, []);

  /**
   * Picks the use case and writes the vertical + brand it pairs
   * with. One dial, three coordinated changes.
   */
  const setUseCase = useCallback((useCaseId: UseCaseId) => {
    const uc = getUseCase(useCaseId);
    setTenant((t) => ({
      ...t,
      app: {
        ...t.app,
        useCase: useCaseId,
        vertical: uc.defaultVertical,
        brandId: uc.defaultBrandId,
      },
    }));
  }, []);

  const setActiveVariant = useCallback((index: number) => {
    setTenant((t) => ({
      ...t,
      app: {
        ...t.app,
        activeVariant: Math.max(
          0,
          Math.min(index, t.app.variants.length - 1),
        ),
      },
    }));
  }, []);

  const value = useMemo<TenantContextValue>(
    () => ({
      tenant,
      setFeature,
      setSiwLayout,
      setUseCase,
      setActiveVariant,
    }),
    [tenant, setFeature, setSiwLayout, setUseCase, setActiveVariant],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error("useTenant must be used inside TenantProvider");
  return ctx;
}
