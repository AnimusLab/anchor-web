import test, { before } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { fakeDb } from "../helpers/fakeDb";

const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
const identity = (over: any = {}) => ({ status: "ACTIVE", publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(), publicKeyFingerprint: "fp1", hubId: "hubA", ...over });
let POST: (request: Request) => Promise<Response>;

before(async () => {
  (globalThis as any).prisma = fakeDb({ governanceIdentity: [identity(), identity({ publicKeyFingerprint: "fp-unbound", hubId: null })] });
  ({ POST } = await import("../../app/api/v1/telemetry/event/route"));
});

const iso = (offsetSec = 0) => new Date(Date.now() + offsetSec * 1000).toISOString();
function signed(over: any = {}, headers: any = {}) {
  const payload = { event_id: `evt_${Math.random().toString(36).slice(2)}`, silo_id: "hubZ", project_name: "p", identity_fingerprint: "fp1", compliance_verdict: "COMPLIANT", risk_score: 0, violations: [], timestamp: iso(), ...over };
  const raw = JSON.stringify(payload);
  const signature = crypto.sign(null, Buffer.from(raw), privateKey).toString("base64");
  return { payload, raw, request: (body = raw) => new Request("http://x/api/v1/telemetry/event", { method: "POST", headers: { "x-anchor-signature": signature, ...headers }, body }) };
}

test("a fresh signed packet is stored in the identity's hub, not the hub it names", async () => {
  const packet = signed();
  const response = await POST(packet.request());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).hub_id, "hubA");
});

test("duplicate event IDs are rejected", async () => {
  const packet = signed();
  assert.equal((await POST(packet.request())).status, 200);
  assert.equal((await POST(packet.request())).status, 409);
});

test("stale, future, and missing timestamps are rejected", async () => {
  assert.equal((await POST(signed({ timestamp: "2020-01-01T00:00:00Z" }, { "x-anchor-timestamp": iso() }).request())).status, 401);
  assert.equal((await POST(signed({ timestamp: iso(3600) }).request())).status, 401);
  assert.equal((await POST(signed({ timestamp: undefined }).request())).status, 401);
  assert.equal((await POST(signed({ timestamp: "tomorrow" }).request())).status, 401);
});

test("event_id is required so a resend cannot get a new generated identity", async () => {
  assert.equal((await POST(signed({ event_id: undefined }).request())).status, 400);
});

test("editing the signed timestamp invalidates the signature", async () => {
  const packet = signed({ timestamp: iso(-3600) });
  const edited = packet.raw.replace(packet.payload.timestamp, iso());
  assert.equal((await POST(packet.request(edited))).status, 401);
});

test("unbound and unknown identities cannot write telemetry", async () => {
  assert.equal((await POST(signed({ identity_fingerprint: "fp-unbound" }).request())).status, 403);
  assert.equal((await POST(signed({ identity_fingerprint: "missing" }).request())).status, 401);
});