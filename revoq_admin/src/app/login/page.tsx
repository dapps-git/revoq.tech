"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/session/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mist px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 end-[-10%] size-[32rem] rounded-full bg-brand/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 start-[-10%] size-[28rem] rounded-full bg-brand-mid/10 blur-3xl"
      />

      <div className="relative w-full max-w-md rounded-[2rem] border border-line bg-white p-8 shadow-[0_32px_70px_-30px_rgba(60,13,127,0.25)] md:p-10">
        <div className="flex items-center justify-between">
          <Image
            src="/revoq-colored-logo.png"
            alt="Revoq Technologies"
            width={132}
            height={36}
            className="h-8 w-auto object-contain"
            priority
          />
          <span className="rounded-full bg-brand-tint px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-brand">
            Admin
          </span>
        </div>

        <h1 className="mt-8 text-3xl font-bold tracking-tight text-ink">Sign in to Console</h1>
        <p className="mt-2 text-sm text-muted">
          Manage services, blogs, works, testimonials, jobs and applications for{" "}
          <span className="font-semibold text-ink">revoqtechnologies.com</span>.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-[0.1em] text-muted">
              Admin Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@revoqtechnologies.com"
                className="w-full rounded-xl border border-line bg-mist/40 py-3 pe-4 ps-10 text-sm font-medium text-ink outline-none transition focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.1em] text-muted">
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-line bg-mist/40 py-3 pe-4 ps-10 text-sm font-medium text-ink outline-none transition focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-semibold text-white transition hover:bg-brand disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

