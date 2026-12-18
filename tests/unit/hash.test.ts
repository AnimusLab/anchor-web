import test from "node:test";
import assert from "node:assert/strict";
import { canonicalJson, merkleRoot } from "../../lib/governance/hash";

test("canonicalJson ignores key order recursively", () => {
  assert.equal(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: null } }), canonicalJson({ a: { c: null, d: [2, { y: 2, z: 1 }] }, b: 1 }));
});

test("merkleRoot is empty for no leaves and changes when a leaf changes", () => {
  assert.equal(merkleRoot([]), null);
  const leaves = ["a", "b", "c", "d", "e"];
  const root = merkleRoot(leaves)!;
  assert.match(root, /^[0-9a-f]{64}$/);
  for (let index = 0; index < leaves.length; index += 1) {
    const changed = [...leaves];
    changed[index] = "x";
    assert.notEqual(merkleRoot(changed), root);
  }
});