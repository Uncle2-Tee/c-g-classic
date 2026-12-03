"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import { getProductCode } from "@/src/lib/products";
import { generateWhatsAppLink, getProductWhatsAppMessage } from "@/src/lib/whatsapp";

type GalleryProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  includedGarments: string | null;
  fabricComposition: string | null;
  fit: string | null;
  priceGhs: number;
  inStock: boolean;
  category: { name: string };
  images: { id: string; url: string; isMain: boolean; label: string | null; colorId: string | null }[];
  colors: { id: string; name: string; hexCode: string | null }[];
  sizes: { id: string; name: string }[];
};

function GalleryPost({ product, index, total }: { product: GalleryProduct; index: number; total: number }) {
  const [selectedColorId, setSelectedColorId] = useState(product.colors[0]?.id ?? "");
  const [selectedSize, setSelectedSize] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const selectedColor = product.colors.find((color) => color.id === selectedColorId);
  const colorImages = selectedColorId
    ? product.images.filter((image) => image.colorId === selectedColorId)
    : [];
  const generalImages = product.images.filter((image) => image.colorId === null);
  const images = colorImages.length > 0 ? [...colorImages, ...generalImages] : product.images;
  const activeImage = images[Math.min(activeImageIndex, Math.max(images.length - 1, 0))];
  const whatsappUrl = selectedSize
    ? getProductWhatsAppMessage(
        product.name,
      selectedColor?.name ?? "Not confirmed",
        selectedSize,
        1,
        product.priceGhs,
      {
        productCode: getProductCode(product.slug),
        includedGarments: product.includedGarments,
        fabricComposition: product.fabricComposition,
        fit: product.fit,
      },
      )
    : "";
  const sizingHelpUrl = generateWhatsAppLink(
    `Hello C&G Classic, I need sizing help choosing a size for ${product.name}. My chest measurement is [add measurement] and my trouser-waist measurement is [add measurement].`,
  );
  const canOrder = product.inStock && Boolean(selectedSize);

  function changeImage(direction: -1 | 1) {
    if (images.length < 2) return;
    setActiveImageIndex((current) => (current + direction + images.length) % images.length);
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX === null) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 45) changeImage(deltaX < 0 ? 1 : -1);
    setTouchStartX(null);
  }

  return (
    <article id={`collection-post-${index}`} className="mx-auto w-full max-w-3xl snap-start border-b border-black/10 px-4 pb-8 pt-5 sm:px-8 sm:pb-12 sm:pt-8">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.17em] text-[#927447]">{product.category.name}</p>
          <h2 className="mt-1 truncate font-serif text-xl sm:text-2xl">{product.name}</h2>
        </div>
        <span className="shrink-0 text-[9px] uppercase tracking-[0.15em] text-black/40">{index + 1} / {total}</span>
      </div>

      <div
        className="relative aspect-[0.88] touch-pan-y overflow-hidden bg-[#e7e4dd] sm:aspect-[1.1]"
        onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
        onTouchEnd={finishSwipe}
      >
        {activeImage ? (
          <Image
            key={activeImage.id}
            src={activeImage.url}
            alt={activeImage.label ? `${product.name}, ${activeImage.label}` : `${product.name}${selectedColor ? ` in ${selectedColor.name}` : ""}, photo ${activeImageIndex + 1}`}
            fill
            priority={index === 0}
            unoptimized
            sizes="(max-width: 768px) 100vw, 720px"
            className="photo-fade-in object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.18em] text-black/40">Product photo coming soon</div>
        )}
        {images.length > 1 && (
          <>
            <button type="button" onClick={() => changeImage(-1)} aria-label={`Previous photo of ${product.name}`} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#f5f3ee]/90 transition hover:bg-white">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => changeImage(1)} aria-label={`Next photo of ${product.name}`} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#f5f3ee]/90 transition hover:bg-white">
              <ChevronRight size={18} />
            </button>
            <span className="absolute bottom-3 right-3 bg-[#f5f3ee]/90 px-3 py-2 text-[9px] tracking-[0.12em]">{activeImageIndex + 1} / {images.length}</span>
          </>
        )}
        {activeImage?.label && (
          <span className="absolute bottom-3 left-3 bg-[#f5f3ee]/90 px-3 py-2 text-[9px] uppercase tracking-[0.12em]">
            {activeImage.label}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, imageIndex) => (
            <button key={image.id} type="button" onClick={() => setActiveImageIndex(imageIndex)} aria-label={`Show photo ${imageIndex + 1}`} aria-pressed={activeImageIndex === imageIndex} className={`relative h-14 w-11 shrink-0 overflow-hidden border transition ${activeImageIndex === imageIndex ? "border-[#a88851]" : "border-black/10"}`}>
              <Image src={image.url} alt="" fill unoptimized sizes="44px" className="object-cover" />
            </button>
          ))}
          <p className="ml-auto self-center whitespace-nowrap text-[9px] uppercase tracking-[0.12em] text-black/40">Swipe for photos · Scroll for next suit</p>
        </div>
      )}

      <div className="pt-4">
        <p className="text-[13px] tracking-[0.04em]">GH₵ {product.priceGhs.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <p className="mt-2 text-[11px] leading-5 text-black/55">{product.description}</p>
        <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-black/40">Product code: {getProductCode(product.slug)}</p>
        {(product.includedGarments || product.fabricComposition || product.fit) && (
          <dl className="mt-2 space-y-1 text-[10px] leading-5 text-black/55">
            {product.includedGarments && <div><dt className="inline font-medium">Included: </dt><dd className="inline">{product.includedGarments}</dd></div>}
            {product.fabricComposition && <div><dt className="inline font-medium">Fabric composition: </dt><dd className="inline">{product.fabricComposition}</dd></div>}
            {product.fit && <div><dt className="inline font-medium">Fit: </dt><dd className="inline">{product.fit}</dd></div>}
          </dl>
        )}

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
            {product.colors.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-[9px] uppercase tracking-[0.15em] text-black/50">Colour <span className="text-black">{selectedColor?.name}</span></legend>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button key={color.id} type="button" onClick={() => { setSelectedColorId(color.id); setActiveImageIndex(0); }} aria-pressed={selectedColorId === color.id} className={`border px-3 py-2 text-[9px] uppercase tracking-[0.1em] transition ${selectedColorId === color.id ? "border-[#a88851] bg-[#e9e2d4]" : "border-black/15 hover:border-[#a88851]"}`}>
                      {color.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {product.sizes.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-[9px] uppercase tracking-[0.15em] text-black/50">
                  {selectedSize ? <>Selected size <span className="text-black">{selectedSize}</span></> : "Choose your size"}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button key={size.id} type="button" onClick={() => setSelectedSize(size.name)} aria-pressed={selectedSize === size.name} className={`flex h-8 min-w-8 items-center justify-center border px-2 text-[9px] transition ${selectedSize === size.name ? "border-[#a88851] bg-[#171717] text-white" : "border-black/15 hover:border-[#a88851]"}`}>
                      {size.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="text-[9px] leading-5 text-black/50">
              <p>Sizes are catalogue labels; the sizing system and chest/waist measurements are being confirmed.</p>
              <a href={sizingHelpUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-[#927447] underline underline-offset-4">
                I need sizing help
              </a>
            </div>
            {product.sizes.length === 0 && <p className="text-[9px] text-black/50">No sizes are listed for this suit yet.</p>}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={canOrder ? whatsappUrl : undefined} target={canOrder ? "_blank" : undefined} rel={canOrder ? "noopener noreferrer" : undefined} aria-disabled={!canOrder} className={`inline-flex min-h-11 items-center justify-center gap-2 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.14em] transition ${canOrder ? "bg-[#171717] text-white hover:bg-[#8d7041]" : "pointer-events-none bg-black/10 text-black/45"}`}>
            <MessageCircle size={15} /> {!product.inStock ? "Currently unavailable" : selectedSize ? "Order via WhatsApp" : "Choose your size to order"}
          </a>
          <Link href={`/shop/${product.slug}`} className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-black/50 underline underline-offset-4 transition hover:text-[#927447]">Full details <ArrowUpRight size={13} /></Link>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[9px] text-black/45"><Check size={13} className="text-[#927447]" /> Our team confirms availability and delivery with you.</p>
      </div>
    </article>
  );
}

export default function CollectionGallery({ products, collectionName }: { products: GalleryProduct[]; collectionName: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const postRefs = useRef<(HTMLElement | null)[]>([]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    const previousScrollY = window.scrollY;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      const scroller = scrollerRef.current;
      const post = postRefs.current[activeIndex];
      if (scroller && post) {
        const top = scroller.scrollTop + post.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        scroller.scrollTo({ top, behavior: "auto" });
      }
      closeButtonRef.current?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.scrollTo(0, previousScrollY);
    };
  }, [activeIndex]);

  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {products.map((product, index) => {
          const cover = product.images.find((image) => image.isMain) ?? product.images[0];
          return (
            <button key={product.id} type="button" onClick={() => setActiveIndex(index)} aria-label={`Open ${product.name} photos`} className="group relative aspect-[0.82] overflow-hidden bg-[#e7e4dd] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a88851]">
              {cover ? (
                <Image src={cover.url} alt={product.name} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-500 group-hover:scale-[1.035] motion-reduce:transform-none" />
              ) : (
                <span className="flex h-full items-center justify-center px-3 text-center text-[9px] uppercase tracking-[0.14em] text-black/40">Photo coming soon</span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-10 text-white sm:px-4 sm:pb-4">
                <span className="block truncate font-serif text-sm sm:text-base">{product.name}</span>
                <span className="mt-1 block text-[9px] text-white/75">GH₵ {product.priceGhs.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </span>
              {product.images.length > 1 && <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[8px] tracking-wide text-white">{product.images.length} photos</span>}
              <span className="absolute right-3 bottom-3 top-auto hidden h-8 w-8 items-center justify-center rounded-full bg-[#f5f3ee] text-black opacity-0 transition group-hover:opacity-100 sm:flex">
                <ArrowUpRight size={15} />
              </span>
            </button>
          );
        })}
      </div>

      {activeIndex !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-0 sm:p-5" role="dialog" aria-modal="true" aria-label={`${collectionName} photo feed`}>
          <button type="button" tabIndex={-1} aria-label="Close photo feed" onClick={() => setActiveIndex(null)} className="absolute inset-0 hidden cursor-default sm:block" />
          <section className="relative z-10 flex h-full w-full flex-col bg-[#f5f3ee] text-[#171717] sm:h-[min(94vh,920px)] sm:max-w-4xl sm:border sm:border-white/20">
            <header className="z-10 flex shrink-0 items-center justify-between border-b border-black/10 bg-[#f5f3ee] px-4 py-3 sm:px-6">
              <div>
                <p className="text-[8px] uppercase tracking-[0.18em] text-[#927447]">Collection</p>
                <h2 className="mt-0.5 font-serif text-lg">{collectionName}</h2>
              </div>
              <button ref={closeButtonRef} type="button" onClick={() => setActiveIndex(null)} aria-label="Close photo feed" className="flex h-10 w-10 items-center justify-center border border-black/15 transition hover:border-[#a88851]">
                <X size={18} />
              </button>
            </header>
            <div ref={scrollerRef} className="min-h-0 flex-1 snap-y snap-proximity overflow-y-auto overscroll-contain">
              {products.map((product, index) => (
                <div key={product.id} ref={(element) => { postRefs.current[index] = element; }}>
                  <GalleryPost product={product} index={index} total={products.length} />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
