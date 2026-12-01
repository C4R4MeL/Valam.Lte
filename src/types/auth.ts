export type UserRole = "buyer" | "supplier";

export type User = {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  perusahaan?: string;
};

/**
 * Data akun seed demo untuk inisialisasi tabel users di database.
 */
export type StoredUser = User & {
  password: string;
};

export type RegisterData = {
  nama: string;
  email: string;
  password: string;
  role: UserRole;
  perusahaan?: string;
};

export type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: string };
