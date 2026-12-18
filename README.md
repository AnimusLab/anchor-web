# Anchor Web

The official web interface for Anchor.

## Capabilities

✓ **Public Marketing Site**: `animuslab.dev`  
✓ **Enterprise Governance Hub**: `hub.animuslab.dev`  
✓ **Regulatory Oversight Portal**: `oversight.animuslab.dev`  
✓ **AnimusLab Admin Portal**: `admin.animuslab.dev`  
✓ **Ingestion API**: `POST /api/v1/ingest`  

## System Boundaries

**Contains:**
- Web interfaces for Enterprise Teams & Regulatory Auditors
- Dual API Key ingestion endpoint (`ak_live_...` / `ak_test_...`)
- Decision Audit Chain (DAC) ingestion: the Hub re-hashes each entry, checks it extends the stored chain for that project, and stores it. It does not verify the spoke's HMAC signature (it does not hold the key).
- Draft evidence mapping per regulator dialect (EU AI Act, RBI FREE-AI, ISO 42001), computed from stored telemetry events. It is not a compliance certification.

**Does NOT contain:**
- Anchor CLI runtime
- Python drift engine
- Raw evidence files (these remain strictly on customer infrastructure)

---

## Architectural Principles

1. **Hybrid Data Sovereignty**: Raw inference logs and code evidence stay on premises. The Hub receives tamper-evident decision metadata hashes.
2. **Hardened Auditor Wall**: Database query wall enforces `WHERE entity_type = 'ai_agent'` across all auditor routes. Regulatory auditors never see codebase audit records.
3. **P2P Telemetry Stream & AnimusLab Relay**: Real-time telemetry streams via P2P. Government Auditor requests for forensic access are relayed through AnimusLab to Hub Managers for explicit approval.

---

## Implementation status

Built and covered by `npm test` (handler-level tests with a fake database):
- Gated replay requires an approved, unexpired permit for the event's hub, approved by someone else; permitted replay is logged before data is returned.
- `POST /api/v1/ingest` accepts `{ project, entity_type?, canonical_body, chain_hash, signature? }`, verifies the SHA-256 hash and chain continuity, and stores the entry.
- Telemetry requires an `event_id`; signed packets also require a fresh timestamp inside the signed body. Duplicate IDs are rejected, and signed identities write only to their bound hub.
- Identity approval binds an unbound identity to the approver's hub or to the hub explicitly selected by an admin.

Not built yet:
- Creating, approving and denying `GovernanceAccessRequest` records, and a second approver for true dual-key approval.
- Issuing `EnforcementNotice` records.
- Verifying spoke signatures on ingested entries; this requires a Hub-held verification key such as Ed25519.
- A statutory mapping from rules to articles beyond EU article matching in `lib/governance/dialect.ts`; RBI citations are marked unverified.

---

## License

Licensed under the [Apache License 2.0](LICENSE).
