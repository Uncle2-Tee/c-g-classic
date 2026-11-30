import Link from "next/link";
import DeveloperCredit from "@/src/components/DeveloperCredit";

export default function SiteFooter() {
  return (
    <footer className="bg-[#1b1b1a] px-5 pb-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
        <span className="text-[9px] uppercase tracking-[0.18em] text-white/45">
          © {new Date().getFullYear()} C&G Classic
        </span>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3">
          <Link href="/" className="text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-[#c4a36d]">Home</Link>
          <Link href="/shop" className="text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-[#c4a36d]">Collections</Link>
          <Link href="/story" className="text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-[#c4a36d]">Our story</Link>
          <Link href="/visit" className="text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-[#c4a36d]">Visit us</Link>
        </nav>
      </div>
      <div className="mx-auto mt-4 flex max-w-[1320px] items-center justify-between gap-4">
        <Link href="/admin" className="text-[9px] uppercase tracking-[0.16em] text-white/35 transition hover:text-[#c4a36d]">Admin</Link>
        <DeveloperCredit />
      </div>
    </footer>
  );
}
