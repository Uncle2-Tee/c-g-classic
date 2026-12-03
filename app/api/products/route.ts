import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";

type ProductImageInput = {
  url: string;
  publicId: string;
  isMain?: boolean;
  colorName?: string;
  label?: string;
};
type ProductVideoInput = { url?: string; publicId?: string };

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  let body: {
    name?: string;
    garmentType?: string;
    description?: string;
    includedGarments?: string;
    fabricComposition?: string;
    fit?: string;
    countryOfManufacture?: string;
    priceGhs?: string | number;
    categoryId?: string;
    isFeatured?: boolean;
    isNew?: boolean;
    inStock?: boolean;
    colors?: { name?: string; hexCode?: string }[];
    sizes?: string[];
    images?: ProductImageInput[];
    video?: ProductVideoInput | null;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid product data." }, { status: 400 });
  }

  const name = body.name?.trim();
  const garmentType = body.garmentType?.trim();
  const description = body.description?.trim();
  const includedGarments = body.includedGarments?.trim() || null;
  const fabricComposition = body.fabricComposition?.trim() || null;
  const fit = body.fit?.trim() || null;
  const countryOfManufacture = body.countryOfManufacture?.trim() || null;
  const categoryId = body.categoryId?.trim();
  const priceText = String(body.priceGhs ?? "").trim();
  const colors = (body.colors ?? [])
    .map((color) => ({ name: color.name?.trim() ?? "", hexCode: color.hexCode?.trim() || null }))
    .filter((color) => color.name);
  const sizes = [...new Set((body.sizes ?? []).map((size) => size.trim()).filter(Boolean))];
  const images = body.images ?? [];
  const video = body.video ?? null;

  if (!name || name.length > 160) {
    return NextResponse.json({ error: "Enter a product name under 160 characters." }, { status: 400 });
  }
  if (!garmentType || garmentType.length > 100) {
    return NextResponse.json({ error: "Enter a garment type under 100 characters." }, { status: 400 });
  }
  if (!description) {
    return NextResponse.json({ error: "Enter a product description." }, { status: 400 });
  }
  if ([includedGarments, fabricComposition, fit].some((value) => value && value.length > 500)) {
    return NextResponse.json({ error: "Product details must be under 500 characters each." }, { status: 400 });
  }
  if (countryOfManufacture && countryOfManufacture.length > 100) {
    return NextResponse.json({ error: "Country of manufacture must be under 100 characters." }, { status: 400 });
  }
  if (!categoryId) {
    return NextResponse.json({ error: "Choose a category." }, { status: 400 });
  }
  if (!/^\d+(\.\d{1,2})?$/.test(priceText) || Number(priceText) <= 0) {
    return NextResponse.json({ error: "Enter a valid price in Ghana cedis." }, { status: 400 });
  }
  if (images.length > 20 || images.some((image) => !image.url || !image.publicId || !image.publicId.startsWith("cg-classic/products/"))) {
    return NextResponse.json({ error: "Upload valid product images before publishing." }, { status: 400 });
  }
  if (video && (!video.url?.startsWith("https://res.cloudinary.com/") || !video.publicId?.startsWith("cg-classic/products/"))) {
    return NextResponse.json({ error: "Upload a valid Cloudinary product video before publishing." }, { status: 400 });
  }

  try {
    const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!category) return NextResponse.json({ error: "The selected category no longer exists." }, { status: 400 });

    const baseSlug = slugify(name) || `product-${Date.now()}`;
    let slug = baseSlug;
    for (let suffix = 2; await prisma.product.findUnique({ where: { slug }, select: { id: true } }); suffix += 1) {
      slug = `${baseSlug}-${suffix}`;
    }

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name,
          garmentType,
          slug,
          description,
          includedGarments,
          fabricComposition,
          fit,
          countryOfManufacture,
          priceGhs: new Prisma.Decimal(priceText),
          categoryId,
          isFeatured: body.isFeatured === true,
          isNew: body.isNew !== false,
          inStock: body.inStock !== false,
          videoUrl: video?.url ?? null,
          videoPublicId: video?.publicId ?? null,
          colors: { create: colors },
          sizes: { create: sizes.map((size) => ({ name: size })) },
        },
        include: { colors: { select: { id: true, name: true } } },
      });

      const colorIds = new Map(product.colors.map((color) => [color.name.toLowerCase(), color.id]));
      if (images.length) {
        await tx.productImage.createMany({
          data: images.map((image, index) => ({
            url: image.url,
            publicId: image.publicId,
            label: image.label?.trim() || null,
            isMain: image.isMain === true || (index === 0 && !images.some((item) => item.isMain)),
            productId: product.id,
            colorId: image.colorName ? colorIds.get(image.colorName.toLowerCase()) ?? null : null,
          })),
        });
      }

      return product;
    });

    return NextResponse.json({ id: result.id, slug: result.slug }, { status: 201 });
  } catch (error) {
    console.error("Could not create the product.", error);
    return NextResponse.json({ error: "Could not save this product. Please try again." }, { status: 500 });
  }
}
