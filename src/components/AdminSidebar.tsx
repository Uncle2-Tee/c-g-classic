import Link from "next/link";
import SignOutButton from "@/src/components/SignOutButton";

export default function AdminSidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#1b1b1a] p-5 text-white sm:p-6 lg:min-h-[calc(100vh-76px)] lg:w-[240px]">
      <Link href="/" className="mb-8 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center border border-[#a88851] font-serif text-[12px] tracking-[-0.08em] text-[#d2b47d]">C&G</span>
        <span className="text-[10px] font-semibold tracking-[0.2em]">C&G CLASSIC</span>
      </Link>
      <p className="mb-3 text-[8px] uppercase tracking-[0.2em] text-white/35">Workspace</p>
      <Link href="/admin" prefetch={false} className="border-l-2 border-[#c4a36d] bg-white/5 px-3 py-3 text-[10px] uppercase tracking-[0.14em] text-white">
        Overview
      </Link>
      <Link href="/admin/products" prefetch={false} className="mt-1 border-l-2 border-transparent px-3 py-3 text-[10px] uppercase tracking-[0.14em] text-white/70 transition hover:border-[#c4a36d] hover:bg-white/5 hover:text-white">
        Products
      </Link>
      <Link href="/admin/categories" prefetch={false} className="mt-1 border-l-2 border-transparent px-3 py-3 text-[10px] uppercase tracking-[0.14em] text-white/70 transition hover:border-[#c4a36d] hover:bg-white/5 hover:text-white">
        Categories
      </Link>
      <Link href="/admin/account" prefetch={false} className="mt-1 border-l-2 border-transparent px-3 py-3 text-[10px] uppercase tracking-[0.14em] text-white/70 transition hover:border-[#c4a36d] hover:bg-white/5 hover:text-white">
        Account
      </Link>
      <div className="mt-auto border-t border-white/15 pt-5">
        <p className="mb-4 text-[9px] text-white/40">Administrator account</p>
        <SignOutButton />
      </div>
    </aside>
  );
}
