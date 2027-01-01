import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailView from "@/components/views/ServiceDetailView";
import JsonLd from "@/components/seo/JsonLd";
import { content } from "@/lib/content";
import { absoluteUrl, isLanguage, localePath, pageMetadata } from "@/lib/seo";
import { languages, serviceSlugs, site } from "@/lib/site";

type Params = Promise<{ lang: string; slug: string }>;

const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
).replace(/\/$/, "");

async function fetchBackendService(slug: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/services/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return languages.flatMap((lang) => serviceSlugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLanguage(lang)) return {};
  const local = content[lang].services.find((s) => s.slug === slug);
  const remote = local ? null : await fetchBackendService(slug);
  const title = local?.title ?? remote?.seoTitle ?? remote?.title;
  const description =
    local ? local.short + " " + local.long.split(". ")[0] + "." : remote?.metaDescription ?? remote?.desc;
  if (!title) return {};
  return pageMetadata({
    lang,
    path: `/service/${slug}`,
    title,
    description: description || "",
  });
}

export default async function ServicePage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (!isLanguage(lang)) notFound();
  const c = content[lang];
  const local = c.services.find((s) => s.slug === slug);
  const remote = local ? null : await fetchBackendService(slug);
  if (!local && !remote) notFound();

  const title = local?.title ?? remote.title;
  const longDesc = local?.long ?? remote.detailedContent ?? remote.desc ?? "";
  const faqs = local?.faqs ?? [];
  const url = absoluteUrl(localePath(lang, `/service/${slug}`));

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: title,
            description: longDesc,
            url,
            serviceType: title,
            inLanguage: lang,
            provider: { "@type": "Organization", name: site.name, url: site.url },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: c.nav.home, item: absoluteUrl(localePath(lang)) },
              {
                "@type": "ListItem",
                position: 2,
                name: c.nav.services,
                item: absoluteUrl(localePath(lang, "/service")),
              },
              { "@type": "ListItem", position: 3, name: title, item: url },
            ],
          },
          ...(faqs.length > 0
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                  })),
                },
              ]
            : []),
        ]}
      />
      <ServiceDetailView slug={slug} />
    </>
  );
}
