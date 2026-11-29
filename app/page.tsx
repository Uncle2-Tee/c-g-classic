import Image from "next/image";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, MessageCircle } from "lucide-react";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";
import { prisma } from "@/src/lib/db";
import ProductCard from "@/src/components/ProductCard";
import DeveloperCredit from "@/src/components/DeveloperCredit";

type FeaturedProduct = Prisma.ProductGetPayload<{
  include: {
    category: { select: { name: true } };
    images: { orderBy: { isMain: "desc" }; take: 1 };
  };
}>;

const photos = {
  hero: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1800&q=85",
  threePiece:
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=85",
  tuxedo:
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85",
};

const fallbackCollections = [
  {
    title: "Three-Piece Suits",
    slug: "three-piece-suits",
    description: "A complete look, tailored with intention.",
    image: photos.threePiece,
  },
  {
    title: "Tuxedos",
    slug: "tuxedos",
    description: "Formalwear for the moments that stay with you.",
    image: photos.tuxedo,
  },
];

type StoreCollection = {
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  products: { images: { url: string }[] }[];
  _count: { products: number };
};

export const dynamic = "force-dynamic";

const whatsappLink = generateWhatsAppLink(
  "Hello, I would like to know more about the C&G Classic collection.",
);

export default async function Home() {
  let featuredProducts: FeaturedProduct[] = [];
  let categories: StoreCollection[] = [];
  try {
    [featuredProducts, categories] = await Promise.all([
      prisma.product.findMany({
        where: { isFeatured: true },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          category: { select: { name: true } },
          images: { orderBy: { isMain: "desc" }, take: 2 },
        },
      }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: {
          name: true,
          slug: true,
          description: true,
          image: true,
          products: {
            where: { images: { some: {} } },
            take: 1,
            orderBy: { createdAt: "desc" },
            select: {
              images: {
                take: 1,
                orderBy: { isMain: "desc" },
                select: { url: true },
              },
            },
          },
          _count: { select: { products: true } },
        },
      }),
    ]);
  } catch (error) {
    console.error("Could not load homepage catalogue content.", error);
  }

  const displayedCollections = categories.length > 0
    ? categories
    : fallbackCollections.map((collection) => ({
        ...collection,
        name: collection.title,
        products: [],
        _count: { products: 0 },
      }));

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <header className="sticky top-0 z-50 border-b border-black/10 bg-[#f5f3ee]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="#top" className="group flex items-center gap-3" aria-label="C&G Classic home">
            <span className="flex h-10 w-10 items-center justify-center border border-[#a88851] font-serif text-[13px] tracking-[-0.08em] text-[#8d7041]">
              C&G
            </span>
            <span className="leading-none">
              <span className="block text-[12px] font-semibold tracking-[0.26em]">C&G CLASSIC</span>
              <span className="mt-1 block text-[9px] tracking-[0.24em] text-black/50">MENSWEAR · ACCRA</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
            <a className="text-[11px] uppercase tracking-[0.18em] text-black/70 transition hover:text-[#9a7846]" href="#collections">Collections</a>
            <a className="text-[11px] uppercase tracking-[0.18em] text-black/70 transition hover:text-[#9a7846]" href="#story">Our story</a>
            <a className="text-[11px] uppercase tracking-[0.18em] text-black/70 transition hover:text-[#9a7846]" href="#locations">Visit us</a>
          </nav>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 bg-[#171717] px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041] sm:flex"
          >
            <MessageCircle size={14} strokeWidth={1.7} />
            WhatsApp us
          </a>
          <a className="flex h-10 w-10 items-center justify-center border border-black/15 md:hidden" href="#collections" aria-label="Browse collections">
            <Menu size={18} strokeWidth={1.5} />
          </a>
        </div>
      </header>

      <section id="top" className="mx-auto grid max-w-[1440px] lg:min-h-[650px] lg:grid-cols-[0.86fr_1.14fr]">
        <div className="flex flex-col justify-center px-6 pb-12 pt-16 sm:px-10 lg:px-16 lg:py-20">
          <p className="mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-[#927447]">
            <span className="h-px w-8 bg-[#a88851]" />
            Tailored in Ghana
          </p>
          <h1 className="max-w-[620px] font-serif text-[52px] font-normal leading-[0.99] tracking-[-0.045em] sm:text-[68px] lg:text-[76px]">
            A sharper way
            <br />
            to <span className="italic text-[#9b7a49]">show up.</span>
          </h1>
          <p className="mt-7 max-w-[410px] text-[14px] leading-7 text-black/60 sm:text-[15px]">
            Considered menswear for the moments that matter and the everyday in between. Find your fit at C&G Classic.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#collections" className="group inline-flex items-center gap-5 bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.17em] text-white transition hover:bg-[#8d7041]">
              Explore collections
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-black/65 transition hover:text-[#8d7041]">
              <MessageCircle size={15} />
              Ask us on WhatsApp
            </a>
          </div>
          <div className="mt-14 flex items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-black/40">
            <ArrowDown size={13} strokeWidth={1.4} />
            Scroll to discover
          </div>
        </div>

        <div className="relative min-h-[430px] overflow-hidden bg-[#dedbd4] sm:min-h-[560px] lg:min-h-[650px]">
          <Image
            src={photos.hero}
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

      <section id="collections" className="border-t border-black/10 bg-[#fbfaf7] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#927447]">Made for your moments</p>
              <h2 className="font-serif text-4xl font-normal tracking-[-0.035em] sm:text-5xl">The collections</h2>
            </div>
            <a href={whatsappLink} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-black/60 transition hover:text-[#927447]">
              Ask about availability <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {displayedCollections.map((collection, index) => (
              <Link key={collection.slug} href={`/shop?category=${encodeURIComponent(collection.slug)}`} className="group relative block overflow-hidden bg-[#dedbd4]">
                <div className="relative aspect-[0.83] overflow-hidden">
                  <Image
                    src={collection.products[0]?.images[0]?.url || collection.image || (collection.slug.toLowerCase().includes("tux") ? photos.tuxedo : photos.threePiece)}
                    alt={`${collection.name} collection`}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.04] motion-reduce:transform-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
                  <span className="absolute left-5 top-5 text-[10px] tracking-[0.2em] text-white/80">{String(index + 1).padStart(2, "0")}</span>
                  <div className="absolute inset-x-5 bottom-5 text-white sm:inset-x-7 sm:bottom-7">
                    <p className="font-serif text-2xl sm:text-[28px]">{collection.name}</p>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <p className="max-w-[230px] text-[12px] leading-5 text-white/75">{collection.description || `${collection._count.products} ${collection._count.products === 1 ? "piece" : "pieces"} to explore.`}</p>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/60 transition group-hover:border-white group-hover:bg-white group-hover:text-black">
                        <ArrowUpRight size={16} strokeWidth={1.4} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="border-t border-black/10 bg-[#f5f3ee] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-[1320px]">
            <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
              <div>
                <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#927447]">A considered selection</p>
                <h2 className="font-serif text-4xl font-normal tracking-[-0.035em] sm:text-5xl">Featured pieces</h2>
              </div>
              <Link href="/shop" className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-black/60 transition hover:text-[#927447]">
                Explore the catalogue <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
              {featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
        </section>
      )}

      <section id="story" className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12">
        <div className="relative min-h-[360px] overflow-hidden bg-[#dedbd4] sm:min-h-[500px]">
          <Image
            src={photos.threePiece}
            alt="The detail and finish of a tailored C&G Classic suit"
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover object-center"
          />
        </div>
        <div className="max-w-[540px] lg:pl-8">
          <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#927447]">The C&G standard</p>
          <h2 className="font-serif text-4xl font-normal leading-[1.08] tracking-[-0.035em] sm:text-5xl">Good style starts with how it feels.</h2>
          <p className="mt-6 text-[14px] leading-7 text-black/60">
            We believe the right suit should feel as natural as it looks. Explore thoughtful cuts, considered details, and pieces selected to help you arrive with confidence.
          </p>
          <a href={whatsappLink} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-3 border-b border-[#a88851] pb-3 text-[10px] font-medium uppercase tracking-[0.17em] transition hover:text-[#927447]">
            Speak with our team <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <section id="locations" className="bg-[#1b1b1a] px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#c4a36d]">Come by</p>
            <h2 className="font-serif text-4xl font-normal tracking-[-0.035em] sm:text-5xl">Find your C&G fit.</h2>
            <p className="mt-4 max-w-[440px] text-[13px] leading-6 text-white/55">Visit our Madina store or get in touch. Delivery is available, and our team is open 24 hours.</p>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-10">
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a36d]">Visit the store</p>
              <p className="mt-2 text-[13px] text-white/80">Madina, Rawlings Circle</p>
              <p className="mt-1 text-[11px] text-white/55">Accra, Ghana · Open 24 hours</p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a36d]">Call us</p>
              <a href="tel:+233536289911" className="mt-2 inline-block text-[13px] text-white/80 transition hover:text-[#c4a36d]">053 628 9911</a>
              <p className="mt-1 text-[11px] text-white/55">Delivery available</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="https://maps.app.goo.gl/8bWhruQ9aTQ8Jwtm9" target="_blank" rel="noreferrer" className="inline-flex h-fit items-center gap-2 border border-white/30 px-4 py-4 text-[10px] uppercase tracking-[0.12em] transition hover:border-[#c4a36d] hover:text-[#c4a36d]">
                Get directions <ArrowUpRight size={14} />
              </a>
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex h-fit items-center gap-2 border border-white/30 px-4 py-4 text-[10px] uppercase tracking-[0.12em] transition hover:border-[#c4a36d] hover:text-[#c4a36d]">
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#1b1b1a] px-5 pb-8 text-white sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-4 border-t border-white/15 pt-6 text-[9px] uppercase tracking-[0.18em] text-white/45 sm:flex-row">
          <span>© {new Date().getFullYear()} C&G Classic</span>
          <span>Tailored in Ghana · Made to be remembered</span>
        </div>
        <div className="mx-auto mt-4 flex max-w-[1320px] items-center justify-between gap-4">
          <Link href="/admin" className="text-[9px] uppercase tracking-[0.16em] text-white/35 transition hover:text-[#c4a36d]">Admin</Link>
          <DeveloperCredit />
        </div>
      </footer>
    </main>
  );
}
