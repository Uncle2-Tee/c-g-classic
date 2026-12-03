import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";

export const metadata: Metadata = {
  title: "Delivery & Exchanges | C&G Classic",
  description: "Confirm delivery, payment, and fit arrangements with C&G Classic before ordering.",
};

export default function DeliveryExchangesPage() {
  const whatsappLink = generateWhatsAppLink(
    "Hello C&G Classic, please confirm delivery fees, dispatch timing, accepted payment methods, and what options are available if my suit does not fit.",
  );

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <SiteHeader />
      <section className="mx-auto max-w-[900px] px-5 py-16 sm:px-8 sm:py-20">
        <p className="text-[10px] uppercase tracking-[0.22em] text-[#927447]">Before you order</p>
        <h1 className="mt-3 font-serif text-4xl font-normal tracking-[-0.035em] sm:text-5xl">
          Delivery &amp; Exchanges
        </h1>
        <p className="mt-5 max-w-[650px] text-[13px] leading-7 text-black/60">
          We keep ordering on WhatsApp. Please confirm the details below with our team before completing an order; current terms have not been verified for publication.
        </p>

        <dl className="mt-10 divide-y divide-black/10 border-y border-black/10">
          <div className="py-6">
            <dt className="text-[10px] font-medium uppercase tracking-[0.16em]">Delivery fee</dt>
            <dd className="mt-2 text-[13px] leading-6 text-black/60">
              Ask us for the delivery fee for your location. We will confirm it with you on WhatsApp before you complete the order.
            </dd>
          </div>
          <div className="py-6">
            <dt className="text-[10px] font-medium uppercase tracking-[0.16em]">Dispatch timing</dt>
            <dd className="mt-2 text-[13px] leading-6 text-black/60">
              Usual dispatch timing has not been confirmed. Ask for an estimated dispatch date for your suit before ordering.
            </dd>
          </div>
          <div className="py-6">
            <dt className="text-[10px] font-medium uppercase tracking-[0.16em]">Payment</dt>
            <dd className="mt-2 text-[13px] leading-6 text-black/60">
              The website does not take payment. Confirm accepted payment methods and any payment instructions directly with our team on WhatsApp.
            </dd>
          </div>
          <div className="py-6">
            <dt className="text-[10px] font-medium uppercase tracking-[0.16em]">If the suit does not fit</dt>
            <dd className="mt-2 text-[13px] leading-6 text-black/60">
              Exchange, alteration, timing, and any related costs have not been confirmed. Contact us before wearing or altering the suit so our team can confirm the options for your order.
            </dd>
          </div>
        </dl>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-3 bg-[#171717] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.15em] text-white transition hover:bg-[#8d7041]"
        >
          <MessageCircle size={16} /> Confirm details on WhatsApp
        </a>
      </section>
      <SiteFooter />
    </main>
  );
}
