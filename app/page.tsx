import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";

const heroImage =
  "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1800&q=85";

export default function Home() {
  const whatsappLink = generateWhatsAppLink(
    "Hello C&G Classic, I’d like to book a fitting at your Madina shop. I’m interested in [suit or occasion], and my preferred day is [day].",
  );

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <SiteHeader />

      <section className="relative isolate mx-auto grid min-h-[calc(100vh-76px)] max-w-[1440px] overflow-hidden bg-[#171717] lg:min-h-[650px] lg:grid-cols-[0.86fr_1.14fr] lg:bg-[#f5f3ee]">
        <div className="absolute inset-0 lg:hidden">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-[62%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/45 to-black/80" />
        </div>

        <div className="relative z-10 flex min-h-[calc(100vh-76px)] flex-col justify-end px-6 pb-12 pt-16 text-white sm:px-10 sm:pb-16 lg:min-h-0 lg:justify-center lg:px-16 lg:py-20 lg:text-[#171717]">
          <p className="mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-[#f0dfb8] lg:text-[#927447]">
            <span className="h-px w-8 bg-[#a88851]" />
            Featuring Turkish tailored suits
          </p>
          <h1 className="max-w-[620px] font-serif text-[52px] font-normal leading-[0.99] tracking-[-0.045em] sm:text-[68px] lg:text-[76px]">
            A sharper way
            <br />
            to <span className="italic text-[#f0dfb8] lg:text-[#9b7a49]">show up.</span>
          </h1>
          <p className="mt-7 max-w-[410px] text-[14px] leading-7 text-white/80 sm:text-[15px] lg:text-black/60">
            Explore a curated collection of suits, including Turkish tailored suits, and book a fitting at our Madina shop.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-5 bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.17em] text-white transition hover:bg-[#8d7041]"
            >
              Shop Suits
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white/90 transition hover:text-[#f0dfb8] lg:text-black/65 lg:hover:text-[#8d7041]"
            >
              <MessageCircle size={15} />
              Book a Fitting in Madina
            </a>
          </div>
        </div>

        <div className="relative hidden min-h-[650px] overflow-hidden bg-[#dedbd4] lg:block">
          <Image
            src={heroImage}
            alt="A modern tailored suit from C&G Classic"
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <div className="absolute bottom-7 left-6 text-white sm:bottom-10 sm:left-10">
            <p className="text-[9px] uppercase tracking-[0.25em] text-white/75">The C&G point of view</p>
            <p className="mt-2 font-serif text-2xl sm:text-3xl">Confidence, cut to fit.</p>
          </div>
          <span className="absolute right-5 top-5 border border-white/50 px-3 py-2 text-[9px] uppercase tracking-[0.2em] text-white sm:right-8 sm:top-8">
            Madina · Accra, Ghana
          </span>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
