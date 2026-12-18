import { eventLeaf } from "./replay";
import { merkleRoot } from "./hash";

export const EXPORT_LIMIT = 100;
export const DISCLAIMER = "Draft evidence mapping computed from telemetry events held by this Hub. It is not a compliance certification and has not been reviewed by counsel or any regulator.";

type Checkpoint = { article: string; title: string; match?: RegExp; citationStatus?: string };

const MAPPINGS: Record<string, { title: string; authority: string; statutes: Checkpoint[] }> = {
  EU_AI_ACT_2024: {
    title: "European Union Artificial Intelligence Act (Regulation EU 2024/1689)",
    authority: "European Commission / national market surveillance authorities",
    statutes: [
      { article: "Article 14", title: "Human oversight", match: /\bart(?:icle|\.)?\s*14\b/i },
      { article: "Article 50", title: "Transparency obligations", match: /\bart(?:icle|\.)?\s*50\b/i },
      { article: "Article 12", title: "Record-keeping", match: /\bart(?:icle|\.)?\s*12\b/i },
      { article: "Article 15", title: "Accuracy, robustness and cybersecurity", match: /\bart(?:icle|\.)?\s*15\b/i },
      { article: "Article 19", title: "Automatically generated logs (retention)", match: /\bart(?:icle|\.)?\s*19\b/i },
    ],
  },
  RBI_IN_2025: {
    title: "Reserve Bank of India: AI governance expectations (FREE-AI, 2025)",
    authority: "Reserve Bank of India",
    statutes: [
      { article: "Direction 4.1", title: "Model risk governance", citationStatus: "UNVERIFIED_PENDING_LEGAL_REVIEW" },
      { article: "Direction 6.2", title: "Telemetry audit trail and key management", citationStatus: "UNVERIFIED_PENDING_LEGAL_REVIEW" },
      { article: "Direction 8.3", title: "Sandboxed execution", citationStatus: "UNVERIFIED_PENDING_LEGAL_REVIEW" },
    ],
  },
  ISO_42001: {
    title: "ISO/IEC 42001:2023 AI management system",
    authority: "International Organization for Standardization",
    statutes: [
      { article: "Clause 6.1", title: "Actions to address risks and opportunities" },
      { article: "Clause 8.4", title: "AI system impact assessment" },
    ],
  },
};

function violationsOf(event: any): any[] {
  let raw = event.violationsJson;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return Array.isArray(raw) ? raw : raw ? [raw] : [];
}

const isCompliant = (event: any) => String(event.complianceVerdict ?? "").toUpperCase() === "COMPLIANT";

export function compileDialectPack(args: {
  dialect: string;
  events: any[];
  targetHubId?: string;
  compiledBy: { userId: string; role: string };
  now?: Date;
}) {
  const meta = MAPPINGS[args.dialect] ?? MAPPINGS.EU_AI_ACT_2024;
  const dialect = MAPPINGS[args.dialect] ? args.dialect : "EU_AI_ACT_2024";
  const events = [...args.events].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const violations = events.flatMap(violationsOf);
  const verdict = events.length === 0 ? "NO_EVIDENCE" : events.some((event) => !isCompliant(event)) ? "FINDINGS_PRESENT" : "NO_FINDINGS_IN_REVIEWED_EVENTS";

  const checkpoints = meta.statutes.map((statute) => {
    if (!statute.match) return { article: statute.article, title: statute.title, status: "NOT_ASSESSED", findings: null, citationStatus: statute.citationStatus };
    const findings = violations.filter((violation) => statute.match!.test(`${violation.statute ?? ""} ${violation.rule_id ?? ""}`)).length;
    const status = findings > 0 ? "FINDINGS_PRESENT" : events.length > 0 ? "NO_FINDINGS_OBSERVED" : "NO_EVIDENCE";
    return { article: statute.article, title: statute.title, status, findings, citationStatus: statute.citationStatus };
  });

  const root = merkleRoot(events.map(eventLeaf));
  return {
    dialectId: dialect,
    statuteTitle: meta.title,
    supervisoryAuthority: meta.authority,
    targetEntitySilo: args.targetHubId || "ALL_AUTHORIZED_SILOS",
    compiledBy: { userId: args.compiledBy.userId, role: args.compiledBy.role },
    timestampUtc: (args.now ?? new Date()).toISOString(),
    merkleIntegrityWitness: root ? `0x${root}` : null,
    merkleAlgorithm: "sha256 binary tree, leaf/node domain-separated, leaves sorted by event id",
    merkleLeafCount: events.length,
    statutoryCheckpoints: checkpoints,
    auditedEventNodesCount: events.length,
    truncated: events.length >= EXPORT_LIMIT,
    statutoryComplianceVerdict: verdict,
    disclaimer: DISCLAIMER,
  };
}

const EXPORT_ROLES = ["ANIMUS_ADMIN", "REGULATORY_AUDITOR", "CROSS_HUB_AUDITOR", "STANDARD_AUDITOR"];
const CROSS_HUB_ROLES = ["ANIMUS_ADMIN", "REGULATORY_AUDITOR", "CROSS_HUB_AUDITOR"];

export async function handleDialectExport(
  db: { telemetryEvent: { findMany(args: any): Promise<any[]> } },
  session: { id: string; role: string; hubId?: string } | null,
  body: { dialect?: string; hubId?: string },
  now = new Date(),
) {
  if (!session || !EXPORT_ROLES.includes(session.role)) {
    return { status: 403, body: { error: "Access Denied: auditor clearance required for dialect export." } };
  }
  if (session.role === "STANDARD_AUDITOR" && !session.hubId) {
    return { status: 403, body: { error: "Access Denied: standard auditor session has no assigned hub." } };
  }
  const targetHubId = CROSS_HUB_ROLES.includes(session.role) ? body.hubId || session.hubId : session.hubId;
  let events: any[];
  try {
    events = await db.telemetryEvent.findMany({ where: targetHubId ? { hubId: targetHubId } : {}, orderBy: { createdAt: "desc" }, take: EXPORT_LIMIT });
  } catch {
    return { status: 503, body: { error: "Evidence store unavailable; no export was produced." } };
  }
  const dialectPack = compileDialectPack({
    dialect: body.dialect || "EU_AI_ACT_2024",
    events,
    targetHubId,
    compiledBy: { userId: session.id, role: session.role },
    now,
  });
  return { status: 200, body: { dialectPack } };
}