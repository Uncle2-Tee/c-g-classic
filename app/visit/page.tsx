import type { Metadata } from "next";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import SiteFooter from "@/src/components/SiteFooter";
import SiteHeader from "@/src/components/SiteHeader";
import { generateWhatsAppLink } from "@/src/lib/whatsapp";

export const metadata: Metadata = {
  title: "Visit Us | C&G Classic",
  description: "Visit C&G Classic in Madina, Accra, or contact our team for suit enquiries.",
};

export default function VisitPage() {
  const whatsappLink = generateWhatsAppLink(
    "Hello C&G Classic, I’d like to book a fitting at your Madina shop. I’m interested in [suit or occasion], and my preferred day is [day].",
  );

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <SiteHeader activePath="/visit" />
      <section className="bg-[#1b1b1a] px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="max-w-[660px]">
            <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#c4a36d]">Come by</p>
            <h1 className="font-serif text-4xl font-normal tracking-[-0.035em] sm:text-5xl lg:text-6xl">
              Find your C&G fit.
            </h1>
            <p className="mt-5 max-w-[520px] text-[14px] leading-7 text-white/60">
              Visit our Madina store or get in touch with our team. Delivery is available, and we’re here to help you find the right suit.
            </p>
          </div>

          <div className="mt-12 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a36d]">Visit the store</p>
              <p className="mt-3 text-[14px] text-white/85">Madina, Rawlings Circle</p>
              <p className="mt-2 text-[12px] leading-5 text-white/55">
                Accra, Ghana. Customer messages also use “New Road, Madina.” The exact entrance and nearest landmark have not been confirmed; please message us before travelling.
              </p>
              <a
                href="https://maps.app.goo.gl/YtJAGXHfMFLkNmeq7"
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 border border-white/30 px-4 py-3 text-[9px] uppercase tracking-[0.14em] transition hover:border-[#c4a36d] hover:text-[#c4a36d]"
              >
                Get directions <ArrowUpRight size={14} />
              </a>
              <p className="mt-5 text-[12px] text-white/85">Fitting hours: not yet confirmed</p>
              <p className="mt-2 text-[12px] leading-5 text-white/55">
                Request a fitting time before visiting. Our team will confirm availability.
              </p>
            </div>

            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a36d]">Call us</p>
              <a href="tel:+233536289911" className="mt-3 inline-block text-[14px] text-white/85 transition hover:text-[#c4a36d]">
                053 628 9911
              </a>
              <p className="mt-2 text-[12px] text-white/55">Delivery available</p>
            </div>

            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#c4a36d]">Message our team</p>
              <p className="mt-3 text-[14px] text-white/85">Need sizing help or want to request a fitting?</p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 border border-white/30 px-4 py-3 text-[9px] uppercase tracking-[0.14em] transition hover:border-[#c4a36d] hover:text-[#c4a36d]"
              >
                <MessageCircle size={14} /> Request a fitting
              </a>
              <p className="mt-3 text-[12px] leading-5 text-white/55">
                WhatsApp messages can be sent anytime; response times may vary. Messaging availability is separate from in-store fitting hours.
              </p>
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
