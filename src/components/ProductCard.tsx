import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type ProductCardProduct = {
  slug: string;
  name: string;
  priceGhs: number | { toString(): string };
  inStock: boolean;
  isNew: boolean;
  isFeatured: boolean;
  category: { name: string };
  images: { url: string; isMain: boolean }[];
};

export default function ProductCard({ product }: { product: ProductCardProduct }) {
  const mainImage = product.images.find((image) => image.isMain) ?? product.images[0];
  const secondImage = product.images.find((image) => image !== mainImage);
  const price = Number(product.priceGhs).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <article className="group">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-[0.78] overflow-hidden bg-[#e7e4dd]">
          {mainImage ? (
            <>
              <Image
                src={mainImage.url}
                alt={product.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition duration-700 group-hover:scale-[1.04] ${secondImage ? "group-hover:opacity-0" : ""}`}
              />
              {secondImage && (
                <Image
                  src={secondImage.url}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="pointer-events-none object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
                />
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center px-5 text-center text-[10px] uppercase tracking-[0.18em] text-black/40">
              Product photo coming soon
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-col gap-2 sm:left-4 sm:top-4">
            {product.isNew && <span className="bg-[#f5f3ee] px-2.5 py-1.5 text-[8px] uppercase tracking-[0.15em]">New arrival</span>}
            {product.isFeatured && <span className="bg-[#171717] px-2.5 py-1.5 text-[8px] uppercase tracking-[0.15em] text-white">Featured</span>}
          </div>
          {!product.inStock && (
            <span className="absolute inset-x-0 bottom-0 bg-black/75 px-3 py-3 text-center text-[9px] uppercase tracking-[0.16em] text-white">
              Currently unavailable
            </span>
          )}
          <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f3ee] opacity-0 transition group-hover:opacity-100 sm:bottom-4 sm:right-4">
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </span>
        </div>
        <div className="pt-4">
          <p className="text-[9px] uppercase tracking-[0.17em] text-[#927447]">{product.category.name}</p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <h2 className="font-serif text-[19px] leading-6 tracking-[-0.015em] sm:text-[21px]">{product.name}</h2>
            <span className="shrink-0 pt-1 text-[12px] text-black/70">GH₵ {price}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
