"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getRoleLabel } from "@/lib/auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { totalItem, isLoading: isCartLoading } = useCart();

  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    setOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  async function handleLogout() {
    await logout();
    setDropdownOpen(false);
    setOpen(false);
    router.push("/");
  }

  const cartCount = !isCartLoading ? totalItem : 0;
  const navLinks =
    !isLoading && user?.role === "supplier"
      ? [...links, { href: "/dashboard", label: "Dashboard" }]
      : links;

  return (
    <header className="sticky top-0 z-50 glass border-b border-border">
      <nav className="container flex h-16 items-center justify-between">
        <Link href="/" className="text-xl font-extrabold text-primary">
          Valam
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <ul className="flex items-center gap-8">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive(l.href) ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/keranjang"
            aria-label="Keranjang belanja"
            className={cn(
              "relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent transition-colors hover:bg-accent/20 hover:text-primary",
              isActive("/keranjang") ? "text-primary bg-valam-green-50" : "text-muted-foreground"
            )}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          {!isLoading && !user && (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Masuk</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Daftar</Link>
              </Button>
            </div>
          )}

          {!isLoading && user && (
            <div className="relative" ref={dropdownRef}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-white"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                onClick={() => setDropdownOpen((v) => !v)}
              >
                <span>{user.nama}</span>
                <span className="text-xs text-muted-foreground">▾</span>
              </Button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-lg border border-border bg-white p-3 shadow-lg"
                >
                  <div className="border-b border-border pb-2.5">
                    <p className="text-sm font-semibold text-primary truncate">{user.nama}</p>
                    {user.perusahaan && (
                      <p className="text-xs text-muted-foreground truncate">{user.perusahaan}</p>
                    )}
                    <div className="mt-2">
                      <Badge variant="secondary">{getRoleLabel(user.role)}</Badge>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-error hover:bg-red-50 hover:text-error"
                      onClick={handleLogout}
                    >
                      Keluar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/keranjang"
            aria-label="Keranjang belanja"
            className={cn(
              "relative inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent/20 hover:text-primary",
              isActive("/keranjang") ? "text-primary bg-valam-green-50" : "text-muted-foreground"
            )}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            className="px-3 py-1.5 text-sm font-semibold text-primary"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Tutup" : "Menu"}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden border-t border-border bg-white px-6 py-4 space-y-4">
          <ul className="space-y-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block py-2 text-sm font-medium",
                    isActive(l.href) ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          {!isLoading && !user && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/login" onClick={() => setOpen(false)}>
                  Masuk
                </Link>
              </Button>
              <Button asChild size="sm" className="w-full">
                <Link href="/register" onClick={() => setOpen(false)}>
                  Daftar
                </Link>
              </Button>
            </div>
          )}

          {!isLoading && user && (
            <div className="border-t border-border pt-3 space-y-2">
              <div>
                <p className="text-sm font-semibold text-primary">{user.nama}</p>
                {user.perusahaan && (
                  <p className="text-xs text-muted-foreground">{user.perusahaan}</p>
                )}
                <Badge variant="secondary" className="mt-1.5">
                  {getRoleLabel(user.role)}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-error border-error/30 hover:bg-red-50 hover:text-error"
                onClick={handleLogout}
              >
                Keluar
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
