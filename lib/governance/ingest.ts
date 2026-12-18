import { GENESIS_HASH, HEX64, sha256 } from "./hash";

export interface IngestDb {
  $transaction<T>(fn: (tx: any) => Promise<T>): Promise<T>;
}

const ENTITY_TYPES = new Set(["AI_AGENT", "CODEBASE", "GATEWAY", "MESH_NODE"]);

export async function handleIngest(db: IngestDb, hubId: string, body: any) {
  const { project, entity_type = "AI_AGENT", canonical_body, chain_hash, signature } = body ?? {};
  if (typeof project !== "string" || !project.trim() || typeof canonical_body !== "string" || typeof chain_hash !== "string") {
    return { status: 400, body: { error: "BAD_REQUEST", message: "Required: project, canonical_body and chain_hash." } };
  }
  if (!HEX64.test(chain_hash) || sha256(canonical_body) !== chain_hash) {
    return { status: 400, body: { error: "CHAIN_HASH_MISMATCH", message: "sha256(canonical_body) does not equal chain_hash." } };
  }
  let entry: any;
  try {
    entry = JSON.parse(canonical_body);
  } catch {
    return { status: 400, body: { error: "BAD_REQUEST", message: "canonical_body is not valid JSON." } };
  }
  if (!entry || typeof entry !== "object" || Array.isArray(entry) || typeof entry.schema !== "string" || !entry.schema.startsWith("anchor-dac/") || !HEX64.test(entry.prev_hash ?? "")) {
    return { status: 400, body: { error: "BAD_REQUEST", message: "canonical_body is not an anchor-dac entry with a prev_hash." } };
  }
  if (!ENTITY_TYPES.has(entity_type)) {
    return { status: 400, body: { error: "BAD_REQUEST", message: "Unknown entity_type." } };
  }
  const projectName = project.trim();

  return db.$transaction(async (tx: any) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`${hubId}:${projectName}`}))`;

    const existing = await tx.ledgerEntry.findFirst({ where: { hubId, projectName, chainHash: chain_hash } });
    if (existing) {
      return { status: 200, body: { status: "ALREADY_INGESTED", record_id: existing.id, hub_id: hubId, chain_hash_verified: true, signature_verified: false } };
    }
    const last = await tx.ledgerEntry.findFirst({ where: { hubId, projectName }, orderBy: { timestamp: "desc" } });
    const expectedPrev = last ? last.chainHash : GENESIS_HASH;
    if (entry.prev_hash !== expectedPrev) {
      return { status: 409, body: { error: "CHAIN_BREAK", message: "prev_hash does not match the last stored entry for this project.", expected_prev_hash: expectedPrev } };
    }
    const stored = await tx.ledgerEntry.create({
      data: {
        hubId,
        projectName,
        entityType: entity_type,
        payload: entry,
        chainHash: chain_hash,
        type: "dac_entry",
        signature: typeof signature === "string" ? signature : null,
        parentEntryId: last ? last.id : null,
      },
    });
    return {
      status: 200,
      body: { status: "INGESTED", record_id: stored.id, hub_id: hubId, chain_hash_verified: true, signature_verified: false, timestamp: stored.timestamp.toISOString() },
    };
  });
}