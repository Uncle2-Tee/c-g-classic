import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";

type Context = { params: { id: string } };

export async function PATCH(request: NextRequest, { params }: Context) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  let body: { name?: string; description?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid category details." }, { status: 400 }); }
  const name = body.name?.trim();
  const description = body.description?.trim() || null;
  if (!name || name.length > 100) return NextResponse.json({ error: "Enter a category name under 100 characters." }, { status: 400 });
  try {
    const category = await prisma.category.update({ where: { id: params.id }, data: { name, description } });
    revalidatePath("/", "page");
    revalidatePath("/shop", "page");
    revalidatePath("/admin", "page");
    revalidatePath("/admin/categories", "page");
    return NextResponse.json({ category });
  } catch (error) {
    console.error("Could not update category.", error);
    return NextResponse.json({ error: "Could not update this category. The name may already be in use." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  try {
    const category = await prisma.category.findUnique({ where: { id: params.id }, include: { _count: { select: { products: true } } } });
    if (!category) return NextResponse.json({ error: "Category not found." }, { status: 404 });
    if (category._count.products > 0) {
      return NextResponse.json({ error: `This category has ${category._count.products} product(s). Move or delete them before removing the category.` }, { status: 409 });
    }
    await prisma.category.delete({ where: { id: category.id } });
    revalidatePath("/", "page");
    revalidatePath("/shop", "page");
    revalidatePath("/admin", "page");
    revalidatePath("/admin/categories", "page");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete category.", error);
    return NextResponse.json({ error: "Could not delete this category." }, { status: 500 });
  }
}
