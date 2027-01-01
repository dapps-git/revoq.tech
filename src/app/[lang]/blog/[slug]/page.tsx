import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/ui/LocalLink";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import CtaBand from "@/components/sections/CtaBand";
import ButtonLink from "@/components/ui/ButtonLink";
import { absoluteUrl, isLanguage, localePath, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { BACKEND_URL, resolveBackendImage } from "@/lib/backend";
import type { BlogDoc } from "@/components/sections/BlogSection";

type Params = Promise<{ lang: string; slug: string }>;

export const dynamic = "force-dynamic";

async function fetchBlog(slug: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/blogs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchMoreBlogs(currentSlug: string): Promise<BlogDoc[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/blogs`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .filter((b: BlogDoc) => b.status !== "Draft" && b.slug !== currentSlug)
      .slice(0, 4);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLanguage(lang)) return {};
  const blog = await fetchBlog(slug);
  if (!blog) return {};
  const base = pageMetadata({
    lang,
    path: `/blog/${slug}`,
    title: blog.seoTitle || blog.title,
    description: blog.metaDescription || blog.excerpt || blog.title,
  });
  return {
    ...base,
    ...(blog.canonicalUrl ? { alternates: { canonical: blog.canonicalUrl } } : {}),
  };
}

export default async function BlogDetailPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (!isLanguage(lang)) notFound();
  const [blog, moreBlogs] = await Promise.all([fetchBlog(slug), fetchMoreBlogs(slug)]);
  if (!blog) notFound();

  const isAr = lang === "ar";
  const displayTitle = isAr ? blog.titleAr || blog.title : blog.title;
  const displayExcerpt = isAr ? blog.excerptAr || blog.excerpt : blog.excerpt;
  const displayContent = isAr ? blog.contentAr || blog.content : blog.content;
  const displayCategory = isAr ? blog.categoryAr || blog.category : blog.category;
  const url = absoluteUrl(localePath(lang, `/blog/${slug}`));
  const coverUrl = resolveBackendImage(blog.image);

  return (
    <>
      {blog.enableArticleSchema !== false && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: blog.seoTitle || blog.title,
            description: blog.metaDescription || blog.excerpt || "",
            image: coverUrl.startsWith("http") ? coverUrl : absoluteUrl(coverUrl),
            author: { "@type": "Person", name: blog.author || site.name },
            publisher: { "@type": "Organization", name: site.name, url: site.url },
            datePublished: blog.publishDate || blog.createdAt,
            mainEntityOfPage: url,
          }}
        />
      )}

      <article className="section pt-[calc(var(--header-h)+2.5rem)]">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Main Article Column */}
            <div className="lg:col-span-8">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-bold text-muted transition-colors hover:text-brand"
              >
                <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
                {isAr ? "العودة إلى المقالات" : "Back to all articles"}
              </Link>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-muted">
                {displayCategory && (
                  <span className="rounded-full bg-brand-tint px-3 py-1 text-brand">
                    {displayCategory}
                  </span>
                )}
                <span>
                  {new Date(blog.publishDate || blog.createdAt || Date.now()).toLocaleDateString(
                    isAr ? "ar-AE" : "en-US",
                    { month: "long", day: "numeric", year: "numeric" }
                  )}
                </span>
                {blog.author && <span>· {isAr ? "بواسطة" : "By"} {blog.author}</span>}
              </div>

              <h1 className="display mt-4 text-[clamp(2.2rem,5vw,4rem)] leading-[1.05] text-ink">
                {displayTitle}
              </h1>

              {displayExcerpt && (
                <p className="mt-4 text-lg leading-relaxed text-muted md:text-xl">{displayExcerpt}</p>
              )}

              {blog.image && (
                <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-line bg-mist">
                  <img
                    src={coverUrl}
                    alt={blog.imageAlt || displayTitle}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <div
                className="mt-10 max-w-none text-base leading-relaxed text-ink/90 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-7 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-ink [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1.5 [&_blockquote]:my-6 [&_blockquote]:border-s-4 [&_blockquote]:border-brand [&_blockquote]:ps-5 [&_blockquote]:italic [&_blockquote]:text-muted [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_table]:my-6 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-line [&_th]:bg-mist [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-xs [&_th]:font-bold [&_td]:border [&_td]:border-line [&_td]:px-4 [&_td]:py-2.5 [&_td]:text-sm [&_.blog-box]:my-6 [&_.blog-box]:rounded-2xl [&_.blog-box]:border [&_.blog-box]:border-brand/20 [&_.blog-box]:bg-mist [&_.blog-box]:p-5 [&_img]:my-6 [&_img]:rounded-2xl [&_img]:max-w-full"
                dangerouslySetInnerHTML={{ __html: displayContent || "" }}
              />

              {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
                  {blog.tags.map((tag: string) => (
                    <span key={tag} className="tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {((blog.internalLinks?.length ?? 0) > 0 || (blog.externalLinks?.length ?? 0) > 0) && (
                <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-mist/50 p-6 sm:grid-cols-2">
                  {blog.internalLinks?.length > 0 && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                        Explore on Revoq
                      </h2>
                      <ul className="mt-3 space-y-2 text-sm font-semibold">
                        {blog.internalLinks.map((l: { label: string; url: string }, i: number) => (
                          <li key={i}>
                            <Link href={l.url} className="text-brand hover:underline">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {blog.externalLinks?.length > 0 && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                        References
                      </h2>
                      <ul className="mt-3 space-y-2 text-sm font-semibold">
                        {blog.externalLinks.map((l: { label: string; url: string }, i: number) => (
                          <li key={i}>
                            <a
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-brand hover:underline"
                            >
                              {l.label}
                              <ExternalLink className="size-3.5" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] space-y-6">
                {/* Dubai & GCC Consultation Card */}
                <div className="on-dark rounded-[1.75rem] bg-brand-deep p-7 text-white shadow-[0_24px_60px_-24px_rgba(13,4,60,0.6)]">
                  <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#b98cff]">
                    {isAr ? "دبي والخليج" : "Dubai & GCC"}
                  </span>
                  <h2 className="display mt-4 text-2xl leading-tight">
                    {isAr
                      ? "هل تحتاج إلى موقع أو تسويق رقمي أو أتمتة؟"
                      : "Need a website, SEO, or AI solution?"}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">
                    {isAr
                      ? "تحدث مع فريقنا في دبي للحصول على استشارة تقنية وتسويقية مخصصة."
                      : "Talk to our Dubai & GCC team for a tailored roadmap and transparent quote."}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink href="/contact" variant="light">
                      {isAr ? "تواصل معنا" : "Book a call"}
                    </ButtonLink>
                  </div>
                </div>

                {/* More Articles */}
                {moreBlogs.length > 0 && (
                  <div className="rounded-[1.75rem] border border-line bg-mist/40 p-6">
                    <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                      {isAr ? "مقالات أخرى" : "More Insights"}
                    </h2>
                    <div className="mt-4 divide-y divide-line">
                      {moreBlogs.map((item) => {
                        const itemTitle = isAr ? item.titleAr || item.title : item.title;
                        const itemCat = isAr ? item.categoryAr || item.category : item.category;
                        return (
                          <Link
                            key={item._id}
                            href={`/blog/${item.slug}`}
                            className="group flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                          >
                            <div>
                              {itemCat && (
                                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-brand">
                                  {itemCat}
                                </span>
                              )}
                              <p className="mt-0.5 text-sm font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                                {itemTitle}
                              </p>
                            </div>
                            <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted transition group-hover:text-brand rtl:-scale-x-100" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>

      <CtaBand />
    </>
  );
}
