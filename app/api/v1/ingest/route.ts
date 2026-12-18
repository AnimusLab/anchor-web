import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { handleIngest } from "@/lib/governance/ingest";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Missing or invalid Bearer token in Authorization header." },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7).trim();
    if (!token.startsWith("anc_live_") && !token.startsWith("ak_live_") && !token.startsWith("ak_test_")) {
      return NextResponse.json(
        { error: "INVALID_KEY_FORMAT", message: "API key must start with anc_live_ or ak_live_" },
        { status: 400 }
      );
    }

    // Cryptographic SHA-256 API Key verification
    const keyHash = crypto.createHash("sha256").update(token).digest("hex");
    const apiKey = await prisma.apiKey.findUnique({
      where: { keyHash },
      include: { hub: true, project: true }
    });

    // Require valid active database API key
    if (!apiKey || !apiKey.isActive || (apiKey.expiresAt && apiKey.expiresAt < new Date())) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Invalid, revoked, or expired API Key." },
        { status: 401 }
      );
    }

    if (apiKey.scope !== "INGEST_ONLY" && apiKey.scope !== "FULL_ACCESS" && apiKey.scope !== "ADMIN_KEY") {
      return NextResponse.json({ error: "FORBIDDEN", message: "API key scope does not allow ingestion." }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const result = await handleIngest(prisma as any, apiKey.hubId, body);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error: any) {
    return NextResponse.json(
      { error: "SERVER_ERROR", message: "Failed to process ingestion payload: " + (error.message || "") },
      { status: 500 }
    );
  }
}
