export function decideIdentityApproval(
  session: { role: string; hubId?: string } | null,
  identity: { hubId?: string | null } | null,
  action: string | undefined,
  bodyHubId?: string,
): { ok: true; data: { status: string; hubId?: string } } | { ok: false; status: number; error: string } {
  if (!session || (session.role !== "ANIMUS_ADMIN" && session.role !== "HUB_MANAGER")) {
    return { ok: false, status: 403, error: "Access Denied: Administrator or Hub Manager clearance required." };
  }
  if (!identity) return { ok: false, status: 404, error: "Node identity not found." };
  if (action !== "APPROVE" && action !== "REJECT") {
    return { ok: false, status: 400, error: "Action must be APPROVE or REJECT." };
  }
  if (session.role === "HUB_MANAGER") {
    if (!session.hubId) return { ok: false, status: 403, error: "Hub Manager session has no hub." };
    if (identity.hubId && identity.hubId !== session.hubId) {
      return { ok: false, status: 403, error: "Access Denied: this node identity belongs to another hub." };
    }
    if (bodyHubId && bodyHubId !== session.hubId) {
      return { ok: false, status: 403, error: "Access Denied: Hub Managers cannot bind identities to another hub." };
    }
  }
  if (action === "REJECT") return { ok: true, data: { status: "REJECTED" } };
  const hubId = identity.hubId || (session.role === "HUB_MANAGER" ? session.hubId : bodyHubId);
  if (!hubId) return { ok: false, status: 400, error: "hubId is required to bind an unbound node identity." };
  return { ok: true, data: { status: "ACTIVE", hubId } };
}