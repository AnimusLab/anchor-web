import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth/session';
import { handleReplay } from '@/lib/governance/replay';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const eventId = new URL(request.url).searchParams.get('eventId');
    const result = await handleReplay(prisma as any, session, eventId);
    return NextResponse.json(result.body, { status: result.status });

  } catch (error: any) {
    return NextResponse.json({ error: "Failed to extract forensic replay data streams" }, { status: 500 });
  }
}
