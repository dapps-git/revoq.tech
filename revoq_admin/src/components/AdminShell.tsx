"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FileText,
  Briefcase,
  MessageSquareQuote,
  Users,
  FolderKanban,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/services", label: "Services", icon: Layers },
  { href: "/blogs", label: "Blogs", icon: FileText },
  { href: "/works", label: "Works", icon: FolderKanban },
  { href: "/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/jobs", label: "Hiring / Jobs", icon: Briefcase },
  { href: "/applications", label: "Applications", icon: Users },
];

type AdminUser = { _id: string; email: string; isAdmin: boolean };

export default function AdminShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const frontendUrl =
    process.env.NEXT_PUBLIC_FRONTEND_URL || "https://revoqtechnologies.com";

  useEffect(() => {
    let active = true;
    fetch("/api/session/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        if (!d?.authenticated) {
          router.replace("/login");
          return;
        }
        setUser(d.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    await fetch("/api/session/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-[#f9f8fc] text-ink">
      {/* Mobile overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-64 flex-col border-e border-line bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/revoq-colored-logo.png"
              alt="Revoq"
              width={110}
              height={30}
              className="h-7 w-auto object-contain"
            />
            <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-brand">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-1.5 text-muted hover:bg-mist lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-brand text-white shadow-[0_10px_24px_-10px_rgba(104,22,191,0.6)]"
                    : "text-muted hover:bg-mist hover:text-ink"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3 space-y-2">
          <a
            href={frontendUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-line bg-mist/50 px-3.5 py-2.5 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <span>View Live Website</span>
            <ExternalLink className="size-3.5" />
          </a>

          <div className="flex items-center justify-between rounded-xl bg-mist/60 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-ink">
                {user?.email || "Admin Session"}
              </p>
              <p className="text-[0.68rem] font-medium text-muted">JWT Authenticated</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-ink hover:bg-mist lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-ink md:text-xl">
                {title}
              </h1>
              {subtitle && <p className="hidden text-xs text-muted sm:block">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

