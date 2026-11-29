import Link from "next/link";
import { Prisma } from "@prisma/client";
import { prisma } from "@/src/lib/db";
import CategoryManager from "@/src/components/CategoryManager";
import AdminShell from "@/src/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  let categories: Prisma.CategoryGetPayload<{ include: { _count: { select: { products: true } } } }>[] = [];
  let loadError = "";
  try {
    categories = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  } catch {
    loadError = "Could not load categories. Check the database connection and refresh this page.";
  }

  return <AdminShell section="Categories"><div className="mx-auto max-w-6xl space-y-8"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-[9px] uppercase tracking-[0.2em] text-[#a88851]">Catalogue management</p><h1 className="mt-2 font-serif text-3xl text-[#201e1a]">Categories</h1><p className="mt-2 text-sm text-[#77736b]">Organise your suits into collections customers can browse.</p></div><Link href="/admin/products" className="text-xs underline">Manage products</Link></div>{loadError ? <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-800">{loadError}</p> : <CategoryManager initialCategories={categories} />}</div></AdminShell>;
}
