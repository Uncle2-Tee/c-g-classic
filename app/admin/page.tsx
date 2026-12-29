import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ArrowUpRight, Boxes, CircleDollarSign, Package, Tag } from "lucide-react";
import { authOptions } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import AdminSidebar from "@/src/components/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") redirect("/admin/login");

  let stats: { products: number; categories: number; available: number; featured: number };
  let recentProducts: { id: string; name: string; slug: string; createdAt: string }[];

  try {
    const [snapshot] = await prisma.$queryRaw<
      {
        products: number;
        categories: number;
        available: number;
        featured: number;
        recentProducts: { id: string; name: string; slug: string; createdAt: string }[];
      }[]
    >`SELECT
      (SELECT COUNT(*)::int FROM "Product") AS products,
      (SELECT COUNT(*)::int FROM "Category") AS categories,
      (SELECT COUNT(*)::int FROM "Product" WHERE "inStock" = true) AS available,
      (SELECT COUNT(*)::int FROM "Product" WHERE "isFeatured" = true) AS featured,
      COALESCE(
        (
          SELECT json_agg(json_build_object(
            'id', recent."id",
            'name', recent."name",
            'slug', recent."slug",
            'createdAt', recent."createdAt"
          ))
          FROM (
            SELECT "id", "name", "slug", "createdAt"
            FROM "Product"
            ORDER BY "createdAt" DESC
            LIMIT 5
          ) AS recent
        ),
        '[]'::json
      ) AS "recentProducts"`;

    stats = {
      products: snapshot.products,
      categories: snapshot.categories,
      available: snapshot.available,
      featured: snapshot.featured,
    };
    recentProducts = snapshot.recentProducts;
  } catch (error) {
    console.error("Could not load the admin dashboard.", error);
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-5 text-[#171717]">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-3xl">Dashboard unavailable</h1>
          <p className="mt-3 text-[12px] leading-6 text-black/55">Check the Supabase PostgreSQL connection and make sure the Prisma migrations have completed.</p>
          <Link href="/admin/login" className="mt-6 inline-block border-b border-[#a88851] pb-2 text-[9px] uppercase tracking-[0.16em]">Return to sign in</Link>
        </div>
      </main>
    );
  }

  const cards = [
    { label: "Total products", value: stats.products, icon: Package },
    { label: "Categories", value: stats.categories, icon: Tag },
    { label: "Available", value: stats.available, icon: Boxes },
    { label: "Featured", value: stats.featured, icon: CircleDollarSign },
  ];

  return (
    <div className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <header className="flex h-[76px] items-center justify-between border-b border-black/10 px-5 sm:px-8 lg:px-10">
        <span className="text-[9px] uppercase tracking-[0.18em] text-black/45">Administration · Overview</span>
        <span className="text-[11px] text-black/70">{session.user.name ?? session.user.email}</span>
      </header>
      <div className="lg:flex">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-[#927447]">C&G Classic</p>
              <h1 className="font-serif text-4xl font-normal tracking-[-0.035em]">Good to see you.</h1>
              <p className="mt-2 text-[12px] text-black/50">Here’s a snapshot of your catalogue.</p>
            </div>
            <Link href="/shop" className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-3 text-[9px] uppercase tracking-[0.15em] transition hover:border-[#a88851]">
              View storefront <ArrowUpRight size={14} />
            </Link>
          </div>

          <section aria-label="Catalogue summary" className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, icon: Icon }) => (
              <article key={label} className="border border-black/10 bg-[#fbfaf7] p-5">
                <div className="flex items-center justify-between text-[#927447]">
                  <span className="text-[9px] uppercase tracking-[0.15em] text-black/45">{label}</span>
                  <Icon size={16} strokeWidth={1.5} />
                </div>
                <p className="mt-5 font-serif text-4xl">{value}</p>
              </article>
            ))}
          </section>

          <section className="mt-8 border border-black/10 bg-[#fbfaf7]">
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[9px] uppercase tracking-[0.16em] text-[#927447]">Catalogue</p>
                <h2 className="mt-1 font-serif text-2xl">Recently added</h2>
              </div>
              <span className="text-[9px] uppercase tracking-[0.14em] text-black/40">Latest 5</span>
            </div>
            {recentProducts.length ? (
              <ul className="divide-y divide-black/10">
                {recentProducts.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-[12px]">{product.name}</p>
                      <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-black/40">Added {new Date(product.createdAt).toLocaleDateString("en-GH")}</p>
                    </div>
                    <Link href={`/shop/${product.slug}`} className="text-[9px] uppercase tracking-[0.14em] text-[#927447] hover:underline">View</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-[12px] text-black/50 sm:px-6">No products yet.</p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
