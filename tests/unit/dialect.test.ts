import test from "node:test";
import assert from "node:assert/strict";
import { fakeDb } from "../helpers/fakeDb";
import { compileDialectPack, handleDialectExport } from "../../lib/governance/dialect";

const event = (id: string, verdict: string, violations: any[] = []) => ({ id, hubId: "hubA", projectName: "p", complianceVerdict: verdict, riskScore: 1, identityFingerprint: "fp", createdAt: new Date("2026-12-01T00:00:00Z"), violationsJson: JSON.stringify(violations) });
const base = { dialect: "EU_AI_ACT_2024", compiledBy: { userId: "u", role: "STANDARD_AUDITOR" } };

test("empty exports report NO_EVIDENCE, never certification", () => {
  const pack = compileDialectPack({ ...base, events: [] });
  assert.equal(pack.statutoryComplianceVerdict, "NO_EVIDENCE");
  assert.equal(pack.merkleIntegrityWitness, null);
  assert.ok(pack.statutoryCheckpoints.every((checkpoint) => checkpoint.status === "NO_EVIDENCE" || checkpoint.status === "NOT_ASSESSED"));
});

test("non-compliant events produce findings and article matching", () => {
  const pack = compileDialectPack({ ...base, events: [event("e1", "NON_COMPLIANT", [{ statute: "EU AI Act Art 14", rule_id: "AGT-001" }])] });
  assert.equal(pack.statutoryComplianceVerdict, "FINDINGS_PRESENT");
  const art14: any = pack.statutoryCheckpoints.find((checkpoint) => checkpoint.article === "Article 14");
  assert.equal(art14.status, "FINDINGS_PRESENT");
  assert.equal(art14.findings, 1);
});

test("compliant events do not produce a compliance certification", () => {
  const pack = compileDialectPack({ ...base, events: [event("e1", "COMPLIANT")] });
  assert.equal(pack.statutoryComplianceVerdict, "NO_FINDINGS_IN_REVIEWED_EVENTS");
  assert.ok(!JSON.stringify(pack).includes("CERTIFIED"));
  assert.match(pack.disclaimer, /not a compliance certification/);
});

test("Merkle witness is evidence-based and independent of ordering and export time", () => {
  const events = [event("e1", "COMPLIANT"), event("e2", "NON_COMPLIANT"), event("e3", "COMPLIANT")];
  const first = compileDialectPack({ ...base, events, now: new Date("2026-01-01") });
  const second = compileDialectPack({ ...base, events: [...events].reverse(), now: new Date("2027-01-01") });
  assert.equal(first.merkleIntegrityWitness, second.merkleIntegrityWitness);
  assert.notEqual(first.merkleIntegrityWitness, compileDialectPack({ ...base, events: events.map((item) => ({ ...item, complianceVerdict: "COMPLIANT" })) }).merkleIntegrityWitness);
});

test("unverified RBI citations are labeled", () => {
  const pack = compileDialectPack({ ...base, dialect: "RBI_IN_2025", events: [event("e1", "COMPLIANT")] });
  assert.ok(pack.statutoryCheckpoints.every((checkpoint: any) => checkpoint.status === "NOT_ASSESSED" && checkpoint.citationStatus === "UNVERIFIED_PENDING_LEGAL_REVIEW"));
});

test("evidence-store failures return 503 without creating a report", async () => {
  const db = fakeDb();
  db.telemetryEvent.findMany = async () => { throw new Error("down"); };
  const result: any = await handleDialectExport(db, { id: "u", role: "STANDARD_AUDITOR", hubId: "hubA" }, {});
  assert.equal(result.status, 503);
  assert.equal(result.body.dialectPack, undefined);
});

test("standard auditors cannot select another hub", async () => {
  const db = fakeDb({ telemetryEvent: [event("e1", "COMPLIANT"), { ...event("e2", "NON_COMPLIANT"), hubId: "hubB" }] });
  const result: any = await handleDialectExport(db, { id: "u", role: "STANDARD_AUDITOR", hubId: "hubA" }, { hubId: "hubB" });
  assert.equal(result.body.dialectPack.targetEntitySilo, "hubA");
  assert.equal(result.body.dialectPack.auditedEventNodesCount, 1);
});

test("a standard auditor without a hub cannot export all hubs", async () => {
  const db = fakeDb({ telemetryEvent: [event("e1", "COMPLIANT"), { ...event("e2", "COMPLIANT"), hubId: "hubB" }] });
  const result = await handleDialectExport(db, { id: "u", role: "STANDARD_AUDITOR" }, {});
  assert.equal(result.status, 403);
  assert.equal(db.telemetryEvent.rows.length, 2);
});