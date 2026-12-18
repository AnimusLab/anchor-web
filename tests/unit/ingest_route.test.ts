import test, { before } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { readFileSync } from "fs";
import { fakeDb } from "../helpers/fakeDb";

const chain = JSON.parse(readFileSync(new URL("../fixtures/dac_chain.json", import.meta.url), "utf-8")).payloads as any[];
const key = (value: string) => `anc_live_${value.repeat(40).slice(0, 40)}`;
const apiKey = (token: string, scope = "INGEST_ONLY") => ({ keyHash: crypto.createHash("sha256").update(token).digest("hex"), isActive: true, expiresAt: null, hubId: "hubA", scope, keyPrefix: token.slice(0, 16) });
let POST: (request: Request) => Promise<Response>;
let db: any;

before(async () => {
  db = fakeDb({ apiKey: [apiKey(key("a")), apiKey(key("b"), "READ_ONLY")] });
  (globalThis as any).prisma = db;
  ({ POST } = await import("../../app/api/v1/ingest/route"));
});

const send = (body: any, token = key("a")) => POST(new Request("http://x/api/v1/ingest", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) }));

test("Python-generated DAC entries verify and store in chain order", async () => {
  for (const item of chain) {
    const response = await send(item);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.status, "INGESTED");
    assert.equal(body.chain_hash_verified, true);
    assert.equal(body.signature_verified, false);
  }
  assert.equal(db.ledgerEntry.rows.length, 3);
  assert.equal(db.ledgerEntry.rows[1].parentEntryId, db.ledgerEntry.rows[0].id);
});

test("resending an entry is idempotent", async () => {
  assert.equal((await (await send(chain[1])).json()).status, "ALREADY_INGESTED");
  assert.equal(db.ledgerEntry.rows.length, 3);
});

test("a forged hash and edited body are rejected", async () => {
  const forged = await send({ ...chain[0], chain_hash: `${"0".repeat(63)}1` });
  assert.equal(forged.status, 400);
  const edited = await send({ ...chain[0], canonical_body: chain[0].canonical_body.replace("COMPLIANT", "XOMPLIANT") });
  assert.equal(edited.status, 400);
});

test("an entry that skips the stored chain is rejected", async () => {
  const fresh = fakeDb();
  const { handleIngest } = await import("../../lib/governance/ingest");
  const result: any = await handleIngest(fresh, "hubA", chain[2]);
  assert.equal(result.status, 409);
  assert.equal(result.body.error, "CHAIN_BREAK");
  assert.equal(fresh.ledgerEntry.rows.length, 0);
});

test("the old payload shape and keys without ingest scope are refused", async () => {
  assert.equal((await send({ project: "p", payload: { a: 1 }, chain_hash: "invalid" })).status, 400);
  assert.equal((await send(chain[0], key("b"))).status, 403);
});