import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { withLogging } from "@/lib/with-logging";

export const dynamic = "force-dynamic";

async function handleGet(): Promise<Response> {
  const user = await getSession();
  return NextResponse.json({ user });
}

export const GET = withLogging(handleGet, "/api/auth/me");
