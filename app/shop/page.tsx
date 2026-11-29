import Link from "next/link";
import { Prisma } from "@prisma/client";
import { ArrowLeft, Search } from "lucide-react";
import { prisma } from "@/src/lib/db";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";
import ProductCard from "@/src/components/ProductCard";
import CollectionGallery from "@/src/components/CollectionGallery";

type ShopSearchParams = {
  q?: string;
  category?: string;
  color?: string;
  size?: string;
  minPrice?: string;
  maxPrice?: string;
  available?: string;
  sort?: string;
};

type ShopProduct = Prisma.ProductGetPayload<{
  include: {
    category: { select: { name: true } };
    images: { orderBy: { isMain: "desc" } };
    colors: true;
    sizes: true;
  };
}>;

type ShopCategory = { name: string; slug: string };

function parsePrice(value?: string): Prisma.Decimal | undefined {
  if (!value) return undefined;
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue < 0) return undefined;
  return new Prisma.Decimal(value);
}

export default async function ShopPage({
  searchParams = {},
}: {
  searchParams?: ShopSearchParams;
}) {
  const query = searchParams.q?.trim();
  const minPrice = parsePrice(searchParams.minPrice);
  const maxPrice = parsePrice(searchParams.maxPrice);
  const priceGhs: Prisma.DecimalFilter = {};

  if (minPrice) priceGhs.gte = minPrice;
  if (maxPrice) priceGhs.lte = maxPrice;

  const where: Prisma.ProductWhereInput = {
    ...(query
      ? {
          OR: [
            { name: { contains: query } },
            { description: { contains: query } },
          ],
        }
      : {}),
    ...(searchParams.category
      ? { category: { slug: searchParams.category } }
      : {}),
    ...(searchParams.color
      ? { colors: { some: { name: { contains: searchParams.color.trim() } } } }
      : {}),
    ...(searchParams.size
      ? { sizes: { some: { name: { contains: searchParams.size.trim() } } } }
      : {}),
    ...(minPrice || maxPrice ? { priceGhs } : {}),
    ...(searchParams.available === "1" ? { inStock: true } : {}),
  };

  const sort = searchParams.sort;
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price-low"
      ? { priceGhs: "asc" }
      : sort === "price-high"
        ? { priceGhs: "desc" }
        : sort === "oldest"
          ? { createdAt: "asc" }
          : sort === "featured"
            ? { isFeatured: "desc" }
            : { createdAt: "desc" };

  let products: ShopProduct[] = [];
  let categories: ShopCategory[] = [];
  let databaseReady = true;

  try {
    [products, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        include: {
          category: { select: { name: true } },
          images: {
            orderBy: { isMain: "desc" },
            take: searchParams.category ? undefined : 2,
          },
          colors: true,
          sizes: true,
        },
      }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { name: true, slug: true },
      }),
    ]);
  } catch (error) {
    databaseReady = false;
    console.error("Could not load the shop catalogue. Check DATABASE_URL and migrations.", error);
  }

  const generalEnquiry = generateWhatsAppLink(
    "Hello, I would like to enquire about the C&G Classic collection.",
  );
  const selectedCategory = categories.find((category) => category.slug === searchParams.category);

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <header className="border-b border-black/10 bg-[#f5f3ee]">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3" aria-label="C&G Classic home">
            <span className="flex h-10 w-10 items-center justify-center border border-[#a88851] font-serif text-[13px] tracking-[-0.08em] text-[#8d7041]">C&G</span>
            <span>
              <span className="block text-[12px] font-semibold tracking-[0.26em]">C&G CLASSIC</span>
              <span className="mt-1 block text-[9px] tracking-[0.24em] text-black/50">MENSWEAR · ACCRA</span>
            </span>
          </Link>
          <nav className="flex items-center gap-5 sm:gap-8" aria-label="Shop navigation">
            <Link href="/" className="hidden text-[10px] uppercase tracking-[0.16em] text-black/60 transition hover:text-[#927447] sm:block">Home</Link>
            <a href={generalEnquiry} target="_blank" rel="noreferrer" className="bg-[#171717] px-4 py-3 text-[9px] uppercase tracking-[0.15em] text-white transition hover:bg-[#8d7041] sm:px-5 sm:text-[10px]">WhatsApp us</a>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-[1440px] px-5 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-16 lg:px-12">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-black/50 transition hover:text-[#927447]">
          <ArrowLeft size={13} /> Back to home
        </Link>
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#927447]">C&G Classic · Madina, Accra</p>
            <h1 className="font-serif text-5xl font-normal tracking-[-0.04em] sm:text-6xl">{selectedCategory?.name ?? "The collection"}</h1>
          </div>
          <p className="max-w-[390px] text-[13px] leading-6 text-black/55">
            {selectedCategory ? "Tap a suit to open its photos. Scroll through the collection and swipe to see each look." : "Considered suits and modern essentials, selected for the way you want to show up."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 sm:pb-24 lg:px-12">
        <form action="/shop" method="get" className="mb-9 border-y border-black/10 py-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_0.8fr_0.8fr_0.8fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
              <input name="q" defaultValue={query} placeholder="Search the collection" className="h-11 w-full border border-black/15 bg-transparent pl-9 pr-3 text-[12px] outline-none transition placeholder:text-black/40 focus:border-[#a88851]" />
            </label>
            <label>
              <span className="sr-only">Category</span>
              <select name="category" defaultValue={searchParams.category ?? ""} className="h-11 w-full border border-black/15 bg-[#f5f3ee] px-3 text-[11px] outline-none focus:border-[#a88851]">
                <option value="">All categories</option>
                {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Colour</span>
              <input name="color" defaultValue={searchParams.color} placeholder="Colour" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
            </label>
            <label>
              <span className="sr-only">Size</span>
              <input name="size" defaultValue={searchParams.size} placeholder="Size" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
            </label>
            <label>
              <span className="sr-only">Minimum price in Ghana cedis</span>
              <input name="minPrice" inputMode="decimal" defaultValue={searchParams.minPrice} placeholder="Min GH₵" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
            </label>
            <label>
              <span className="sr-only">Maximum price in Ghana cedis</span>
              <input name="maxPrice" inputMode="decimal" defaultValue={searchParams.maxPrice} placeholder="Max GH₵" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
            </label>
            <button type="submit" className="h-11 bg-[#171717] px-5 text-[9px] uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041]">Filter</button>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-black/55">
              <input type="checkbox" name="available" value="1" defaultChecked={searchParams.available === "1"} className="accent-[#927447]" />
              Available now
            </label>
            <div className="flex items-center gap-3">
              <label htmlFor="sort" className="text-[9px] uppercase tracking-[0.16em] text-black/45">Sort</label>
              <select id="sort" name="sort" defaultValue={searchParams.sort ?? "newest"} className="h-9 border border-black/15 bg-[#f5f3ee] px-3 text-[10px] outline-none focus:border-[#a88851]">
                <option value="newest">Newest arrivals</option>
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="oldest">Oldest</option>
              </select>
              <Link href="/shop" className="text-[9px] uppercase tracking-[0.16em] text-black/45 underline underline-offset-4 transition hover:text-[#927447]">Clear</Link>
            </div>
          </div>
        </form>

        {!databaseReady ? (
          <div className="border border-black/10 bg-[#fbfaf7] px-6 py-16 text-center sm:py-20">
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">Catalogue connection needed</p>
            <h2 className="mt-4 font-serif text-3xl">Your collection will appear here.</h2>
            <p className="mx-auto mt-3 max-w-[470px] text-[12px] leading-6 text-black/55">
              Connect MySQL with DATABASE_URL, run the Prisma migration, then seed or add products from the admin dashboard.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="border border-black/10 bg-[#fbfaf7] px-6 py-16 text-center sm:py-20">
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">{query || searchParams.category || searchParams.color || searchParams.size ? "No matching pieces" : "A considered collection"}</p>
            <h2 className="mt-4 font-serif text-3xl">{query || searchParams.category || searchParams.color || searchParams.size ? "Try adjusting your filters." : "New pieces are on their way."}</h2>
            <p className="mx-auto mt-3 max-w-[440px] text-[12px] leading-6 text-black/55">For current availability, message our team and we’ll be happy to help.</p>
            <a href={generalEnquiry} target="_blank" rel="noreferrer" className="mt-6 inline-flex bg-[#171717] px-5 py-4 text-[9px] uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041]">Ask on WhatsApp</a>
          </div>
        ) : (
          <>
            <p className="mb-5 text-[10px] uppercase tracking-[0.14em] text-black/45">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
            {searchParams.category ? (
              <CollectionGallery collectionName={selectedCategory?.name ?? "The collection"} products={products.map((product) => ({
                id: product.id,
                slug: product.slug,
                name: product.name,
                description: product.description,
                priceGhs: Number(product.priceGhs),
                inStock: product.inStock,
                category: product.category,
                images: product.images,
                colors: product.colors,
                sizes: product.sizes,
              }))} />
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
