export const DEFAULT_SKEW_SEC = 300;

export function maxSkewSec(env: Record<string, string | undefined> = process.env): number {
  const value = Number(env.MAX_TELEMETRY_CLOCK_SKEW_SEC);
  return Number.isFinite(value) && value >= 1 && value <= 3600 ? value : DEFAULT_SKEW_SEC;
}

export function checkFreshness(timestamp: unknown, nowMs: number, skewSec: number): { ok: true } | { ok: false; reason: string } {
  if (typeof timestamp !== "string" || !timestamp) return { ok: false, reason: "timestamp is required in the signed payload" };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp)) {
    return { ok: false, reason: "timestamp is not a valid ISO-8601 time" };
  }
  const parsed = Date.parse(timestamp);
  if (!Number.isFinite(parsed)) return { ok: false, reason: "timestamp is not a valid ISO-8601 time" };
  if (Math.abs(nowMs - parsed) > skewSec * 1000) return { ok: false, reason: `timestamp is outside the allowed ${skewSec}s window` };
  return { ok: true };
}

export type IdentityRow = { status: string; publicKeyPem?: string | null; publicKeyFingerprint: string; hubId?: string | null };

export function resolveSignedHub(identity: IdentityRow | null): { ok: true; hubId: string } | { ok: false; status: number; error: string } {
  if (!identity || identity.status !== "ACTIVE" || !identity.publicKeyPem) {
    return { ok: false, status: 401, error: "Unknown or inactive node identity." };
  }
  if (!identity.hubId) {
    return { ok: false, status: 403, error: "Node identity is not bound to a hub. A Hub Manager must approve it first." };
  }
  return { ok: true, hubId: identity.hubId };
}