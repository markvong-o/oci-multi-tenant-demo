"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Org Discovery form. Accepts a domain, slug, or full URL and
 * normalizes to a slug used as `/:org_id`. The first request
 * for an unknown org auto-creates its tenant record on the
 * server side (see `lib/mock-tenant.ts`).
 */
export function OrgDiscoveryForm() {
  const router = useRouter();
  const [value, setValue] = useState("acme");
  const [busy, setBusy] = useState(false);

  function normalize(input: string): string {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed) return "";
    // Strip protocol, then take the leftmost label.
    const cleaned = trimmed
      .replace(/^https?:\/\//, "")
      .replace(/\/.*/, "")
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return cleaned.split(".")[0] || "demo";
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const slug = normalize(value);
    if (!slug) return;
    setBusy(true);
    router.push(`/${slug}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="surface w-full max-w-xl p-2 flex items-center gap-2"
    >
      <span className="pl-3 pr-1 text-sm" style={{ color: "var(--vertical-muted)" }}>
        https://
      </span>
      <input
        type="text"
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="your-org.oktapreview.com"
        className="flex-1 bg-transparent outline-none text-base py-2"
        style={{ color: "var(--vertical-fg)" }}
      />
      <Button type="submit" disabled={busy}>
        {busy ? "Probing..." : "Discover org →"}
      </Button>
    </form>
  );
}
