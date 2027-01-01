"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layers,
  FileText,
  FolderKanban,
  MessageSquareQuote,
  Briefcase,
  Users,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";

type Stats = {
  services: number;
  blogs: number;
  works: number;
  testimonials: number;
  jobs: number;
  applications: number;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<unknown[]>("/services").catch(() => []),
      apiFetch<unknown[]>("/blogs").catch(() => []),
      apiFetch<unknown[]>("/works").catch(() => []),
      apiFetch<unknown[]>("/testimonials").catch(() => []),
      apiFetch<unknown[]>("/jobs").catch(() => []),
      apiFetch<unknown[]>("/applications").catch(() => []),
    ])
      .then(([services, blogs, works, testimonials, jobs, applications]) => {
        if (!active) return;
        setStats({
          services: services.length,
          blogs: blogs.length,
          works: works.length,
          testimonials: testimonials.length,
          jobs: jobs.length,
          applications: applications.length,
        });
      })
      .catch(() => {
        if (active) setError("Could not load backend statistics.");
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: "Services", count: stats?.services, href: "/services", icon: Layers },
    { label: "Blog Posts", count: stats?.blogs, href: "/blogs", icon: FileText },
    { label: "Portfolio Works", count: stats?.works, href: "/works", icon: FolderKanban },
    { label: "Testimonials", count: stats?.testimonials, href: "/testimonials", icon: MessageSquareQuote },
    { label: "Job Openings", count: stats?.jobs, href: "/jobs", icon: Briefcase },
    { label: "Applications", count: stats?.applications, href: "/applications", icon: Users },
  ];

  return (
    <AdminShell
      title="Overview"
      subtitle="Connected to Revoq MongoDB backend via JWT session"
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-[1.5rem] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_20px_50px_-28px_rgba(104,22,191,0.35)]"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-mist text-brand">
                  <Icon className="size-5" />
                </span>
                <ArrowUpRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
              </div>

              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-bold text-ink">
                  {card.count === undefined ? (
                    <Loader2 className="size-6 animate-spin text-muted" />
                  ) : (
                    card.count
                  )}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </AdminShell>
  );
}

