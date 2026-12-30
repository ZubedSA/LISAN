"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Library,
  BarChart3,
  User,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ArabicText } from "@/components/ui/arabic-text";

interface AppShellProps {
  children: React.ReactNode;
  userName?: string | null;
  levelLabel?: string | null;
  isAdmin?: boolean;
  onSignOut?: () => void;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/learn", label: "Belajar", icon: BookOpen },
  { href: "/vocabulary", label: "Kosakata", icon: Library },
  { href: "/progress", label: "Progres", icon: BarChart3 },
  { href: "/profile", label: "Profil", icon: User },
];

export function AppShell({
  children,
  userName,
  levelLabel,
  isAdmin = false,
  onSignOut,
}: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex h-16 items-center justify-between px-5 border-b border-[var(--border-subtle)]">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#111B17] font-bold">
              ل
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">LISAN</span>
              <ArabicText size="sm" className="ml-1.5 text-sm text-[var(--brand-primary)]">
                لِسَانٌ
              </ArabicText>
            </div>
          </Link>
          <ThemeToggle />
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-[var(--brand-secondary-soft)] text-[var(--brand-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Panel Admin</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {userName || "Pelajar LISAN"}
              </p>
              {levelLabel && (
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {levelLabel}
                </p>
              )}
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                title="Keluar"
                aria-label="Keluar"
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 max-w-full overflow-x-clip md:pl-64 flex flex-col min-h-screen">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur px-4 md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-white dark:text-[#111B17] text-sm font-bold">
              ل
            </div>
            <span className="font-bold tracking-tight">LISAN</span>
          </Link>
          <div className="flex items-center gap-1">
            {isAdmin && (
              <Link
                href="/admin"
                aria-label="Panel Admin"
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 min-w-0 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Utama"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active
                    ? "text-[var(--brand-primary)]"
                    : "text-[var(--text-secondary)]"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
