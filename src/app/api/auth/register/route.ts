import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { isValidEmail } from "@/lib/auth";
import { isUserRole, mapDbUser, readJsonObject, type DbUserRow } from "@/lib/auth-server";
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

  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = body.role;
  const perusahaan =
    typeof body.perusahaan === "string" && body.perusahaan.trim()
      ? body.perusahaan.trim()
      : null;

  if (!nama) {
    return NextResponse.json(
      { error: "Nama lengkap wajib diisi." },
      { status: 400 }
    );
  }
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
  if (!isUserRole(role)) {
    return NextResponse.json(
      { error: "Peran akun harus buyer atau supplier." },
      { status: 400 }
    );
  }

  await ensureDemoUsers();

  const supabase = getSupabase();
  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingError) {
    throw new Error(`Gagal memeriksa email: ${existingError.message}`);
  }

  if (existing) {
    return NextResponse.json(
      { error: "Email sudah terdaftar." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const { data: inserted, error: insertError } = await supabase
    .from("users")
    .insert({
      nama,
      email,
      role,
      perusahaan,
      password_hash: passwordHash,
    })
    .select("id, nama, email, role, perusahaan")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json(
        { error: "Email sudah terdaftar." },
        { status: 409 }
      );
    }
    throw new Error(`Gagal menyimpan akun baru: ${insertError.message}`);
  }

  const user = mapDbUser(inserted as DbUserRow);
  await createSession(user);

  logger.info("registrasi berhasil", {
    route: "/api/auth/register",
    userId: user.id,
    role: user.role,
  });

  return NextResponse.json({ user }, { status: 201 });
}

export const POST = withLogging(handlePost, "/api/auth/register");
