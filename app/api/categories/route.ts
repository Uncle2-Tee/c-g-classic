import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `category-${Date.now()}`;
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  let body: { name?: string; description?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid category details." }, { status: 400 }); }
  const name = body.name?.trim();
  const description = body.description?.trim() || null;
  if (!name || name.length > 100) return NextResponse.json({ error: "Enter a category name under 100 characters." }, { status: 400 });
  try {
    const base = slugify(name);
    let slug = base;
    for (let number = 2; await prisma.category.findUnique({ where: { slug }, select: { id: true } }); number += 1) slug = `${base}-${number}`;
    const category = await prisma.category.create({ data: { name, slug, description } });
    revalidatePath("/", "page");
    revalidatePath("/shop", "page");
    revalidatePath("/admin", "page");
    revalidatePath("/admin/categories", "page");
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Could not create category.", error);
    return NextResponse.json({ error: "Could not create this category. The name may already be in use." }, { status: 500 });
  }
}
