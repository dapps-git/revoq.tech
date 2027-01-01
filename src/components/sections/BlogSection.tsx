"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/LocalLink";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { BACKEND_URL } from "@/lib/useDynamicServices";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/motion/SplitHeading";
import { useLanguage } from "@/contexts/LanguageContext";

export type BlogDoc = {
  _id: string;
  title: string;
  titleAr?: string;
  slug: string;
  excerpt?: string;
  excerptAr?: string;
  content: string;
  contentAr?: string;
  image?: string;
  imageAlt?: string;
  author?: string;
  category?: string;
  categoryAr?: string;
  status?: string;
  publishDate?: string;
  showOnHomepage?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
};

export function resolveBlogImage(image?: string): string {
  if (!image) return "/images/1460925895917-afdab827c52f.jpg";
  if (image.startsWith("/uploads/")) return `${BACKEND_URL}${image}`;
  return image;
}

export default function BlogSection({ index = "07" }: { index?: string }) {
  const { language } = useLanguage();
  const [blogs, setBlogs] = useState<BlogDoc[]>([]);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`${BACKEND_URL}/api/blogs`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        const visible = data.filter(
          (b: BlogDoc) => b.status !== "Draft" && b.showOnHomepage !== false
        );
        setBlogs(visible);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loaded || blogs.length === 0) return null;

  const isAr = language === "ar";
  const scroll = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: direction === "left" ? -360 : 360,
      behavior: "smooth",
    });
  };

  return (
    <section id="blog" className="section bg-mist">
      <div className="shell">
        <SectionLabel index={index} title={isAr ? "المقالات" : "Digital Insights"} />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SplitHeading
              text={
                isAr
                  ? "أدلة للتخطيط والبناء وتنمية العلامات التجارية."
                  : "Guides to planning, building and growing brands."
              }
              accent={isAr ? "وتنمية" : "growing"}
              className="display h-section"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-4 lg:justify-end">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Scroll articles left"
                className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:text-brand"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Scroll articles right"
                className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:text-brand"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
            <Link href="/blog" className="link-underline">
              {isAr ? "جميع المقالات" : "All articles"}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="mt-12 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] md:mt-16"
        >
          {blogs.map((blog) => {
            const displayTitle = isAr ? blog.titleAr || blog.title : blog.title;
            const displayExcerpt = isAr ? blog.excerptAr || blog.excerpt : blog.excerpt;
            const displayCategory = isAr ? blog.categoryAr || blog.category : blog.category;
            return (
              <Link
                key={blog._id}
                href={`/blog/${blog.slug}`}
                className="group snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-[380px] flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white p-4 transition duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_28px_60px_-30px_rgba(104,22,191,0.3)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-mist">
                  <img
                    src={resolveBlogImage(blog.image)}
                    alt={blog.imageAlt || displayTitle}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    {displayCategory && (
                      <span className="inline-block rounded-full bg-brand-tint px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-brand">
                        {displayCategory}
                      </span>
                    )}
                    <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                      {displayTitle}
                    </h3>
                    {displayExcerpt && (
                      <p className="mt-2 line-clamp-2 text-sm text-muted">{displayExcerpt}</p>
                    )}
                  </div>

                  <p className="mt-4 text-xs font-semibold text-muted">
                    {new Date(blog.publishDate || blog.createdAt || Date.now()).toLocaleDateString(
                      isAr ? "ar-AE" : "en-US",
                      { month: "long", day: "numeric", year: "numeric" }
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

