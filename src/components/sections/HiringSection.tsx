"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Briefcase, CheckCircle2, Loader2, X } from "lucide-react";
import { BACKEND_URL } from "@/lib/backend";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/motion/SplitHeading";
import Link from "@/components/ui/LocalLink";

export type JobDoc = {
  _id: string;
  position: string;
  experience: string;
  workMode: string;
  description: string;
  isActive: boolean;
};

export default function HiringSection({
  index = "08",
  showHeaderLink = true,
}: {
  index?: string;
  showHeaderLink?: boolean;
}) {
  const { language } = useLanguage();
  const isAr = language === "ar";

  const [jobs, setJobs] = useState<JobDoc[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobDoc | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${BACKEND_URL}/api/jobs?active=true`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setJobs(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function openApply(job: JobDoc) {
    setSelectedJob(job);
    setSubmitted(false);
    setError("");
    setForm({ name: "", phone: "", address: "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${BACKEND_URL}/api/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: selectedJob._id,
          position: selectedJob.position,
          workMode: selectedJob.workMode,
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Failed to submit application.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!loaded || (jobs.length === 0 && showHeaderLink)) {
    return null;
  }

  return (
    <section id="hiring" className="section bg-white">
      <div className="shell">
        <SectionLabel index={index} title={isAr ? "الوظائف" : "We're Hiring"} />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SplitHeading
              text={
                isAr
                  ? "انضم إلى فريقنا في دبي والخليج."
                  : "Build the next wave of digital products with us."
              }
              accent={isAr ? "فريقنا" : "Build"}
              className="display h-section"
            />
          </div>
          {showHeaderLink && (
            <div className="flex lg:col-span-4 lg:justify-end">
              <Link href="/careers" className="link-underline">
                {isAr ? "عرض كل الوظائف" : "View all openings"}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Link>
            </div>
          )}
        </div>

        {jobs.length === 0 ? (
          <div className="mt-12 rounded-[1.5rem] border border-dashed border-line bg-mist/40 p-12 text-center text-sm text-muted">
            {isAr
              ? "لا توجد وظائف شاغرة حالياً."
              : "No open positions right now. Check back soon."}
          </div>
        ) : (
          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex flex-col justify-between rounded-[1.5rem] border border-line bg-white p-6 transition duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_50px_-28px_rgba(104,22,191,0.3)] md:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-brand">
                      <Briefcase className="size-3" />
                      {job.workMode}
                    </span>
                    <span className="text-xs font-semibold text-muted">{job.experience}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-ink">{job.position}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {job.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => openApply(job)}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand"
                  >
                    {isAr ? "قدّم الآن" : "Apply Now"}
                    <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-[1.75rem] border border-line bg-white p-6 shadow-2xl md:p-8">
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              className="absolute end-5 top-5 rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>

            <span className="inline-block rounded-full bg-brand-tint px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-brand">
              {selectedJob.workMode} · {selectedJob.experience}
            </span>
            <h3 className="mt-3 text-2xl font-bold text-ink">{selectedJob.position}</h3>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
                <p className="mt-3 text-base font-bold text-emerald-900">
                  {isAr ? "تم إرسال طلبك بنجاح!" : "Application Submitted!"}
                </p>
                <p className="mt-1 text-sm text-emerald-700">
                  {isAr
                    ? "سيتواصل معك فريق الموارد البشرية قريباً."
                    : "Our hiring team will review your details and reach out shortly."}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="mt-5 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand"
                >
                  {isAr ? "إغلاق" : "Done"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {isAr ? "الاسم الكامل" : "Full Name"} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder={isAr ? "الاسم الكامل" : "Your full name"}
                    className="mt-1.5 w-full rounded-xl border border-line bg-mist/40 px-4 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {isAr ? "رقم الهاتف / واتساب" : "Phone / WhatsApp"} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+971 50 000 0000"
                    className="mt-1.5 w-full rounded-xl border border-line bg-mist/40 px-4 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {isAr ? "الموقع / العنوان" : "Location / Address"} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    placeholder={isAr ? "دبي، الإمارات" : "Dubai, UAE"}
                    className="mt-1.5 w-full rounded-xl border border-line bg-mist/40 px-4 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="rounded-full border border-line px-5 py-2.5 text-xs font-semibold text-ink hover:bg-mist"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="size-3.5 animate-spin" />}
                    {submitting
                      ? isAr
                        ? "جارٍ الإرسال..."
                        : "Submitting..."
                      : isAr
                        ? "إرسال الطلب"
                        : "Submit Application"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

