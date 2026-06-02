"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mockApiActivity } from "@/lib/mock-tenant";
import type { ApiActivityEntry } from "@/lib/types";
import { useTenant } from "./TenantProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Live API Activity panel.
 *
 * Demonstrates the PRD's "Live API Activity & Observability"
 * tooling: a slide-up drawer surfacing every Okta API call with
 * full context — token acquisition, HTTP method/URL, status,
 * timing, and a copyable cURL replay. Doubles as a learning
 * resource during training sessions.
 */
export function ApiActivityPanel() {
  const pathname = usePathname();
  const { tenant } = useTenant();
  const isLive = !!tenant.live;
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [liveEntries, setLiveEntries] = useState<ApiActivityEntry[]>([]);

  // Live orgs surface real Okta traffic recorded server-side; mock orgs
  // keep the canned narrative. Poll while the drawer is open so a push
  // or login shows up without a manual refresh.
  useEffect(() => {
    if (!isLive) return;
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/${tenant.orgId}/api/activity`, { cache: "no-store" });
        const data = (await res.json()) as { entries: ApiActivityEntry[] };
        if (!cancelled) setLiveEntries(data.entries ?? []);
      } catch {
        /* keep last-known entries */
      }
    }
    load();
    if (!open) return;
    const t = setInterval(load, 4000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [isLive, open, tenant.orgId]);

  const entries = isLive ? liveEntries : mockApiActivity();
  const selected = entries.find((e) => e.id === selectedId) ?? entries[0];

  // Hide the in-app observability drawer while on the simulated
  // hosted SIW. Real Okta would never show your app's chrome on
  // its login page.
  if (pathname.includes("/signin")) return null;

  return (
    <>
      <Button
        onClick={() => setOpen((v) => !v)}
        variant="subtle"
        size="default"
        className="fixed bottom-4 right-4 z-50 shadow-lg"
        style={{ borderColor: "var(--vertical-accent)" }}
      >
        <span
          aria-hidden
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: "var(--vertical-accent)",
            boxShadow: "0 0 0 4px color-mix(in oklab, var(--vertical-accent) 25%, transparent)",
          }}
        />
        API Activity
        <span
          className="kbd ml-2"
          style={{ fontSize: "0.625rem" }}
          aria-hidden
        >
          {entries.length}
        </span>
      </Button>

      <div
        className="fixed inset-x-0 bottom-0 z-40 transition-transform"
        style={{
          transform: open ? "translateY(0)" : "translateY(100%)",
          maxHeight: "70vh",
        }}
      >
        <div
          className="mx-auto max-w-[1400px] surface-strong rounded-t-2xl rounded-b-none border-b-0 shadow-2xl flex flex-col"
          style={{ height: "60vh" }}
        >
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{ borderBottom: "1px solid var(--vertical-border)" }}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Live API activity</span>
              <Badge>JSONL · per-org</Badge>
            </div>
            <Button
              onClick={() => setOpen(false)}
              variant="ghost"
              size="sm"
            >
              Close
            </Button>
          </div>
          <div className="flex-1 grid grid-cols-12 min-h-0">
            <ul
              className="col-span-5 overflow-y-auto"
              style={{ borderRight: "1px solid var(--vertical-border)" }}
            >
              {entries.length === 0 && (
                <li
                  className="px-4 py-6 text-xs"
                  style={{ color: "var(--vertical-muted)" }}
                >
                  No API activity yet. Push branding or sign in to generate real Okta calls.
                </li>
              )}
              {entries.map((entry) => {
                const active = entry.id === selected?.id;
                return (
                  <li key={entry.id}>
                    <button
                      onClick={() => setSelectedId(entry.id)}
                      className="w-full text-left px-4 py-3 transition"
                      style={{
                        backgroundColor: active
                          ? "color-mix(in oklab, var(--vertical-accent) 12%, transparent)"
                          : "transparent",
                        borderBottom: "1px solid var(--vertical-border)",
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono">
                          <span style={{ color: "var(--vertical-accent)" }}>
                            {entry.method}
                          </span>{" "}
                          {entry.url}
                        </span>
                        <span
                          className="text-xs"
                          style={{ color: "var(--vertical-muted)" }}
                        >
                          {entry.durationMs}ms
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge>{entry.source}</Badge>
                        <Badge
                          variant={entry.status < 300 ? "success" : "warning"}
                        >
                          {entry.status}
                        </Badge>
                        {entry.tokenSource && (
                          <Badge>token: {entry.tokenSource}</Badge>
                        )}
                      </div>
                      <div
                        className="mt-1 text-xs truncate"
                        style={{ color: "var(--vertical-muted)" }}
                      >
                        {entry.summary}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="col-span-7 p-5 overflow-y-auto">
              {selected ? (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium">{selected.summary}</h3>
                    <span
                      className="text-xs font-mono"
                      style={{ color: "var(--vertical-muted)" }}
                    >
                      {selected.timestamp}
                    </span>
                  </div>
                  {selected.scopes && (
                    <div className="mb-3 flex flex-wrap gap-1">
                      {selected.scopes.map((s) => (
                        <Badge key={s} variant="outline">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <p
                    className="text-xs uppercase tracking-widest mb-2"
                    style={{ color: "var(--vertical-muted)" }}
                  >
                    cURL replay
                  </p>
                  <pre className="code-block">{selected.curl}</pre>
                </>
              ) : (
                <p className="text-xs" style={{ color: "var(--vertical-muted)" }}>
                  Select a call to inspect its request, scopes, and cURL replay.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
