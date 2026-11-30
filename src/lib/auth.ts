import type { UserRole } from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function getRedirectPathByRole(role: UserRole): string {
  if (role === "buyer") {
    return "/katalog";
  }
  // TODO VAL-15: arahkan supplier ke /dashboard setelah halaman dashboard tersedia.
  return "/";
}

export function getRoleLabel(role: UserRole): string {
  return role === "buyer" ? "Buyer (Pembeli)" : "Supplier (Penyuling / Koperasi)";
}
