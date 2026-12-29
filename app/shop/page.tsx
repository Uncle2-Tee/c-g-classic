import Link from "next/link";
import { Prisma } from "@prisma/client";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/src/lib/db";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";
import ProductCard from "@/src/components/ProductCard";
import CollectionGallery from "@/src/components/CollectionGallery";
import ShopFilters from "@/src/components/ShopFilters";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";

type ShopSearchParams = {
  q?: string;
  type?: string;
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
            { garmentType: { contains: query } },
          ],
        }
      : {}),
    ...(searchParams.type ? { garmentType: searchParams.type } : {}),
    ...(searchParams.category
      ? { category: { slug: searchParams.category } }
      : {}),
    ...(searchParams.color
      ? { colors: { some: { name: searchParams.color.trim() } } }
      : {}),
    ...(searchParams.size
      ? { sizes: { some: { name: searchParams.size.trim() } } }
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
  let garmentTypes: string[] = [];
  let colors: string[] = [];
  let sizes: string[] = [];
  let databaseReady = true;

  try {
    const [loadedProducts, loadedCategories, typeRows, colorRows, sizeRows] = await Promise.all([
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
      prisma.product.findMany({
        distinct: ["garmentType"],
        orderBy: { garmentType: "asc" },
        select: { garmentType: true },
      }),
      prisma.productColor.findMany({
        distinct: ["name"],
        orderBy: { name: "asc" },
        select: { name: true },
      }),
      prisma.productSize.findMany({
        distinct: ["name"],
        orderBy: { name: "asc" },
        select: { name: true },
      }),
    ]);
    products = loadedProducts;
    categories = loadedCategories;
    garmentTypes = [...new Set(typeRows.map(({ garmentType }) => garmentType))];
    colors = [...new Set(colorRows.map(({ name }) => name))];
    sizes = [...new Set(sizeRows.map(({ name }) => name))];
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
      <SiteHeader activePath="/shop" />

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
        <div className="flex flex-col">
          <div className="order-2 lg:order-1">
            <ShopFilters
              query={query}
              type={searchParams.type}
              color={searchParams.color}
              size={searchParams.size}
              minPrice={searchParams.minPrice}
              maxPrice={searchParams.maxPrice}
              available={searchParams.available === "1"}
              sort={searchParams.sort}
              garmentTypes={garmentTypes}
              colors={colors}
              sizes={sizes}
            />
          </div>
          <div className="order-1 lg:order-2">
        {!databaseReady ? (
          <div className="border border-black/10 bg-[#fbfaf7] px-6 py-16 text-center sm:py-20">
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">Catalogue connection needed</p>
            <h2 className="mt-4 font-serif text-3xl">Your collection will appear here.</h2>
            <p className="mx-auto mt-3 max-w-[470px] text-[12px] leading-6 text-black/55">
              Connect Supabase PostgreSQL with DATABASE_URL, run the Prisma migrations, then seed or add products from the admin dashboard.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="border border-black/10 bg-[#fbfaf7] px-6 py-16 text-center sm:py-20">
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">{query || searchParams.type || searchParams.category || searchParams.color || searchParams.size ? "No matching pieces" : "A considered collection"}</p>
            <h2 className="mt-4 font-serif text-3xl">{query || searchParams.type || searchParams.category || searchParams.color || searchParams.size ? "Try adjusting your filters." : "New pieces are on their way."}</h2>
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
                garmentType: product.garmentType,
                description: product.description,
                includedGarments: product.includedGarments,
                fabricComposition: product.fabricComposition,
                fit: product.fit,
                priceGhs: Number(product.priceGhs),
                inStock: product.inStock,
                category: { name: product.garmentType },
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
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
