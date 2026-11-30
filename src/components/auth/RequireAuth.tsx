"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types/auth";

type RequireAuthProps = {
  role?: UserRole;
  children: React.ReactNode;
};

export function RequireAuth({ role, children }: RequireAuthProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const isAuthorized = Boolean(user && (!role || user.role === role));

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthorized) {
      router.replace("/login");
    }
  }, [isLoading, isAuthorized, router]);

  if (isLoading) {
    return (
      <div className="container py-16 text-center text-sm text-muted-foreground">
        Memuat sesi akun...
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="container py-16 text-center text-sm text-muted-foreground">
        Mengalihkan ke halaman masuk...
      </div>
    );
  }

  return <>{children}</>;
}
