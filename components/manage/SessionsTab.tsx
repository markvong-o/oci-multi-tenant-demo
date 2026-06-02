"use client";

import { useState } from "react";
import { useAuth } from "../AuthProvider";
import { mockSessions } from "@/lib/mock-tenant";
import type { SessionEntry } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Active sessions tab — the money shot for ITP / Universal Logout.
 *
 * Shows live sessions across all apps with per-row revoke and a
 * global "Universal Logout" button. The PRD describes a < 3s
 * propagation cascade; this scaffold simulates the cascade in
 * the timeline panel on the right.
 */
export function SessionsTab() {
  const { signOut } = useAuth();
  const [sessions, setSessions] = useState<SessionEntry[]>(mockSessions());
  const [events, setEvents] = useState<
    { id: string; ts: string; line: string }[]
  >([]);

  function pushEvent(line: string) {
    const ts = new Date().toISOString().slice(11, 23);
    setEvents((prev) =>
      [{ id: crypto.randomUUID(), ts, line }, ...prev].slice(0, 30),
    );
  }

  function revoke(id: string) {
    const s = sessions.find((x) => x.id === id);
    if (!s) return;
    pushEvent(`session.revoked  ${s.user} → ${s.app}`);
    setSessions((prev) => prev.filter((x) => x.id !== id));
  }

  function universalLogout() {
    pushEvent("ITP signal received → triggering Universal Logout");
    sessions.forEach((s, i) => {
      setTimeout(() => {
        pushEvent(`token.revoked     ${s.user} @ ${s.app}`);
      }, 300 + i * 220);
    });
    setTimeout(() => {
      pushEvent("idp.session.revoked  Okta IdP session terminated");
      setSessions([]);
      // Cascade into the in-browser mock session so demo apps
      // immediately drop back to the AuthGate splash.
      signOut();
    }, 300 + sessions.length * 220);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="p-5 lg:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium">Active sessions</h3>
          <Button
            onClick={universalLogout}
            variant="accent"
            size="sm"
            disabled={sessions.length === 0}
          >
            Trigger Universal Logout
          </Button>
        </div>
        {sessions.length === 0 ? (
          <p
            className="text-sm py-6 text-center"
            style={{ color: "var(--vertical-muted)" }}
          >
            All sessions revoked. Sign back in from any app to repopulate.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs" style={{ color: "var(--vertical-muted)" }}>
              <tr>
                <th className="text-left font-normal py-2">User</th>
                <th className="text-left font-normal py-2">App</th>
                <th className="text-left font-normal py-2">Protocol</th>
                <th className="text-left font-normal py-2">Factors</th>
                <th className="text-right font-normal py-2"></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr
                  key={s.id}
                  style={{ borderTop: "1px solid var(--vertical-border)" }}
                >
                  <td className="py-2.5">
                    {s.user}
                    <div
                      className="text-xs font-mono"
                      style={{ color: "var(--vertical-muted)" }}
                    >
                      {s.id} · {s.ip}
                    </div>
                  </td>
                  <td className="py-2.5">{s.app}</td>
                  <td className="py-2.5 font-mono text-xs">{s.protocol}</td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {s.factors.map((f) => (
                        <Badge key={f} variant="outline">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 text-right">
                    <Button
                      onClick={() => revoke(s.id)}
                      variant="ghost"
                      size="sm"
                    >
                      Revoke
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="font-medium mb-1">SLO event timeline</h3>
        <p
          className="text-xs mb-3"
          style={{ color: "var(--vertical-muted)" }}
        >
          Real-time emission as sessions are revoked across apps.
        </p>
        <div
          className="code-block"
          style={{ minHeight: 220, maxHeight: 360 }}
        >
          {events.length === 0
            ? "// no events yet — revoke a session or trigger Universal Logout"
            : events
                .map((e) => `${e.ts}  ${e.line}`)
                .join("\n")}
        </div>
      </Card>
    </div>
  );
}
