/**
 * Story moderation (admin approve / hide / delete).
 *
 * There is no backend database yet, so decisions are kept as an overlay
 * in the admin's own browser (localStorage, see useModeration) and
 * applied site-wide on that device. This module is the pure core:
 * a future backend (Supabase / Vercel KV) can persist the same
 * `ModerationState` shape and replace only the storage hook.
 *
 * Default: every current story is approved. A story can be added to
 * PENDING_BY_DEFAULT when it is published so it stays invisible until
 * the admin approves it in /admin.
 */
export type ModerationStatus = "approved" | "pending" | "hidden" | "deleted";

export const MODERATION_STATUSES: ModerationStatus[] = [
  "approved",
  "pending",
  "hidden",
  "deleted",
];

/** Keyed by `own:<slug>` for our stories, `partner:<slug>` for partner books. */
export type ModerationState = Record<string, ModerationStatus>;

/** Stories that must be approved in /admin before anyone sees them. */
export const PENDING_BY_DEFAULT: ReadonlySet<string> = new Set<string>([]);

export function ownKey(slug: string): string {
  return `own:${slug}`;
}

export function partnerKey(slug: string): string {
  return `partner:${slug}`;
}

export function statusOf(state: ModerationState, key: string): ModerationStatus {
  return state[key] ?? (PENDING_BY_DEFAULT.has(key) ? "pending" : "approved");
}

/**
 * Visible to a regular visitor only when approved. A signed-in admin
 * may preview pending/hidden stories (to approve them), but deleted
 * stories are gone for everyone until restored in /admin.
 */
export function isVisible(
  state: ModerationState,
  key: string,
  isAdmin = false,
): boolean {
  const status = statusOf(state, key);
  if (status === "approved") return true;
  if (status === "deleted") return false;
  return isAdmin;
}

/** Immutable update; approving a default-approved story clears the entry. */
export function withStatus(
  state: ModerationState,
  key: string,
  status: ModerationStatus,
): ModerationState {
  const next = { ...state };
  const fallback = PENDING_BY_DEFAULT.has(key) ? "pending" : "approved";
  if (status === fallback) delete next[key];
  else next[key] = status;
  return next;
}

export function parseModerationState(raw: string | null): ModerationState {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const state: ModerationState = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (
        (key.startsWith("own:") || key.startsWith("partner:")) &&
        (MODERATION_STATUSES as string[]).includes(value as string)
      ) {
        state[key] = value as ModerationStatus;
      }
    }
    return state;
  } catch {
    return {};
  }
}

export function countByStatus(
  state: ModerationState,
  keys: string[],
): Record<ModerationStatus, number> {
  const counts: Record<ModerationStatus, number> = {
    approved: 0,
    pending: 0,
    hidden: 0,
    deleted: 0,
  };
  for (const key of keys) counts[statusOf(state, key)] += 1;
  return counts;
}
