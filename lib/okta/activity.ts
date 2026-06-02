import "server-only";
import type { ApiActivityEntry } from "../types";

/**
 * Server-side, in-process API activity log.
 *
 * The OIDC login routes and the Management API client append real
 * request/response records here so the live org's API Activity panel
 * shows actual Okta traffic (token acquisition, brand PUTs, code
 * exchange) instead of the canned mock entries. Bounded per-org so a
 * long-running demo never grows unbounded.
 */

const MAX_ENTRIES = 50;

/**
 * Persist the log on globalThis. Next.js bundles each route handler
 * separately, so a plain module-level `const log = new Map()` can be
 * duplicated per route bundle (and reset on HMR) — the push route would
 * write to one instance while the activity route reads an empty other.
 * A globalThis singleton is shared across every route in the process.
 */
interface ActivityStore {
  log: Map<string, ApiActivityEntry[]>;
  seq: number;
}
const g = globalThis as unknown as { __oktaActivity?: ActivityStore };
const store: ActivityStore = (g.__oktaActivity ??= { log: new Map(), seq: 0 });
const log = store.log;

function nextId(): string {
  store.seq += 1;
  return `live_${Date.now().toString(36)}_${store.seq.toString(36)}`;
}

export interface RecordInput {
  source: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  summary: string;
  scopes?: string[];
  tokenSource?: "cached" | "fresh";
  curl: string;
}

export function recordActivity(orgId: string, input: RecordInput): void {
  const entry: ApiActivityEntry = {
    id: nextId(),
    timestamp: new Date().toISOString(),
    ...input,
  };
  const list = log.get(orgId) ?? [];
  // Newest first; cap length.
  list.unshift(entry);
  if (list.length > MAX_ENTRIES) list.length = MAX_ENTRIES;
  log.set(orgId, list);
}

export function getActivity(orgId: string): ApiActivityEntry[] {
  return log.get(orgId) ?? [];
}
