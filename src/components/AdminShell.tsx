import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AdminSidebar from "@/src/components/AdminSidebar";
import { ReactNode } from "react";

export default function AdminShell({ section, children }: { section: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <header className="flex min-h-[76px] items-center justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-8 lg:px-10">
        <span className="text-[9px] uppercase tracking-[0.18em] text-black/50">Administration <span aria-hidden="true">/</span> {section}</span>
        <Link href="/shop" className="inline-flex items-center gap-2 border border-black/15 px-4 py-3 text-[9px] uppercase tracking-[0.15em] transition hover:border-[#a88851]">
          View storefront <ArrowUpRight size={14} />
        </Link>
      </header>
      <div className="lg:flex">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
