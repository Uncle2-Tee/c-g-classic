import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Scissors, Sparkles } from "lucide-react";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";
import RotatingHeroImage from "@/src/components/RotatingHeroImage";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";
import { prisma } from "@/src/lib/db";

const heroImage =
  "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1800&q=85";
const detailImage =
  "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=85";

export default async function Home() {
  const whatsappLink = generateWhatsAppLink(
    "Hello C&G Classic, I’d like to book a fitting at your Madina shop. I’m interested in [suit or occasion], and my preferred day is [day].",
  );
  let heroImages: string[] = [];
  try {
    const products = await prisma.product.findMany({
      where: { inStock: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: { images: { orderBy: { isMain: "desc" }, take: 1 } },
    });
    heroImages = [...new Set(products.flatMap((product) => product.images.map((image) => image.url)))];
  } catch (error) {
    console.error("Could not load homepage hero photos.", error);
  }
  if (heroImages.length === 0) heroImages = [heroImage];

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <SiteHeader />

      <section className="relative isolate mx-auto grid min-h-[calc(100vh-76px)] max-w-[1440px] overflow-hidden bg-[#171717] lg:min-h-[650px] lg:grid-cols-[0.86fr_1.14fr] lg:bg-[#f5f3ee]">
        <div className="absolute inset-0 lg:hidden">
          <RotatingHeroImage images={heroImages} alt="" className="object-cover object-[62%_center]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/45 to-black/80" />
        </div>
        <div className="relative z-10 flex min-h-[calc(100vh-76px)] flex-col justify-end px-6 pb-12 pt-16 text-white sm:px-10 sm:pb-16 lg:min-h-0 lg:justify-center lg:px-16 lg:py-20 lg:text-[#171717]">
          <p className="mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-[#f0dfb8] lg:text-[#927447]"><span className="h-px w-8 bg-[#a88851]" />Featuring Turkish tailored suits</p>
          <h1 className="max-w-[620px] font-serif text-[52px] font-normal leading-[0.99] tracking-[-0.045em] sm:text-[68px] lg:text-[76px]">A sharper way<br />to <span className="italic text-[#f0dfb8] lg:text-[#9b7a49]">show up.</span></h1>
          <p className="mt-7 max-w-[410px] text-[14px] leading-7 text-white/80 sm:text-[15px] lg:text-black/60">Explore a curated collection of suits, including Turkish tailored suits, and book a fitting at our Madina shop.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/shop" className="group inline-flex items-center gap-5 rounded-full bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.17em] text-white shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-0.5 hover:bg-[#8d7041]">Shop Suits<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Link>
            <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-current/20 px-5 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white/90 transition hover:border-[#a88851] hover:text-[#f0dfb8] lg:text-black/65 lg:hover:text-[#8d7041]"><MessageCircle size={15} />Book a Fitting</a>
          </div>
        </div>
        <div className="relative hidden min-h-[650px] overflow-hidden bg-[#dedbd4] lg:block">
          <RotatingHeroImage images={heroImages} alt="A modern tailored suit from C&G Classic" className="object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <div className="absolute bottom-7 left-6 text-white sm:bottom-10 sm:left-10"><p className="text-[9px] uppercase tracking-[0.25em] text-white/75">The C&G point of view</p><p className="mt-2 font-serif text-2xl sm:text-3xl">Confidence, cut to fit.</p></div>
          <span className="absolute right-5 top-5 rounded-full border border-white/50 px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-white sm:right-8 sm:top-8">Madina · Accra, Ghana</span>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div><p className="text-[10px] uppercase tracking-[0.25em] text-[#927447]">The collection</p><h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-[-0.035em] sm:text-5xl">Made for the moments<br className="hidden sm:block" /> that matter.</h2></div>
          <Link href="/shop" className="group inline-flex w-fit items-center gap-3 rounded-full border border-black/15 px-5 py-3 text-[10px] uppercase tracking-[0.16em] transition hover:border-[#927447] hover:text-[#927447]">Explore all suits<ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2">
          <Link href="/shop" className="group relative min-h-[360px] overflow-hidden rounded-[1.5rem] bg-[#dedbd4] sm:min-h-[490px]"><Image src={heroImage} alt="Tailored formalwear from the C&G Classic collection" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" /><div className="absolute bottom-7 left-7 text-white sm:bottom-9 sm:left-9"><p className="text-[9px] uppercase tracking-[0.22em] text-white/70">For every occasion</p><h3 className="mt-2 font-serif text-3xl">The suit edit</h3><span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-[9px] uppercase tracking-[0.16em]">Discover the collection <ArrowRight size={13} /></span></div></Link>
          <Link href="/story" className="group relative min-h-[360px] overflow-hidden rounded-[1.5rem] bg-[#dedbd4] sm:min-h-[490px]"><Image src={detailImage} alt="Details and craftsmanship in a tailored suit" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" /><div className="absolute bottom-7 left-7 text-white sm:bottom-9 sm:left-9"><p className="text-[9px] uppercase tracking-[0.22em] text-white/70">The C&G approach</p><h3 className="mt-2 font-serif text-3xl">Considered in every detail</h3><span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-[9px] uppercase tracking-[0.16em]">Our story <ArrowRight size={13} /></span></div></Link>
        </div>
      </section>

      <section className="bg-[#eae7df]">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20 lg:px-12">
          <div><p className="text-[10px] uppercase tracking-[0.25em] text-[#927447]">The fitting experience</p><h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.035em] sm:text-5xl">A good fit changes everything.</h2><p className="mt-5 max-w-md text-sm leading-7 text-black/60">Find the right look with thoughtful guidance and a personal fitting at our Madina shop.</p><a href={whatsappLink} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:-translate-y-0.5 hover:bg-[#8d7041]"><MessageCircle size={15} />Arrange your fitting<ArrowRight size={14} /></a></div>
          <div className="grid gap-3 sm:grid-cols-3">{[{ icon: Sparkles, title: "Find your style", copy: "Browse a considered range for work, celebrations and everything between." }, { icon: Scissors, title: "Get the right fit", copy: "Visit us in Madina and get personal help choosing your look." }, { icon: MapPin, title: "Come say hello", copy: "Our team is ready to welcome you at our Accra shop." }].map(({ icon: Icon, title, copy }, index) => <article key={title} className="rounded-2xl border border-black/10 bg-[#f5f3ee]/70 p-6 sm:min-h-[225px]"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#927447]"><Icon size={17} strokeWidth={1.5} /></span><p className="mt-7 text-[9px] uppercase tracking-[0.2em] text-[#927447]">0{index + 1}</p><h3 className="mt-2 font-serif text-xl">{title}</h3><p className="mt-2 text-xs leading-6 text-black/55">{copy}</p></article>)}</div>
        </div>
      </section>
      <section className="bg-[#1b1b1a] px-6 py-16 text-center text-white sm:px-10 sm:py-20"><p className="text-[9px] uppercase tracking-[0.25em] text-[#c4a36d]">Your next occasion starts here</p><h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">Step into something<br className="hidden sm:block" /> that feels like you.</h2><p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/60">Explore the collection or talk with our team about your next fitting.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/shop" className="inline-flex items-center gap-3 rounded-full bg-[#f5f3ee] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[#171717] transition hover:-translate-y-0.5 hover:bg-[#c4a36d]">Shop the collection<ArrowRight size={14} /></Link><Link href="/visit" className="inline-flex items-center gap-3 rounded-full border border-white/30 px-6 py-4 text-[10px] uppercase tracking-[0.16em] text-white transition hover:border-[#c4a36d] hover:text-[#c4a36d]">Visit our shop<ArrowUpRight size={14} /></Link></div></section>
      <SiteFooter />
    </main>
  );
}
