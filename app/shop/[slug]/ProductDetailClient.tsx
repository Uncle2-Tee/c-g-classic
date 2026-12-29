"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type TouchEvent } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, MessageCircle, ShieldCheck } from "lucide-react";
import { generateWhatsAppLink, getProductWhatsAppMessage } from "@/src/lib/whatsapp";
import SiteHeader from "@/src/components/SiteHeader";

type ProductDetail = {
  id: string;
  slug: string;
  productCode: string;
  name: string;
  description: string;
  includedGarments: string | null;
  fabricComposition: string | null;
  fit: string | null;
  countryOfManufacture: string | null;
  priceGhs: number;
  inStock: boolean;
  garmentType: string;
  videoUrl: string | null;
  colors: { id: string; name: string; hexCode: string | null }[];
  sizes: { id: string; name: string }[];
  images: { id: string; url: string; isMain: boolean; label: string | null; colorId: string | null }[];
};

function readSizes(sizes: { id: string; name: string }[]) {
  const result: Record<"EU_suit" | "EU_trouser" | "UK_suit" | "UK_trouser", string[]> = {
    EU_suit: [], EU_trouser: [], UK_suit: [], UK_trouser: [],
  };
  for (const { name } of sizes) {
    const match = /^(EU|UK)\|(suit|trouser)\|(.+)$/.exec(name);
    if (match) result[`${match[1]}_${match[2]}` as keyof typeof result].push(match[3]);
    else if (name.trim()) result.EU_suit.push(name.trim());
  }
  return result;
}

export default function ProductDetailClient({ product }: { product: ProductDetail }) {
  const [selectedColorId, setSelectedColorId] = useState(product.colors[0]?.id ?? "");
  const [sizeSystem, setSizeSystem] = useState<"EU" | "UK">("EU");
  const [selectedSuitSize, setSelectedSuitSize] = useState("");
  const [selectedTrouserSize, setSelectedTrouserSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const selectedColor = product.colors.find((color) => color.id === selectedColorId);
  const sizeOptions = useMemo(() => readSizes(product.sizes), [product.sizes]);
  const suitSizes = sizeOptions[`${sizeSystem}_suit`];
  const trouserSizes = sizeOptions[`${sizeSystem}_trouser`];
  const selectedSize = selectedSuitSize && selectedTrouserSize
    ? `${sizeSystem} suit ${selectedSuitSize}, ${sizeSystem} trouser ${selectedTrouserSize}`
    : "";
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
  const whatsappUrl = selectedSize
    ? getProductWhatsAppMessage(
        product.name,
        selectedColor?.name ?? "Not confirmed",
        selectedSize,
        quantity,
        product.priceGhs,
        {
          productCode: product.productCode,
          includedGarments: product.includedGarments,
          fabricComposition: product.fabricComposition,
          fit: product.fit,
          countryOfManufacture: product.countryOfManufacture,
        },
      )
    : "";
  const sizingHelpUrl = generateWhatsAppLink(
    `Hello C&G Classic, I need sizing help choosing a size for ${product.name}. My chest measurement is [add measurement] and my trouser-waist measurement is [add measurement].`,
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
      <SiteHeader />

      <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 sm:pb-24 sm:pt-10 lg:px-12">
        <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-black/45">
          <Link href="/shop" className="transition hover:text-[#927447]">Collection</Link>
          <ChevronRight size={12} />
          <span className="text-[#927447]">{product.garmentType}</span>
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
                  alt={activeImage.label ? `${product.name}, ${activeImage.label}` : `${product.name}${selectedColor ? ` in ${selectedColor.name}` : ""}`}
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
              {activeImage?.label && (
                <span className="absolute bottom-4 left-4 bg-[#f5f3ee]/90 px-3 py-2 text-[9px] uppercase tracking-[0.12em]">
                  {activeImage.label}
                </span>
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
            {product.videoUrl && (
              <section className="mt-5">
                <h2 className="mb-2 text-[9px] uppercase tracking-[0.17em] text-black/50">Try-on video</h2>
                <video controls playsInline preload="metadata" className="aspect-video w-full bg-black">
                  <source src={product.videoUrl} type="video/mp4" />
                </video>
              </section>
            )}
          </section>

          <section className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#927447]">{product.garmentType}</p>
            <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.035em] sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-[15px] tracking-[0.04em]">GH₵ {formattedPrice}</p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-black/45">Product code: {product.productCode}</p>
            <p className="mt-6 max-w-[500px] text-[13px] leading-7 text-black/60">{product.description}</p>
            {(product.includedGarments || product.fabricComposition || product.fit) && (
              <dl className="mt-5 space-y-2 text-[11px] leading-5 text-black/60">
                {product.includedGarments && <div><dt className="inline font-medium text-black/75">Included: </dt><dd className="inline">{product.includedGarments}</dd></div>}
                {product.fabricComposition && <div><dt className="inline font-medium text-black/75">Fabric composition: </dt><dd className="inline">{product.fabricComposition}</dd></div>}
                {product.fit && <div><dt className="inline font-medium text-black/75">Fit: </dt><dd className="inline">{product.fit}</dd></div>}
              </dl>
            )}
            <p className="mt-3 text-[10px] leading-5 text-black/50">
              <span className="font-medium text-black/65">Country of manufacture: </span>
              {product.countryOfManufacture ?? "Not yet confirmed. Contact us before ordering."}
            </p>
            {(!product.fabricComposition || !product.fit) && (
              <p className="mt-3 text-[10px] leading-5 text-black/45">
                Fabric composition and fit details are only shown when verified. Contact us to confirm.
              </p>
            )}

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
            {product.colors.length === 0 && <p className="mt-4 text-[10px] text-black/50">Colour details are not confirmed.</p>}

            {product.sizes.length > 0 && (
              <fieldset className="mt-7">
                <legend className="mb-3 text-[9px] uppercase tracking-[0.17em] text-black/50">Choose your sizing system</legend>
                <div className="mb-4 grid grid-cols-2 gap-2">
                  {(["EU", "UK"] as const).map((system) => <button key={system} type="button" onClick={() => { setSizeSystem(system); setSelectedSuitSize(""); setSelectedTrouserSize(""); }} aria-pressed={sizeSystem === system} className={`rounded-xl border px-4 py-3 text-xs font-medium transition ${sizeSystem === system ? "border-[#a88851] bg-[#171717] text-white" : "border-black/15 bg-white hover:border-[#a88851]"}`}>{system} sizes</button>)}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-2"><span className="text-[9px] uppercase tracking-[0.15em] text-black/55">Suit size ({sizeSystem})</span><select value={selectedSuitSize} onChange={(event) => setSelectedSuitSize(event.target.value)} className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#a88851]"><option value="">Select suit size</option>{suitSizes.map((size) => <option key={size} value={size}>{sizeSystem} {size}</option>)}</select></label>
                  <label className="block space-y-2"><span className="text-[9px] uppercase tracking-[0.15em] text-black/55">Trouser size ({sizeSystem})</span><select value={selectedTrouserSize} onChange={(event) => setSelectedTrouserSize(event.target.value)} className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#a88851]"><option value="">Select trouser size</option>{trouserSizes.map((size) => <option key={size} value={size}>{sizeSystem} {size}</option>)}</select></label>
                </div>
              </fieldset>
            )}
            <div className="mt-3 text-[10px] leading-5 text-black/50">
              <p>Choose your suit and trouser sizes separately. Contact us if you need help finding your fit.</p>
              <a href={sizingHelpUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[#927447] underline underline-offset-4">
                I need sizing help
              </a>
            </div>
            {product.sizes.length === 0 && (
              <p className="mt-3 text-[10px] text-black/50">No sizes are listed for this suit yet. Ask us for help before ordering.</p>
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
                selectedSize ? (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-14 w-full items-center justify-center gap-3 bg-[#171717] px-5 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041]">
                    <MessageCircle size={17} />
                    Order via WhatsApp · GH₵ {(product.priceGhs * quantity).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </a>
                ) : (
                  <button type="button" disabled className="flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-3 bg-black/10 px-5 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-black/45">
                    Choose your size to order
                  </button>
                )
              ) : (
                <div className="flex min-h-14 w-full items-center justify-center border border-black/15 px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-black/50">Currently unavailable</div>
              )}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-center text-[10px] leading-5 text-black/45">
                <span>We’ll confirm availability and delivery details on WhatsApp.</span>
                <Link href="/delivery-exchanges" className="text-[#927447] underline underline-offset-4">Delivery &amp; Exchanges</Link>
              </div>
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
