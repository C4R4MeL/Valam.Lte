import { NextResponse } from "next/server";
import { withLogging } from "@/lib/with-logging";

export const dynamic = "force-dynamic";

async function handleGet(): Promise<Response> {
  return NextResponse.json({
    status: "ok",
    time: new Date().toISOString(),
  });
}

export const GET = withLogging(handleGet, "/api/health");
