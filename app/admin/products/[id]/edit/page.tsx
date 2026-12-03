import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/src/components/ProductForm";
import AdminShell from "@/src/components/AdminShell";
import { prisma } from "@/src/lib/db";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id: params.id }, include: { colors: true, sizes: true, images: { include: { color: true }, orderBy: { isMain: "desc" } } } }).catch(() => null),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }).catch(() => []),
  ]);
  if (!product) notFound();

  return <AdminShell section="Products"><div className="mx-auto max-w-6xl space-y-8">
    <div><Link href="/admin/products" className="text-[10px] uppercase tracking-[0.14em] text-[#77736b] hover:text-[#a88851]">← All products</Link><p className="mt-5 text-[9px] uppercase tracking-[0.2em] text-[#a88851]">Catalogue management</p><h1 className="mt-2 font-serif text-3xl text-[#201e1a]">Edit product</h1><p className="mt-2 text-sm text-[#77736b]">Update the product details, options, and photo gallery.</p></div>
    {categories.length === 0 ? <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load categories. Check the database and refresh.</p> : <ProductForm categories={categories} initialProduct={{
      id: product.id,
      name: product.name,
      slug: product.slug,
      garmentType: product.garmentType,
      description: product.description,
      includedGarments: product.includedGarments,
      fabricComposition: product.fabricComposition,
      fit: product.fit,
      countryOfManufacture: product.countryOfManufacture,
      priceGhs: product.priceGhs.toString(),
      categoryId: product.categoryId,
      isFeatured: product.isFeatured,
      isNew: product.isNew,
      inStock: product.inStock,
      colors: product.colors.map(({ name, hexCode }) => ({ name, hexCode: hexCode ?? "" })),
      sizes: product.sizes.map(({ name }) => name),
      images: product.images.map((image) => ({ url: image.url, publicId: image.publicId ?? undefined, isMain: image.isMain, colorName: image.color?.name, label: image.label ?? undefined })),
      video: product.videoUrl && product.videoPublicId
        ? { url: product.videoUrl, publicId: product.videoPublicId }
        : null,
    }} />}
  </div></AdminShell>;
}
