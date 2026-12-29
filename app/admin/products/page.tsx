import Link from "next/link";
import { Prisma } from "@prisma/client";
import DeleteProductButton from "@/src/components/DeleteProductButton";
import AdminShell from "@/src/components/AdminShell";
import { prisma } from "@/src/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  let products: Prisma.ProductGetPayload<{ include: { category: { select: { name: true } }; images: { where: { isMain: true }; take: 1 } } }>[] = [];
  let loadError = "";
  try {
    products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: { select: { name: true } }, images: { where: { isMain: true }, take: 1 } },
    });
  } catch {
    loadError = "Could not load products. Check the database connection and refresh this page.";
  }

  return <AdminShell section="Products"><div className="mx-auto max-w-6xl space-y-8">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-[9px] uppercase tracking-[0.2em] text-[#a88851]">Catalogue management</p><h1 className="mt-2 font-serif text-3xl text-[#201e1a]">Products</h1><p className="mt-2 text-sm text-[#77736b]">{products.length} {products.length === 1 ? "product" : "products"} in your catalogue</p><Link href="/admin/categories" className="mt-3 inline-block text-xs underline">Manage categories</Link></div><Link href="/admin/products/new" className="rounded-full bg-[#1b1b1a] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">Add product</Link></div>
    {loadError ? <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-800">{loadError}</p> : products.length === 0 ? <div className="border border-[#e7e3db] bg-white px-6 py-16 text-center"><p className="font-serif text-2xl">Your catalogue is ready for its first product.</p><p className="mt-2 text-sm text-[#77736b]">Add a suit to make it available in the shop.</p><Link href="/admin/products/new" className="mt-6 inline-block rounded-full border border-[#a88851] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em]">Add your first product</Link></div> : <div className="overflow-x-auto border border-[#e7e3db] bg-white"><table className="w-full min-w-[820px] text-left"><thead className="border-b border-[#e7e3db] bg-[#f8f7f4] text-[9px] uppercase tracking-[0.14em] text-[#77736b]"><tr><th className="px-5 py-4 font-medium">Product</th><th className="px-5 py-4 font-medium">Category</th><th className="px-5 py-4 font-medium">Price</th><th className="px-5 py-4 font-medium">Availability</th><th className="px-5 py-4 font-medium">Actions</th></tr></thead><tbody>{products.map((product) => <tr key={product.id} className="border-b border-[#eeeae2] last:border-0"><td className="px-5 py-4"><div className="flex items-center gap-3">{product.images[0] ? <img src={product.images[0].url} alt="" className="h-14 w-11 object-cover" /> : <div className="h-14 w-11 bg-[#efede8]" />}<div><p className="font-serif text-sm text-[#201e1a]">{product.name}</p><p className="mt-1 text-[10px] text-[#89857e]">/{product.slug}</p></div></div></td><td className="px-5 py-4 text-xs text-[#58554f]">{product.category.name}</td><td className="px-5 py-4 text-xs">GH₵ {Number(product.priceGhs).toLocaleString()}</td><td className="px-5 py-4"><span className={`text-[9px] uppercase tracking-wider ${product.inStock ? "text-green-800" : "text-[#77736b]"}`}>{product.inStock ? "In stock" : "Out of stock"}</span></td><td className="px-5 py-4"><div className="flex items-center gap-4"><Link href={`/admin/products/${product.id}/edit`} className="text-xs underline">Edit</Link><Link href={`/shop/${product.slug}`} target="_blank" className="text-xs underline">View ↗</Link><DeleteProductButton id={product.id} name={product.name} /></div></td></tr>)}</tbody></table></div>}
  </div></AdminShell>;
}
