import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";

export const metadata: Metadata = {
  title: "Our Story | C&G Classic",
  description: "Discover the C&G Classic approach to considered tailoring and modern style.",
};

const storyImage =
  "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=85";

export default function StoryPage() {
  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <SiteHeader activePath="/story" />
      <section className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-12 lg:py-20">
        <div className="relative min-h-[340px] overflow-hidden bg-[#dedbd4] sm:min-h-[480px] lg:min-h-[620px]">
          <Image
            src={storyImage}
            alt="A carefully tailored suit, representing the C&G Classic standard"
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover object-center"
          />
        </div>
        <div className="max-w-[560px] lg:pl-4">
          <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#927447]">The C&G standard</p>
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
            Good style starts with how it feels.
          </h1>
          <p className="mt-6 text-[14px] leading-7 text-black/60">
            We believe the right suit should feel as natural as it looks. C&G Classic brings together thoughtful cuts, considered details, and premium suits selected to help you arrive with confidence.
          </p>
          <p className="mt-5 text-[14px] leading-7 text-black/60">
            From meaningful celebrations to the everyday in between, our collection is chosen to make getting dressed feel effortless.
          </p>
          <Link
            href="/shop"
            className="group mt-8 inline-flex items-center gap-4 bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.17em] text-white transition hover:bg-[#8d7041]"
          >
            Explore collections
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
