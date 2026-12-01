"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { getRedirectPathByRole, isValidEmail } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

const ROLE_OPTIONS: { value: UserRole; label: string; desc: string }[] = [
  {
    value: "buyer",
    label: "Buyer",
    desc: "Cari & pesan batch minyak nilam terverifikasi",
  },
  {
    value: "supplier",
    label: "Supplier",
    desc: "Kelola stok & hasil uji CoA koperasi/penyulingan",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading, register } = useAuth();

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("buyer");
  const [perusahaan, setPerusahaan] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getRedirectPathByRole(user.role));
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!nama.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Format email tidak valid.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      nama,
      email,
      password,
      role,
      perusahaan,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push(getRedirectPathByRole(result.user.role));
  }

  return (
    <div className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-8 sm:py-12">
      <Card className="w-full max-w-md bg-white">
        <CardHeader>
          <CardTitle className="text-primary">Daftar Akun Valam</CardTitle>
          <CardDescription>
            Buat akun baru untuk mengakses katalog dan simulasi transaksi.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-md border border-error/30 bg-red-50 px-3 py-2 text-sm text-error"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <span className="block text-sm font-medium">Peran Akun</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilih peran akun">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setRole(opt.value)}
                      className={cn(
                        "rounded-lg border p-3 text-left transition-colors",
                        selected
                          ? "border-primary bg-valam-green-50"
                          : "border-input bg-white hover:bg-muted/50"
                      )}
                    >
                      <span className="block text-sm font-semibold text-primary">{opt.label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-nama" className="text-sm font-medium">
                Nama Lengkap <span className="text-error">*</span>
              </label>
              <Input
                id="register-nama"
                type="text"
                autoComplete="name"
                placeholder="Nama lengkap Anda"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-perusahaan" className="text-sm font-medium">
                Nama Perusahaan / Koperasi
              </label>
              <Input
                id="register-perusahaan"
                type="text"
                autoComplete="organization"
                placeholder="Contoh: PT Aroma Nusantara (opsional)"
                value={perusahaan}
                onChange={(e) => setPerusahaan(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-sm font-medium">
                Email <span className="text-error">*</span>
              </label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="nama@perusahaan.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-password" className="text-sm font-medium">
                Kata Sandi <span className="text-error">*</span>
              </label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-confirm" className="text-sm font-medium">
                Konfirmasi Kata Sandi <span className="text-error">*</span>
              </label>
              <Input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Daftar"}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="justify-center border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Masuk di sini
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
