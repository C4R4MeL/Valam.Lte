import type { User, UserRole } from "@/types/auth";

export type DbUserRow = {
  id: string;
  nama: string;
  email: string;
  role: string;
  perusahaan: string | null;
  password_hash?: string;
};

export function isUserRole(value: unknown): value is UserRole {
  return value === "buyer" || value === "supplier";
}

export function mapDbUser(row: DbUserRow): User {
  const role: UserRole = isUserRole(row.role) ? row.role : "buyer";
  return {
    id: String(row.id),
    nama: String(row.nama),
    email: String(row.email),
    role,
    ...(row.perusahaan ? { perusahaan: String(row.perusahaan) } : {}),
  };
}

export async function readJsonObject(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}
