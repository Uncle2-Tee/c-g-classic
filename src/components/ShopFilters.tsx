"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";

type ShopFiltersProps = {
  query?: string;
  type?: string;
  color?: string;
  size?: string;
  minPrice?: string;
  maxPrice?: string;
  available?: boolean;
  sort?: string;
  garmentTypes: string[];
  colors: string[];
  sizes: string[];
};

export default function ShopFilters({
  query,
  type,
  color,
  size,
  minPrice,
  maxPrice,
  available,
  sort,
  garmentTypes,
  colors,
  sizes,
}: ShopFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeFilters = [type, color, size, minPrice, maxPrice, available].filter(Boolean).length;

  return (
    <form action="/shop" method="get" className="mb-9 border-y border-black/10 py-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="shop-filter-controls"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full items-center justify-between bg-[#171717] px-4 text-left text-[10px] uppercase tracking-[0.16em] text-white lg:hidden"
      >
        <span>Filter suits{activeFilters ? ` · ${activeFilters} active` : ""}</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>

      <div id="shop-filter-controls" className={`${open ? "mt-4" : "hidden"} lg:mt-0 lg:block`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.9fr_0.8fr_0.8fr_0.8fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search products</span>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
            <input name="q" defaultValue={query} placeholder="Search the collection" className="h-11 w-full border border-black/15 bg-transparent pl-9 pr-3 text-[12px] outline-none transition placeholder:text-black/40 focus:border-[#a88851]" />
          </label>
          <label>
            <span className="sr-only">Suit type</span>
            <select name="type" defaultValue={type ?? ""} className="h-11 w-full border border-black/15 bg-[#f5f3ee] px-3 text-[11px] outline-none focus:border-[#a88851]">
              <option value="">All suit types</option>
              {garmentTypes.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Colour</span>
            <select name="color" defaultValue={color ?? ""} className="h-11 w-full border border-black/15 bg-[#f5f3ee] px-3 text-[11px] outline-none focus:border-[#a88851]">
              <option value="">All colours</option>
              {colors.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Size</span>
            <select name="size" defaultValue={size ?? ""} className="h-11 w-full border border-black/15 bg-[#f5f3ee] px-3 text-[11px] outline-none focus:border-[#a88851]">
              <option value="">All sizes</option>
              {sizes.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Minimum price in Ghana cedis</span>
            <input name="minPrice" inputMode="decimal" defaultValue={minPrice} placeholder="Min GH₵" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
          </label>
          <label>
            <span className="sr-only">Maximum price in Ghana cedis</span>
            <input name="maxPrice" inputMode="decimal" defaultValue={maxPrice} placeholder="Max GH₵" className="h-11 w-full border border-black/15 bg-transparent px-3 text-[11px] outline-none placeholder:text-black/40 focus:border-[#a88851]" />
          </label>
          <button type="submit" className="h-11 bg-[#171717] px-5 text-[9px] uppercase tracking-[0.16em] text-white transition hover:bg-[#8d7041]">Apply</button>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-black/55">
            <input type="checkbox" name="available" value="1" defaultChecked={available} className="accent-[#927447]" />
            Available now
          </label>
          <div className="flex items-center gap-3">
            <label htmlFor="sort" className="text-[9px] uppercase tracking-[0.16em] text-black/45">Sort</label>
            <select id="sort" name="sort" defaultValue={sort ?? "newest"} className="h-9 border border-black/15 bg-[#f5f3ee] px-3 text-[10px] outline-none focus:border-[#a88851]">
              <option value="newest">Newest arrivals</option>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="oldest">Oldest</option>
            </select>
            <Link href="/shop" className="text-[9px] uppercase tracking-[0.16em] text-black/45 underline underline-offset-4 transition hover:text-[#927447]">Clear</Link>
          </div>
        </div>
      </div>
    </form>
  );
}
