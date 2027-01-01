import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLanguage, pageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import HiringSection from "@/components/sections/HiringSection";
import CtaBand from "@/components/sections/CtaBand";

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  return pageMetadata({
    lang,
    path: "/careers",
    title: lang === "ar" ? "الوظائف" : "Careers",
    description:
      "Join Revoq Technologies — open roles in web development, software engineering, digital marketing, design and AI automation across Dubai and the GCC.",
  });
}

export default async function CareersPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const isAr = lang === "ar";

  return (
    <>
      <PageHero
        eyebrow={isAr ? "الوظائف" : "Careers"}
        title={
          isAr
            ? "انضم إلى فريق يبني منتجات رقمية استثنائية."
            : "Join a team building standout digital products."
        }
        text={
          isAr
            ? "نبحث عن مطورين ومصممين ومسوقين طموحين للعمل معنا في مشاريع دبي ودول الخليج."
            : "We hire ambitious engineers, designers, marketers and AI builders shaping digital growth across Dubai and the GCC."
        }
      />

      <HiringSection index="01" showHeaderLink={false} />

      <CtaBand />
    </>
  );
}

