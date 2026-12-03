import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth";
import cloudinary from "@/src/lib/cloudinary";
import { prisma } from "@/src/lib/db";

type Context = { params: { id: string } };
type ImageInput = { url?: string; publicId?: string; isMain?: boolean; colorName?: string; label?: string };
type VideoInput = { url?: string; publicId?: string };

export async function PUT(request: NextRequest, { params }: Context) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  let body: {
    name?: string; garmentType?: string; description?: string; includedGarments?: string; fabricComposition?: string; fit?: string; countryOfManufacture?: string;
    priceGhs?: string | number; categoryId?: string;
    isFeatured?: boolean; isNew?: boolean; inStock?: boolean; video?: VideoInput | null;
    colors?: { name?: string; hexCode?: string }[]; sizes?: string[]; images?: ImageInput[];
  };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid product data." }, { status: 400 }); }

  const name = body.name?.trim();
  const garmentType = body.garmentType?.trim();
  const description = body.description?.trim();
  const includedGarments = body.includedGarments?.trim() || null;
  const fabricComposition = body.fabricComposition?.trim() || null;
  const fit = body.fit?.trim() || null;
  const countryOfManufacture = body.countryOfManufacture?.trim() || null;
  const categoryId = body.categoryId?.trim();
  const priceText = String(body.priceGhs ?? "").trim();
  const colors = (body.colors ?? []).map((color) => ({ name: color.name?.trim() ?? "", hexCode: color.hexCode?.trim() || null })).filter((color) => color.name);
  const sizes = [...new Set((body.sizes ?? []).map((size) => size.trim()).filter(Boolean))];
  const images = body.images ?? [];
  const video = body.video ?? null;
  if (!name || name.length > 160) return NextResponse.json({ error: "Enter a product name under 160 characters." }, { status: 400 });
  if (!garmentType || garmentType.length > 100) return NextResponse.json({ error: "Enter a garment type under 100 characters." }, { status: 400 });
  if (!description || !categoryId) return NextResponse.json({ error: "A description and category are required." }, { status: 400 });
  if ([includedGarments, fabricComposition, fit].some((value) => value && value.length > 500)) {
    return NextResponse.json({ error: "Product details must be under 500 characters each." }, { status: 400 });
  }
  if (countryOfManufacture && countryOfManufacture.length > 100) {
    return NextResponse.json({ error: "Country of manufacture must be under 100 characters." }, { status: 400 });
  }
  if (!/^\d+(\.\d{1,2})?$/.test(priceText) || Number(priceText) <= 0) return NextResponse.json({ error: "Enter a valid price in Ghana cedis." }, { status: 400 });
  if (images.length > 20 || images.some((image) => !image.url || (image.publicId && !image.publicId.startsWith("cg-classic/products/")))) {
    return NextResponse.json({ error: "One or more product photos are invalid." }, { status: 400 });
  }
  if (video && (!video.url?.startsWith("https://res.cloudinary.com/") || !video.publicId?.startsWith("cg-classic/products/"))) {
    return NextResponse.json({ error: "Upload a valid Cloudinary product video before saving." }, { status: 400 });
  }

  try {
    const current = await prisma.product.findUnique({ where: { id: params.id }, include: { images: { include: { color: true } } } });
    if (!current) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!category) return NextResponse.json({ error: "The selected category no longer exists." }, { status: 400 });

    const oldImageKeys = new Set(current.images.map((image) => `${image.url}|${image.publicId ?? ""}`));
    const newImages = images.filter((image) => !oldImageKeys.has(`${image.url}|${image.publicId ?? ""}`));
    if (newImages.some((image) => !image.publicId)) {
      return NextResponse.json({ error: "Please upload new photos before saving your changes." }, { status: 400 });
    }
    const colorNames = new Set(colors.map((color) => color.name.toLowerCase()));
    if (images.some((image) => image.colorName && !colorNames.has(image.colorName.toLowerCase()))) {
      return NextResponse.json({ error: "A photo is assigned to a colour that is no longer on this product." }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.productColor.deleteMany({ where: { productId: current.id } });
      await tx.productSize.deleteMany({ where: { productId: current.id } });
      await tx.productImage.deleteMany({ where: { productId: current.id } });
      const updated = await tx.product.update({
        where: { id: current.id },
        data: {
          name, garmentType, description, includedGarments, fabricComposition, fit, countryOfManufacture, categoryId,
          priceGhs: new Prisma.Decimal(priceText),
          isFeatured: body.isFeatured === true,
          isNew: body.isNew === true,
          inStock: body.inStock === true,
          videoUrl: video?.url ?? null,
          videoPublicId: video?.publicId ?? null,
          colors: { create: colors },
          sizes: { create: sizes.map((size) => ({ name: size })) },
        },
        include: { colors: { select: { id: true, name: true } } },
      });
      const colorIds = new Map(updated.colors.map((color) => [color.name.toLowerCase(), color.id]));
      if (images.length) {
        await tx.productImage.createMany({ data: images.map((image, index) => ({
          url: image.url!, publicId: image.publicId ?? null,
          isMain: image.isMain === true || (index === 0 && !images.some((entry) => entry.isMain)),
          label: image.label?.trim() || null,
          productId: current.id,
          colorId: image.colorName ? colorIds.get(image.colorName.toLowerCase()) ?? null : null,
        })) });
      }
    });

    const keptKeys = new Set(images.map((image) => `${image.url}|${image.publicId ?? ""}`));
    const removedPublicIds = current.images.filter((image) => image.publicId && !keptKeys.has(`${image.url}|${image.publicId}`)).map((image) => image.publicId!);
    await Promise.allSettled(removedPublicIds.map((publicId) => cloudinary.uploader.destroy(publicId, { resource_type: "image" })));
    if (current.videoPublicId && current.videoPublicId !== video?.publicId) {
      try {
        await cloudinary.uploader.destroy(current.videoPublicId, { resource_type: "video" });
      } catch (error) {
        console.error("Could not remove the previous Cloudinary product video.", error);
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not update product.", error);
    return NextResponse.json({ error: "Could not save changes to this product." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }
  try {
    const product = await prisma.product.findUnique({ where: { id: params.id }, select: { id: true, videoPublicId: true, images: { select: { publicId: true } } } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    await prisma.product.delete({ where: { id: product.id } });
    const publicIds = product.images.map((image) => image.publicId).filter((id): id is string => Boolean(id));
    await Promise.allSettled(publicIds.map((publicId) => cloudinary.uploader.destroy(publicId, { resource_type: "image" })));
    if (product.videoPublicId) {
      try {
        await cloudinary.uploader.destroy(product.videoPublicId, { resource_type: "video" });
      } catch (error) {
        console.error("Could not remove the Cloudinary product video.", error);
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete product.", error);
    return NextResponse.json({ error: "Could not delete this product." }, { status: 500 });
  }
}
