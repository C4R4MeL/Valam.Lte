"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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

function getSafeRedirect(redirectParam: string | null): string | null {
  if (!redirectParam) return null;
  if (redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
    return redirectParam;
  }
  return null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = getSafeRedirect(searchParams.get("redirect"));

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(redirectTo ?? getRedirectPathByRole(user.role));
    }
  }, [isLoading, user, router, redirectTo]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Format email tidak valid.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push(redirectTo ?? getRedirectPathByRole(result.user.role));
  }

  function fillDemoAccount(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("valam123");
    setError("");
  }

  return (
    <div className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-8 sm:py-12">
      <div className="w-full max-w-md space-y-4">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-primary">Masuk ke Valam</CardTitle>
            <CardDescription>
              Masuk dengan akun buyer atau supplier Anda untuk melanjutkan.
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
                <label htmlFor="login-email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@perusahaan.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-sm font-medium">
                  Kata Sandi
                </label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Memproses..." : "Masuk"}
              </Button>
            </CardContent>
          </form>

          <CardFooter className="justify-center border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
              Belum punya akun?{" "}
              <Link href="/register" className="font-semibold text-primary hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </CardFooter>
        </Card>

        <Card className="bg-valam-green-50 border-valam-green-200">
          <CardContent className="p-4 text-xs text-valam-green-900 space-y-2">
            <p className="font-semibold">Akun Demo (Simulasi)</p>
            <p className="text-muted-foreground">
              Kata sandi untuk kedua akun:{" "}
              <span className="font-mono font-semibold text-foreground">valam123</span>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="bg-white"
                onClick={() => fillDemoAccount("buyer@valam.id")}
              >
                Isi Buyer (buyer@valam.id)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="bg-white"
                onClick={() => fillDemoAccount("supplier@valam.id")}
              >
                Isi Supplier (supplier@valam.id)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-16 text-center text-sm text-muted-foreground">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
