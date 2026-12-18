import test from "node:test";
import assert from "node:assert/strict";
import { decideIdentityApproval } from "../../lib/governance/identity";

const manager = { role: "HUB_MANAGER", hubId: "hubA" };

test("a hub manager cannot approve or reject another hub's node", () => {
  for (const action of ["APPROVE", "REJECT"]) {
    const result = decideIdentityApproval(manager, { hubId: "hubB" }, action);
    assert.equal(result.ok, false);
    assert.equal(result.status, 403);
  }
});

test("approval by a hub manager binds an unbound node to that manager's hub", () => {
  assert.deepEqual(decideIdentityApproval(manager, { hubId: null }, "APPROVE", "hubA"), { ok: true, data: { status: "ACTIVE", hubId: "hubA" } });
});

test("an admin must name a hub for an unbound node and cannot rebind a bound one", () => {
  assert.equal((decideIdentityApproval({ role: "ANIMUS_ADMIN" }, { hubId: null }, "APPROVE") as any).status, 400);
  assert.deepEqual(decideIdentityApproval({ role: "ANIMUS_ADMIN" }, { hubId: null }, "APPROVE", "hubB"), { ok: true, data: { status: "ACTIVE", hubId: "hubB" } });
  assert.deepEqual(decideIdentityApproval({ role: "ANIMUS_ADMIN" }, { hubId: "hubA" }, "APPROVE", "hubB"), { ok: true, data: { status: "ACTIVE", hubId: "hubA" } });
});

test("unauthorized roles, missing identities, and invalid actions are refused", () => {
  assert.equal((decideIdentityApproval({ role: "DEVELOPER" }, { hubId: null }, "APPROVE") as any).status, 403);
  assert.equal((decideIdentityApproval(null, { hubId: null }, "APPROVE") as any).status, 403);
  assert.equal((decideIdentityApproval(manager, null, "APPROVE") as any).status, 404);
  assert.equal((decideIdentityApproval(manager, { hubId: null }, "OTHER") as any).status, 400);
});