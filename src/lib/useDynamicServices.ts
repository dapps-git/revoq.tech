"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { serviceImages } from "@/lib/images";
import type { ServiceSlug } from "@/lib/site";

export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
).replace(/\/$/, "");

export type BackendServiceDoc = {
  _id: string;
  title: string;
  slug: string;
  desc: string;
  image?: string;
  detailedContent?: string;
  contentSections?: { heading?: string; body?: string; image?: string }[];
  parentService?: { _id: string; title: string; slug: string } | string | null;
  seoTitle?: string;
  metaDescription?: string;
  faqs?: { q: string; a: string }[];
};

const serviceFaqsBySlug: Record<string, { q: string; a: string }[]> = {
  "digital-marketing": [
    {
      q: "How quickly can SEO and Google Ads generate leads in Dubai?",
      a: "Google and Meta Ads typically start generating qualified enquiries within the first 7–14 days, while organic SEO builds compounding traffic over 3–6 months.",
    },
    {
      q: "Do you run bilingual English and Arabic ad campaigns?",
      a: "Yes. We create and manage both English and Arabic search, social, and local SEO campaigns tailored to UAE and GCC audiences.",
    },
    {
      q: "How do you track ROI and lead quality?",
      a: "We connect conversion tracking, WhatsApp click events, call tracking, and CRM pipelines so you see exact cost-per-lead and ROAS.",
    },
    {
      q: "Do you manage Local SEO for Google Maps in the UAE?",
      a: "Yes. We optimise your Google Business Profile, local citations, and location pages to rank in Dubai and Emirates map-pack results.",
    },
  ],
  "website-development": [
    {
      q: "Which platforms do you build websites on?",
      a: "We build custom React/Next.js websites, Shopify stores, and WordPress sites depending on your goals, speed requirements, and team workflow.",
    },
    {
      q: "Can you integrate UAE payment gateways like Telr, Network, or Stripe?",
      a: "Yes. Our e-commerce and custom web builds support Stripe, Telr, PayTabs, Tabby, Tamara, and Apple Pay for seamless GCC checkouts.",
    },
    {
      q: "Do you build bilingual English and Arabic (RTL) websites?",
      a: "Yes. Every corporate and business website can be delivered with full English (LTR) and Arabic (RTL) layouts and SEO.",
    },
    {
      q: "Do you offer ongoing website maintenance and hosting support?",
      a: "Yes. We provide monthly maintenance plans covering uptime monitoring, backups, security patches, and content updates.",
    },
  ],
  "software-development": [
    {
      q: "Can you build custom ERP and CRM software tailored to our workflow?",
      a: "Yes. We design custom ERP, CRM, and business management portals around your exact branches, inventory, approvals, and reporting needs.",
    },
    {
      q: "Do you develop both iOS/Android mobile apps and web applications?",
      a: "Yes. We build cross-platform mobile apps and cloud web applications backed by secure, role-based APIs.",
    },
    {
      q: "Can you integrate with our existing accounting or POS software?",
      a: "Yes. We build REST/webhook integrations with Zoho, QuickBooks, Odoo, Tally, payment gateways, and third-party logistics APIs.",
    },
    {
      q: "Who owns the source code once the software is delivered?",
      a: "You receive 100% ownership of the custom codebase, database schema, and cloud deployment.",
    },
  ],
  "branding-creative-design": [
    {
      q: "What is included in a complete Brand Identity package?",
      a: "We deliver primary and secondary logos, color palette, typography, brand guidelines, social media templates, and stationery/print assets.",
    },
    {
      q: "Do you design product packaging and print catalogues for retail?",
      a: "Yes. We create print-ready packaging dielines, brochures, and company catalogues for retail and B2B distribution across the GCC.",
    },
    {
      q: "How many logo concepts and revisions do we get?",
      a: "We present 3 distinct strategic directions and iterate with structured revision rounds until your team signs off.",
    },
  ],
  "video-production": [
    {
      q: "What types of videos do you produce for brands in Dubai?",
      a: "We produce promotional ad films, Instagram/TikTok Reels, product showcases, corporate profile videos, and AI-assisted video campaigns.",
    },
    {
      q: "Do you handle both editing and AI video production?",
      a: "Yes. Whether you need crisp editing of raw footage or rapid AI-powered product and campaign videos, we handle scripting through final export.",
    },
    {
      q: "Are videos delivered in vertical and horizontal formats?",
      a: "Yes. We deliver 9:16 vertical cuts for Reels/Shorts/TikTok alongside 16:9 widescreen versions for YouTube and websites.",
    },
  ],
  "ai-automation": [
    {
      q: "What can an AI Agent or AI Chatbot do for my business?",
      a: "Our AI agents answer customer enquiries 24/7 in English and Arabic on WhatsApp and your website, qualify leads, book appointments, and sync with your CRM.",
    },
    {
      q: "How does Business Process & Workflow Automation save time?",
      a: "We connect your forms, WhatsApp, CRM, email, and invoicing so repetitive follow-ups, data entry, and reporting happen automatically.",
    },
    {
      q: "Can AI automation integrate with our existing ERP or website?",
      a: "Yes. We build secure API and webhook bridges so AI agents read live product, booking, or order data from your systems.",
    },
  ],
};

export type DynamicServiceItem = {
  slug: string;
  title: string;
  short: string;
  headline: string;
  long: string;
  deliverables: readonly string[];
  faqs: readonly { q: string; a: string }[];
  image: string;
  isBuiltInSlug: boolean;
  isSubService: boolean;
};

const builtInSlugs = new Set<string>(Object.keys(serviceImages));

export function resolveServiceImage(image?: string, slug?: string): string {
  if (image) {
    if (image.startsWith("/uploads/")) {
      return `${BACKEND_URL}${image}`;
    }
    if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("/")) {
      return image;
    }
  }
  if (slug && slug in serviceImages) {
    return serviceImages[slug as ServiceSlug];
  }
  return "/images/1460925895917-afdab827c52f.jpg";
}

function getParentId(doc: BackendServiceDoc): string | null {
  if (!doc.parentService) return null;
  return typeof doc.parentService === "string" ? doc.parentService : doc.parentService._id;
}

export function useDynamicServices(includeSubServices = false): DynamicServiceItem[] {
  const { c, language } = useLanguage();
  const [remote, setRemote] = useState<BackendServiceDoc[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${BACKEND_URL}/api/services`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setRemote(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!remote) {
    return c.services.map((s) => ({
      ...s,
      image: serviceImages[s.slug as ServiceSlug],
      isBuiltInSlug: true,
      isSubService: false,
    }));
  }

  const docs = includeSubServices
    ? remote
    : remote.filter((doc) => !getParentId(doc));

  return docs.map((doc) => {
    const localMatch = c.services.find((s) => s.slug === doc.slug);
    const childTitles = remote
      .filter((child) => getParentId(child) === doc._id)
      .map((child) => child.title);
    const sectionHeadings = (doc.contentSections || [])
      .map((sec) => sec.heading?.trim())
      .filter((h): h is string => Boolean(h));

    const deliverables =
      childTitles.length > 0 && sectionHeadings.length > 0
        ? Array.from(new Set([...childTitles, ...sectionHeadings]))
        : sectionHeadings.length > 0
          ? sectionHeadings
          : childTitles.length > 0
            ? childTitles
            : localMatch?.deliverables || [];

    if (localMatch && language === "ar") {
      return {
        ...localMatch,
        deliverables,
        image: resolveServiceImage(doc.image, doc.slug),
        isBuiltInSlug: builtInSlugs.has(doc.slug),
        isSubService: Boolean(getParentId(doc)),
      };
    }

    return {
      slug: doc.slug,
      title: doc.title || localMatch?.title || doc.slug,
      short: doc.desc || localMatch?.short || "",
      headline: localMatch?.headline || doc.title || doc.slug,
      long: doc.detailedContent || localMatch?.long || doc.desc || "",
      deliverables,
      faqs:
        doc.faqs && doc.faqs.length > 0
          ? doc.faqs
          : localMatch?.faqs || serviceFaqsBySlug[doc.slug] || [],
      image: resolveServiceImage(doc.image, doc.slug),
      isBuiltInSlug: builtInSlugs.has(doc.slug),
      isSubService: Boolean(getParentId(doc)),
    };
  });
}
