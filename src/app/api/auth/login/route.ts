import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { isValidEmail } from "@/lib/auth";
import { mapDbUser, readJsonObject, type DbUserRow } from "@/lib/auth-server";
import { ensureDemoUsers } from "@/lib/demo-users";
import { logger } from "@/lib/logger";
import { createSession } from "@/lib/session";
import { getSupabase } from "@/lib/supabase-server";
import { withLogging } from "@/lib/with-logging";

export const dynamic = "force-dynamic";

async function handlePost(request: Request): Promise<Response> {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Format email tidak valid." },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Kata sandi minimal 6 karakter." },
      { status: 400 }
    );
  }

  await ensureDemoUsers();

  const supabase = getSupabase();
  const { data: row, error: selectError } = await supabase
    .from("users")
    .select("id, nama, email, role, perusahaan, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (selectError) {
    throw new Error(`Gagal mencari akun: ${selectError.message}`);
  }

  const userRow = row as DbUserRow | null;
  const isPasswordValid =
    userRow && typeof userRow.password_hash === "string"
      ? await bcrypt.compare(password, userRow.password_hash)
      : false;

  if (!userRow || !isPasswordValid) {
    logger.warn("login gagal", {
      route: "/api/auth/login",
      email,
    });
    return NextResponse.json(
      { error: "Email atau kata sandi salah." },
      { status: 401 }
    );
  }

  const user = mapDbUser(userRow);
  await createSession(user);

  logger.info("login berhasil", {
    route: "/api/auth/login",
    userId: user.id,
    role: user.role,
  });

  return NextResponse.json({ user });
}

export const POST = withLogging(handlePost, "/api/auth/login");
