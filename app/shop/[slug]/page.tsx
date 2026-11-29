import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { prisma } from "@/src/lib/db";
import ProductDetailClient from "./ProductDetailClient";

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  let product;

  try {
    product = await prisma.product.findUnique({
      where: { slug: params.slug },
      include: {
        category: { select: { name: true } },
        colors: { orderBy: { name: "asc" } },
        sizes: { orderBy: { name: "asc" } },
        images: { orderBy: [{ isMain: "desc" }, { id: "asc" }] },
      },
    });
  } catch (error) {
    console.error("Could not load this product. Check DATABASE_URL and migrations.", error);
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-5 text-[#171717]">
        <div className="max-w-md text-center">
          <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">Catalogue connection needed</p>
          <h1 className="mt-4 font-serif text-3xl">We can’t load this piece yet.</h1>
          <p className="mt-3 text-[12px] leading-6 text-black/55">Connect MySQL and run the Prisma migration to make catalogue products available.</p>
          <Link href="/shop" className="mt-6 inline-flex items-center gap-2 border-b border-[#a88851] pb-2 text-[9px] uppercase tracking-[0.16em]">Back to collection <ArrowLeft size={13} /></Link>
        </div>
      </main>
    );
  }

  if (!product) notFound();

  return (
    <ProductDetailClient
      product={{
        id: product.id,
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceGhs: product.priceGhs.toNumber(),
        inStock: product.inStock,
        category: product.category.name,
        colors: product.colors.map(({ id, name, hexCode }) => ({ id, name, hexCode })),
        sizes: product.sizes.map(({ id, name }) => ({ id, name })),
        images: product.images.map(({ id, url, isMain, colorId }) => ({
          id,
          url,
          isMain,
          colorId,
        })),
      }}
    />
  );
}
