import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { clearSession, getSession } from "@/lib/session";
import { withLogging } from "@/lib/with-logging";

export const dynamic = "force-dynamic";

async function handlePost(): Promise<Response> {
  const sessionUser = await getSession();
  await clearSession();

  logger.info("logout berhasil", {
    route: "/api/auth/logout",
    ...(sessionUser ? { userId: sessionUser.id } : {}),
  });

  return NextResponse.json({ ok: true });
}

export const POST = withLogging(handlePost, "/api/auth/logout");
