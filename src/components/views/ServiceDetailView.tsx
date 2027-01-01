"use client";

import { useEffect, useState } from "react";
import Link from "@/components/ui/LocalLink";
import { ArrowLeft, ArrowUpRight, Check, ExternalLink } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useDynamicServices } from "@/lib/useDynamicServices";
import { BACKEND_URL, resolveBackendImage } from "@/lib/backend";
import PageHero from "@/components/sections/PageHero";
import SectionHeader from "@/components/ui/SectionHeader";
import Reveal from "@/components/motion/Reveal";
import Process from "@/components/sections/Process";
import Faq from "@/components/sections/Faq";
import ServiceCards from "@/components/sections/ServiceCards";
import CtaBand from "@/components/sections/CtaBand";
import ButtonLink from "@/components/ui/ButtonLink";
import ParallaxImage from "@/components/ui/ParallaxImage";

type WorkDoc = {
  _id: string;
  title: string;
  category: string;
  image: string;
  mobileImage?: string;
  laptopImage?: string;
  link?: string;
  description?: string;
};

export default function ServiceDetailView({ slug }: { slug: string }) {
  const { c, language } = useLanguage();
  const services = useDynamicServices(true);
  const service = services.find((s) => s.slug === slug);
  const [works, setWorks] = useState<WorkDoc[]>([]);
  const [worksLoaded, setWorksLoaded] = useState(false);

  useEffect(() => {
    if (!service) return;
    let active = true;
    fetch(`${BACKEND_URL}/api/works`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        const targetTitle = service.title.toLowerCase().trim();
        const targetSlug = service.slug.toLowerCase().trim();
        const filtered = data.filter((w: WorkDoc) => {
          const cat = (w.category || "").toLowerCase().trim();
          return cat === targetTitle || cat === targetSlug;
        });
        setWorks(filtered);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setWorksLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [service?.title, service?.slug]);

  if (!service) return null;
  const d = c.serviceDetail;
  const isAr = language === "ar";

  return (
    <>
      <PageHero
        eyebrow={service.title}
        title={service.headline}
        text={service.long}
        top={
          <Link
            href="/service"
            className="group inline-flex items-center gap-2 text-sm font-bold text-muted transition-colors hover:text-brand"
          >
            <ArrowLeft
              className="size-4 transition-transform duration-500 group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1"
              aria-hidden
            />
            {d.back}
          </Link>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="/contact">{d.ctaButton}</ButtonLink>
          <a href="#service-works" className="btn btn-outline">
            {isAr ? "شاهد أعمالنا" : "View Work"}
            <ArrowUpRight className="arrow size-4 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>
      </PageHero>

      <section className="shell pb-2 md:pb-4">
        <ParallaxImage
          src={service.image}
          alt={service.title}
          priority
          sizes="100vw"
          className="aspect-[16/10] w-full md:aspect-[21/9]"
        />
      </section>

      <section className="section !pt-12 md:!pt-20">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeader eyebrow={service.title} title={d.deliverablesTitle} />
          </div>
          <Reveal key={service.slug} stagger={0.08} className="lg:col-span-7">
            {service.deliverables.map((item, i) => (
              <div
                key={item}
                className="flex items-center gap-5 border-b border-line py-6 first:border-t md:py-7"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
                  <Check className="size-[1.05rem]" strokeWidth={2.6} aria-hidden />
                </span>
                <span className="text-lg font-semibold tracking-tight md:text-xl">{item}</span>
                <span className="ms-auto hidden text-sm font-bold tabular-nums text-ink/25 sm:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Portfolio Works under this Service */}
      <section id="service-works" className="section border-t border-line bg-white">
        <div className="shell">
          <SectionHeader
            eyebrow={isAr ? "أعمالنا" : "Selected Work"}
            title={isAr ? `مشاريع ${service.title}` : `${service.title} Work`}
            className="mb-10 md:mb-14"
          />

          {!worksLoaded ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] animate-pulse rounded-[1.5rem] bg-mist"
                />
              ))}
            </div>
          ) : works.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-line bg-mist/40 p-10 text-center text-sm text-muted">
              {isAr
                ? "لا توجد مشاريع مضافة لهذه الخدمة بعد."
                : `No portfolio works added under ${service.title} yet.`}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {works.map((work) => (
                <div
                  key={work._id}
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white p-5 transition duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_28px_60px_-30px_rgba(104,22,191,0.3)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-mist">
                    <img
                      src={resolveBackendImage(work.image)}
                      alt={work.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-5 flex flex-1 flex-col justify-between">
                    <div>
                      <span className="inline-block rounded-full bg-brand-tint px-3 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-brand">
                        {work.category}
                      </span>
                      <h3 className="mt-2.5 text-xl font-bold text-ink">{work.title}</h3>
                      {work.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-muted">{work.description}</p>
                      )}
                    </div>
                    {work.link && (
                      <a
                        href={work.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                      >
                        {isAr ? "زيارة المشروع" : "Visit Live Project"}
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="bg-mist">
        <Process />
      </div>

      <Faq
        title={d.faqTitle}
        eyebrow="FAQ"
        items={service.faqs.length > 0 ? [...service.faqs] : undefined}
      />

      <section className="section bg-mist !py-16 md:!py-24">
        <div className="shell">
          <SectionHeader eyebrow={c.nav.services} title={d.otherTitle} className="mb-10 md:mb-14" />
          <ServiceCards exclude={slug} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
