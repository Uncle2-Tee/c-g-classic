import Link from "next/link";
import { Menu, MessageCircle } from "lucide-react";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";

const navigation = [
  { href: "/shop", label: "Collections" },
  { href: "/story", label: "Our story" },
  { href: "/visit", label: "Visit us" },
];

export default function SiteHeader({ activePath }: { activePath?: string }) {
  const whatsappLink = generateWhatsAppLink(
    "Hello, I would like to know more about the C&G Classic collection.",
  );

  function linkClass(href: string) {
    return `text-[11px] uppercase tracking-[0.18em] transition hover:text-[#9a7846] ${
      activePath === href ? "text-[#927447]" : "text-black/70"
    }`;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-[#f5f3ee]/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="group flex items-center gap-3" aria-label="C&G Classic home">
          <span className="flex h-10 w-10 items-center justify-center border border-[#a88851] font-serif text-[13px] tracking-[-0.08em] text-[#8d7041]">
            C&G
          </span>
          <span className="leading-none">
            <span className="block text-[12px] font-semibold tracking-[0.26em]">C&G CLASSIC</span>
            <span className="mt-1 block text-[9px] tracking-[0.24em] text-black/50">PREMIUM SUITS · ACCRA</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={activePath === item.href ? "page" : undefined}
              className={linkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#8d7041] sm:flex"
          >
            <MessageCircle size={14} strokeWidth={1.7} />
            WhatsApp us
          </a>

          <details className="relative md:hidden">
            <summary
              aria-label="Open navigation menu"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-black/15 transition hover:border-[#927447] hover:text-[#927447] [&::-webkit-details-marker]:hidden"
            >
              <Menu size={18} strokeWidth={1.5} />
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-[calc(100%+0.75rem)] w-56 border border-black/10 bg-[#fbfaf7] p-2 shadow-xl"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={activePath === item.href ? "page" : undefined}
                  className={`block px-4 py-3 text-[10px] uppercase tracking-[0.16em] transition hover:bg-[#f1eee7] ${
                    activePath === item.href ? "text-[#927447]" : "text-black/70"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
