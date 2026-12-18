import { canonicalJson, sha256 } from "./hash";

export type ReplaySession = { id: string; role: string; hubId?: string };

const REPLAY_ROLES = new Set(["STANDARD_AUDITOR", "CROSS_HUB_AUDITOR", "REGULATORY_AUDITOR"]);
const DENIED = "Access Denied: no approved, unexpired access permit covers this replay.";

export interface ReplayDb {
  telemetryEvent: { findUnique(args: any): Promise<any | null> };
  governanceAccessRequest: { findFirst(args: any): Promise<any | null> };
  replayAccessLog: { create(args: any): Promise<any> };
}

export function eventLeaf(event: any): string {
  let violations: unknown = event.violationsJson;
  try {
    if (typeof violations === "string") violations = JSON.parse(violations);
  } catch {
    // Keep malformed stored JSON in the integrity witness.
  }
  return canonicalJson({
    id: event.id,
    hubId: event.hubId,
    projectName: event.projectName,
    complianceVerdict: event.complianceVerdict,
    riskScore: event.riskScore,
    identityFingerprint: event.identityFingerprint,
    createdAt: event.createdAt instanceof Date ? event.createdAt.toISOString() : event.createdAt,
    violations,
  });
}

export function sanitizeEvent(event: any) {
  let raw: unknown = event.violationsJson;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = [];
    }
  }
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return {
    id: event.id,
    siloId: event.hubId,
    hubId: event.hubId,
    projectName: event.projectName,
    riskScore: event.riskScore,
    identityFingerprint: event.identityFingerprint,
    createdAt: event.createdAt,
    timeline: list.map((violation: any) => ({
      rule_id: violation.rule_id || "RULE-UNKNOWN",
      statute: violation.statute || "Statutory Compliance Invariant",
      severity: violation.severity || "HIGH",
      summary: violation.summary || violation.message || "Manual verification required.",
      docs_url: `https://animuslab.dev/rules/${violation.rule_id || "EU-AI-ACT"}`,
    })),
  };
}

export async function handleReplay(db: ReplayDb, session: ReplaySession | null, eventId: string | null, now = new Date()) {
  if (!session || !REPLAY_ROLES.has(session.role)) {
    return { status: 403, body: { error: "Access Denied: auditor clearance required for gated replay." } };
  }
  if (!eventId) return { status: 400, body: { error: "Mandatory audit target event id required" } };

  const event = await db.telemetryEvent.findUnique({ where: { id: eventId } });
  if (!event) return { status: 403, body: { error: DENIED } };
  if (session.role === "STANDARD_AUDITOR" && session.hubId !== event.hubId) {
    return { status: 403, body: { error: DENIED } };
  }

  const permit = await db.governanceAccessRequest.findFirst({
    where: {
      requesterId: session.id,
      targetHubId: event.hubId,
      status: "APPROVED",
      requestedCapability: "can_replay",
      approverId: { not: null },
      expiresAt: { gt: now },
    },
    orderBy: { createdAt: "desc" },
  });
  if (!permit || !permit.approverId || permit.approverId === permit.requesterId) {
    return { status: 403, body: { error: DENIED } };
  }

  try {
    await db.replayAccessLog.create({
      data: { requestId: permit.id, accessedBy: session.id, chainHash: sha256(eventLeaf(event)) },
    });
  } catch {
    return { status: 503, body: { error: "Replay refused: the access could not be logged." } };
  }
  return { status: 200, body: { replay: sanitizeEvent(event) } };
}