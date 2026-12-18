import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth/session';
import { decideIdentityApproval } from '@/lib/governance/identity';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const { fingerprint, action, hubId } = await request.json().catch(() => ({} as any));
    if (!fingerprint) {
      return NextResponse.json({ error: "Missing publicKeyFingerprint parameter" }, { status: 400 });
    }
    const identity = await prisma.governanceIdentity.findUnique({ where: { publicKeyFingerprint: fingerprint } });
    const decision = decideIdentityApproval(session, identity, action, hubId);
    if (!decision.ok) {
      return NextResponse.json({ error: decision.error }, { status: decision.status });
    }
    const updatedNode = await prisma.governanceIdentity.update({
      where: { publicKeyFingerprint: fingerprint },
      data: decision.data,
    });
    return NextResponse.json({ status: "SUCCESS", node: updatedNode }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to update node identity status" }, { status: 500 });
  }
}
