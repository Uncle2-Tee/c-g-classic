"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type TouchEvent } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, MessageCircle, ShieldCheck } from "lucide-react";
import { getProductWhatsAppMessage } from "@/src/lib/whatsapp";

type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceGhs: number;
  inStock: boolean;
  category: string;
  colors: { id: string; name: string; hexCode: string | null }[];
  sizes: { id: string; name: string }[];
  images: { id: string; url: string; isMain: boolean; colorId: string | null }[];
};

export default function ProductDetailClient({ product }: { product: ProductDetail }) {
  const [selectedColorId, setSelectedColorId] = useState(product.colors[0]?.id ?? "");
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.name ?? "");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const selectedColor = product.colors.find((color) => color.id === selectedColorId);
  const currentImages = useMemo(() => {
    if (!selectedColorId) return product.images;
    const colorImages = product.images.filter((image) => image.colorId === selectedColorId);
    const generalImages = product.images.filter((image) => image.colorId === null);
    return colorImages.length > 0 ? [...colorImages, ...generalImages] : product.images;
  }, [product.images, selectedColorId]);

  const activeImage = currentImages[Math.min(activeImageIndex, Math.max(currentImages.length - 1, 0))];
  const formattedPrice = product.priceGhs.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const whatsappUrl = getProductWhatsAppMessage(
    product.name,
    selectedColor?.name ?? "Standard",
    selectedSize || "Standard",
    quantity,
    product.priceGhs,
  );

  function changeColor(colorId: string) {
    setSelectedColorId(colorId);
    setActiveImageIndex(0);
  }

  function changeImage(direction: -1 | 1) {
    if (currentImages.length < 2) return;
    setActiveImageIndex((index) => (index + direction + currentImages.length) % currentImages.length);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) changeImage(delta < 0 ? 1 : -1);
    setTouchStartX(null);
  }

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#171717]">
      <header className="border-b border-black/10">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3" aria-label="C&G Classic home">
            <span className="flex h-10 w-10 items-center justify-center border border-[#a88851] font-serif text-[13px] tracking-[-0.08em] text-[#8d7041]">C&G</span>
            <span>
              <span className="block text-[12px] font-semibold tracking-[0.26em]">C&G CLASSIC</span>
              <span className="mt-1 block text-[9px] tracking-[0.24em] text-black/50">MENSWEAR · ACCRA</span>
            </span>
          </Link>
          <Link href="/shop" className="text-[9px] uppercase tracking-[0.17em] text-black/60 transition hover:text-[#927447]">All collections</Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 sm:pb-24 sm:pt-10 lg:px-12">
        <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-black/45">
          <Link href="/shop" className="transition hover:text-[#927447]">Collection</Link>
          <ChevronRight size={12} />
          <span className="text-[#927447]">{product.category}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <section aria-label="Product photos">
            <div
              className="relative aspect-[0.83] overflow-hidden bg-[#e7e4dd] sm:aspect-[0.94] lg:aspect-[0.86]"
              onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
              onTouchEnd={handleTouchEnd}
            >
              {activeImage ? (
                <Image
                  key={activeImage.id}
                  src={activeImage.url}
                  alt={`${product.name}${selectedColor ? ` in ${selectedColor.name}` : ""}`}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="photo-fade-in object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.18em] text-black/40">Product photo coming soon</div>
              )}
              {currentImages.length > 1 && (
                <>
                  <button type="button" onClick={() => changeImage(-1)} aria-label="Previous product photo" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#f5f3ee]/90 transition hover:bg-white">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" onClick={() => changeImage(1)} aria-label="Next product photo" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#f5f3ee]/90 transition hover:bg-white">
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
              <span className="absolute bottom-4 right-4 bg-[#f5f3ee]/90 px-3 py-2 text-[9px] tracking-[0.12em]">
                {currentImages.length ? `${activeImageIndex + 1} / ${currentImages.length}` : "C&G Classic"}
              </span>
            </div>
            {currentImages.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {currentImages.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={`View product photo ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    className={`relative h-20 w-16 shrink-0 overflow-hidden border transition sm:h-24 sm:w-[76px] ${activeImageIndex === index ? "border-[#a88851]" : "border-black/10"}`}
                  >
                    <Image src={image.url} alt="" fill unoptimized sizes="76px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#927447]">{product.category}</p>
            <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.035em] sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-[15px] tracking-[0.04em]">GH₵ {formattedPrice}</p>
            <p className="mt-6 max-w-[500px] text-[13px] leading-7 text-black/60">{product.description}</p>

            {product.colors.length > 0 && (
              <fieldset className="mt-8">
                <legend className="mb-3 text-[9px] uppercase tracking-[0.17em] text-black/50">
                  Colour <span className="ml-1 text-black">{selectedColor?.name}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => changeColor(color.id)}
                      aria-pressed={selectedColorId === color.id}
                      className={`border px-4 py-3 text-[10px] uppercase tracking-[0.11em] transition ${selectedColorId === color.id ? "border-[#a88851] bg-[#e9e2d4]" : "border-black/15 hover:border-[#a88851]"}`}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {product.sizes.length > 0 && (
              <fieldset className="mt-7">
                <legend className="mb-3 text-[9px] uppercase tracking-[0.17em] text-black/50">
                  Size <span className="ml-1 text-black">{selectedSize}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size.name)}
                      aria-pressed={selectedSize === size.name}
                      className={`flex h-11 min-w-11 items-center justify-center border px-3 text-[10px] transition ${selectedSize === size.name ? "border-[#a88851] bg-[#171717] text-white" : "border-black/15 hover:border-[#a88851]"}`}
                    >
                      {size.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-7 flex items-center justify-between border-y border-black/10 py-4">
              <span className="text-[9px] uppercase tracking-[0.17em] text-black/50">Quantity</span>
              <div className="flex items-center gap-5">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity" className="flex h-8 w-8 items-center justify-center border border-black/15 text-lg transition hover:border-[#a88851]">−</button>
                <span aria-live="polite" className="min-w-4 text-center text-[12px]">{quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity" className="flex h-8 w-8 items-center justify-center border border-black/15 text-lg transition hover:border-[#a88851]">+</button>
              </div>
            </div>

            <div className="mt-7">
              {product.inStock ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-14 w-full items-center justify-center gap-3 bg-[#171717] px-5 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041]">
                  <MessageCircle size={17} />
                  Order via WhatsApp · GH₵ {(product.priceGhs * quantity).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </a>
              ) : (
                <div className="flex min-h-14 w-full items-center justify-center border border-black/15 px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-black/50">Currently unavailable</div>
              )}
              <p className="mt-3 text-center text-[10px] leading-5 text-black/45">We’ll confirm availability and delivery details with you on WhatsApp.</p>
            </div>

            <div className="mt-8 grid gap-3 border-t border-black/10 pt-5 text-[10px] text-black/55 sm:grid-cols-2">
              <p className="flex items-center gap-2"><Check size={14} className="text-[#927447]" /> Availability confirmed by our team</p>
              <p className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#927447]" /> No online payment required</p>
            </div>

            <Link href="/shop" className="mt-9 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.17em] text-black/50 transition hover:text-[#927447]">
              <ArrowLeft size={13} /> Return to collection
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
