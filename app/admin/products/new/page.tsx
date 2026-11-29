import Link from "next/link";
import { prisma } from "@/src/lib/db";
import ProductForm from "@/src/components/ProductForm";
import AdminShell from "@/src/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  let categories: { id: string; name: string }[] = [];
  let loadError = "";
  try {
    categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  } catch {
    loadError = "Could not load product categories. Check the database connection and refresh this page.";
  }

  return <AdminShell section="Products"><div className="mx-auto max-w-6xl space-y-8">
    <div><Link href="/admin/products" className="text-[10px] uppercase tracking-[0.14em] text-[#77736b] hover:text-[#a88851]">← All products</Link><p className="mt-5 text-[9px] uppercase tracking-[0.2em] text-[#a88851]">Catalogue management</p><h1 className="mt-2 font-serif text-3xl text-[#201e1a]">Add a product</h1><p className="mt-2 text-sm text-[#77736b]">Add suit details, available options, and product photography.</p></div>
    {loadError ? <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-800">{loadError}</p> : categories.length === 0 ? <div className="border border-[#e7e3db] bg-white p-6"><h2 className="font-serif text-xl">No categories yet</h2><p className="mt-2 text-sm text-[#77736b]">Add a category in the database before creating a product.</p></div> : <ProductForm categories={categories} />}
  </div></AdminShell>;
}
