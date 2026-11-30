import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";
import type { User, UserRole } from "@/types/auth";

export const SESSION_COOKIE_NAME = "valam_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

type SessionPayload = JWTPayload & {
  nama: string;
  email: string;
  role: UserRole;
  perusahaan?: string;
};

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    throw new Error("Konfigurasi sesi belum lengkap: AUTH_SECRET wajib diisi.");
  }
  return new TextEncoder().encode(secret);
}

function isValidRole(value: unknown): value is UserRole {
  return value === "buyer" || value === "supplier";
}

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function createSession(user: User): Promise<void> {
  const secret = getAuthSecret();

  const token = await new SignJWT({
    nama: user.nama,
    email: user.email,
    role: user.role,
    ...(user.perusahaan ? { perusahaan: user.perusahaan } : {}),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);

  const cookieStore = cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    token,
    getCookieOptions(SESSION_TTL_SECONDS)
  );
}

export async function getSession(): Promise<User | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  try {
    const secret = getAuthSecret();
    const { payload } = await jwtVerify<SessionPayload>(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      !payload.sub ||
      typeof payload.nama !== "string" ||
      typeof payload.email !== "string" ||
      !isValidRole(payload.role)
    ) {
      return null;
    }

    return {
      id: payload.sub,
      nama: payload.nama,
      email: payload.email,
      role: payload.role,
      ...(typeof payload.perusahaan === "string" && payload.perusahaan
        ? { perusahaan: payload.perusahaan }
        : {}),
    };
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", getCookieOptions(0));
}
