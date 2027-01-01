"use client";

import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/motion/SplitHeading";
import Reveal from "@/components/motion/Reveal";

const logoScale: Record<string, string> = {
  "/images/clients/logos.png": "scale-[0.76]",
  "/images/clients/atom.png": "scale-[0.82]",
  "/images/clients/nice-tools.png": "scale-[0.82]",
};

/** Client logos grid and marquee styled to match the Revoq light/violet theme. */
export default function Clients({ index = "06" }: { index?: string }) {
  const { c } = useLanguage();
  const cl = c.clients;

  return (
    <section className="section relative overflow-hidden bg-white">
      <div className="shell">
        <SectionLabel index={index} title={cl.eyebrow} />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SplitHeading text={cl.title} accent={cl.accent} className="display h-section" />
          </div>
          <Reveal delay={0.15} className="lg:col-span-4 lg:pb-2">
            <p className="text-lg font-medium leading-snug text-muted md:text-xl">{cl.text}</p>
          </Reveal>
        </div>

        {/* Pure white cards with uniform logo bounding box */}
        <Reveal
          stagger={0.04}
          className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 md:mt-16 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-7"
        >
          {cl.items.map((client) => (
            <div
              key={client.name}
              className="group relative flex aspect-[3/2] items-center justify-center rounded-2xl border border-line/80 bg-white p-5 transition-all duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_45px_-24px_rgba(104,22,191,0.32)]"
            >
              <div className="relative h-full w-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]">
                <Image
                  src={client.logo}
                  alt={client.name}
                  fill
                  sizes="(min-width: 1280px) 13vw, (min-width: 1024px) 18vw, (min-width: 768px) 22vw, 44vw"
                  className={`object-contain ${logoScale[client.logo] ?? ""}`}
                />
              </div>
              <span className="sr-only">{client.name}</span>
            </div>
          ))}
        </Reveal>
      </div>

      {/* Subtle continuous marquee strip below for visual rhythm */}
      <div
        dir="ltr"
        className="marquee mt-10 border-y border-line/80 bg-white py-4 md:mt-14"
        aria-hidden
      >
        <div className="marquee-track items-center gap-10">
          {[...cl.items, ...cl.items].map((client, idx) => (
            <div key={`${client.name}-${idx}`} className="flex items-center gap-10">
              <span className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.16em] text-muted/80">
                {client.name}
              </span>
              <span className="size-1.5 rounded-full bg-brand/50" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
