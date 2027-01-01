import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/ui/LocalLink";
import { ArrowUpRight } from "lucide-react";
import { isLanguage, pageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import CtaBand from "@/components/sections/CtaBand";
import { BACKEND_URL, resolveBackendImage } from "@/lib/backend";
import type { BlogDoc } from "@/components/sections/BlogSection";

type Params = Promise<{ lang: string }>;

export const dynamic = "force-dynamic";

async function fetchPublishedBlogs(): Promise<BlogDoc[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/blogs`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data)
      ? data.filter((b: BlogDoc) => b.status !== "Draft")
      : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata({
    lang,
    path: "/blog",
    title: lang === "ar" ? "المقالات" : "Blog & Insights",
    description:
      "Practical insights on digital marketing, web development, software, branding and AI automation for Dubai & GCC businesses.",
  });
}

export default async function BlogIndexPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const blogs = await fetchPublishedBlogs();
  const isAr = lang === "ar";

  return (
    <>
      <PageHero
        eyebrow={isAr ? "المقالات" : "Digital Insights"}
        title={
          isAr
            ? "أدلة لبناء وتنمية الأعمال في دبي والخليج."
            : "Insights for building & growing in Dubai and the GCC."
        }
        text={
          isAr
            ? "مقالات عملية حول تطوير المواقع والتسويق الرقمي والبرمجيات والذكاء الاصطناعي."
            : "Practical guides on web development, SEO, digital marketing, software, branding and AI automation."
        }
      />

      <section className="section !pt-4">
        <div className="shell">
          {blogs.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-line bg-mist/40 p-14 text-center text-muted">
              {isAr ? "لا توجد مقالات منشورة بعد." : "No published articles yet. Check back soon."}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => {
                const displayTitle = isAr ? blog.titleAr || blog.title : blog.title;
                const displayExcerpt = isAr ? blog.excerptAr || blog.excerpt : blog.excerpt;
                const displayCategory = isAr ? blog.categoryAr || blog.category : blog.category;
                return (
                  <Link
                    key={blog._id}
                    href={`/blog/${blog.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white p-5 transition duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_28px_60px_-30px_rgba(104,22,191,0.3)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-mist">
                      <img
                        src={resolveBackendImage(blog.image)}
                        alt={blog.imageAlt || displayTitle}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-5 flex flex-1 flex-col justify-between">
                      <div>
                        {displayCategory && (
                          <span className="inline-block rounded-full bg-brand-tint px-3 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-brand">
                            {displayCategory}
                          </span>
                        )}
                        <h2 className="mt-2.5 text-xl font-bold leading-snug text-ink group-hover:text-brand">
                          {displayTitle}
                        </h2>
                        {displayExcerpt && (
                          <p className="mt-2 line-clamp-3 text-sm text-muted">{displayExcerpt}</p>
                        )}
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs font-semibold text-muted">
                        <span>
                          {new Date(blog.publishDate || blog.createdAt || Date.now()).toLocaleDateString(
                            isAr ? "ar-AE" : "en-US",
                            { month: "short", day: "numeric", year: "numeric" }
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1 text-brand">
                          {isAr ? "اقرأ المزيد" : "Read"}
                          <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
