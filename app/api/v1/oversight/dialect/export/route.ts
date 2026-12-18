import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth/session';
import { handleDialectExport } from '@/lib/governance/dialect';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json().catch(() => ({}));
    const result = await handleDialectExport(prisma as any, session, body);
    return NextResponse.json(result.body, { status: result.status });

  } catch (error: any) {
    return NextResponse.json({ error: "Failed to compile dialect package" }, { status: 500 });
  }
}
