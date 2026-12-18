import test from "node:test";
import assert from "node:assert/strict";
import { fakeDb } from "../helpers/fakeDb";
import { handleReplay } from "../../lib/governance/replay";

const NOW = new Date("2026-12-08T12:00:00Z");
const later = new Date("2026-12-09T12:00:00Z");
const earlier = new Date("2026-12-07T12:00:00Z");
const event = (id: string, hubId: string) => ({ id, hubId, projectName: `${hubId}-proj`, complianceVerdict: "NON_COMPLIANT", riskScore: 7, identityFingerprint: "fp", createdAt: earlier, violationsJson: JSON.stringify([{ rule_id: "SEC-002", file: "/home/dev/secret.py", line: 12, summary: "leak" }]) });
const permit = (over: any = {}) => ({ id: "REQ-1", requesterId: "aud", targetHubId: "hubB", status: "APPROVED", requestedCapability: "can_replay", approverId: "mgrB", expiresAt: later, createdAt: earlier, ...over });
const auditor = { id: "aud", role: "REGULATORY_AUDITOR", hubId: "hubA" };

test("a standard auditor cannot replay another hub's event without a permit", async () => {
  const db = fakeDb({ telemetryEvent: [event("e1", "hubB")] });
  const result = await handleReplay(db, { id: "aud", role: "STANDARD_AUDITOR", hubId: "hubA" }, "e1", NOW);
  assert.equal(result.status, 403);
  assert.equal(db.replayAccessLog.rows.length, 0);
});

test("approved replay is logged before returning a redacted event", async () => {
  const db = fakeDb({ telemetryEvent: [event("e1", "hubB")], governanceAccessRequest: [permit()] });
  const result: any = await handleReplay(db, auditor, "e1", NOW);
  assert.equal(result.status, 200);
  assert.equal(db.replayAccessLog.rows.length, 1);
  assert.match(db.replayAccessLog.rows[0].chainHash, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(result.body).includes("secret.py"));
});

for (const [name, override] of [
  ["expired", { expiresAt: earlier }],
  ["without expiry", { expiresAt: null }],
  ["pending", { status: "PENDING" }],
  ["for another hub", { targetHubId: "hubC" }],
  ["for another requester", { requesterId: "other" }],
  ["without approver", { approverId: null }],
  ["self-approved", { approverId: "aud" }],
  ["with another capability", { requestedCapability: "can_view" }],
] as const) {
  test(`a ${name} permit does not allow replay`, async () => {
    const db = fakeDb({ telemetryEvent: [event("e1", "hubB")], governanceAccessRequest: [permit(override)] });
    const result = await handleReplay(db, auditor, "e1", NOW);
    assert.equal(result.status, 403);
    assert.equal(db.replayAccessLog.rows.length, 0);
  });
}

test("missing and forbidden events return the same response", async () => {
  const missing: any = await handleReplay(fakeDb(), auditor, "missing", NOW);
  const forbidden: any = await handleReplay(fakeDb({ telemetryEvent: [event("e1", "hubB")] }), auditor, "e1", NOW);
  assert.deepEqual(missing, forbidden);
});

test("replay is refused if the access log cannot be written", async () => {
  const db = fakeDb({ telemetryEvent: [event("e1", "hubB")], governanceAccessRequest: [permit()] });
  db.replayAccessLog.create = async () => { throw new Error("unavailable"); };
  const result: any = await handleReplay(db, auditor, "e1", NOW);
  assert.equal(result.status, 503);
  assert.equal(result.body.replay, undefined);
});