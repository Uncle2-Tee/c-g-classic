"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader, { UploadedProductImage } from "@/src/components/ImageUploader";
import VideoUploader, { UploadedProductVideo } from "@/src/components/VideoUploader";
import { getProductCode } from "@/src/lib/products";

type CategoryOption = { id: string; name: string };
type ProductColorInput = { name: string; hexCode: string };
type InitialProduct = {
  id: string;
  name: string;
  slug: string;
  garmentType: string;
  description: string;
  includedGarments: string | null;
  fabricComposition: string | null;
  fit: string | null;
  countryOfManufacture: string | null;
  priceGhs: string;
  categoryId: string;
  isFeatured: boolean;
  isNew: boolean;
  inStock: boolean;
  colors: ProductColorInput[];
  sizes: string[];
  images: UploadedProductImage[];
  video: UploadedProductVideo | null;
};

function decodeSizeLists(values: string[] = []) {
  const lists = { EU_suit: [], EU_trouser: [], UK_suit: [], UK_trouser: [] } as Record<string, string[]>;
  for (const value of values) {
    const match = /^(EU|UK)\|(suit|trouser)\|(.+)$/.exec(value);
    if (match) lists[`${match[1]}_${match[2]}`].push(match[3]);
    else if (value.trim()) lists.EU_suit.push(value.trim());
  }
  return lists;
}

export default function ProductForm({ categories, initialProduct }: { categories: CategoryOption[]; initialProduct?: InitialProduct }) {
  const router = useRouter();
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [garmentType, setGarmentType] = useState(initialProduct?.garmentType ?? "Suit");
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [includedGarments, setIncludedGarments] = useState(initialProduct?.includedGarments ?? "");
  const [fabricComposition, setFabricComposition] = useState(initialProduct?.fabricComposition ?? "");
  const [fit, setFit] = useState(initialProduct?.fit ?? "");
  const [countryOfManufacture, setCountryOfManufacture] = useState(initialProduct?.countryOfManufacture ?? "");
  const [priceGhs, setPriceGhs] = useState(initialProduct?.priceGhs ?? "");
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId ?? categories[0]?.id ?? "");
  const [colors, setColors] = useState<ProductColorInput[]>(initialProduct?.colors.length ? initialProduct.colors : [{ name: "", hexCode: "" }]);
  const [sizeLists, setSizeLists] = useState(() => decodeSizeLists(initialProduct?.sizes ?? ["EU|suit|38", "EU|suit|40", "EU|suit|42", "EU|suit|44", "EU|suit|46"]));
  const [images, setImages] = useState<UploadedProductImage[]>(initialProduct?.images ?? []);
  const [video, setVideo] = useState<UploadedProductVideo | null>(initialProduct?.video ?? null);
  const [isFeatured, setIsFeatured] = useState(initialProduct?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(initialProduct?.isNew ?? true);
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateColor(index: number, key: keyof ProductColorInput, value: string) {
    setColors((current) => current.map((color, i) => i === index ? { ...color, [key]: value } : color));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch(initialProduct ? `/api/products/${initialProduct.id}` : "/api/products", {
        method: initialProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, garmentType, description, includedGarments, fabricComposition, fit, countryOfManufacture, priceGhs, categoryId, isFeatured, isNew, inStock,
          colors: colors.filter((color) => color.name.trim()),
          sizes: Object.entries(sizeLists).flatMap(([key, values]) => {
            const [system, garment] = key.split("_");
            return values.map((size) => size.trim()).filter(Boolean).map((size) => `${system}|${garment}|${size}`);
          }),
          images,
          video,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save the product.");
      router.push("/admin/products");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the product.");
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="space-y-8">
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Product name</span><input required maxLength={160} value={name} onChange={(event) => setName(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm text-[#171717] outline-none placeholder:text-[#89857e] focus:border-[#a88851]" placeholder="e.g. The Executive Three-Piece Suit" /></label>
        <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Garment type</span><input required maxLength={100} value={garmentType} onChange={(event) => setGarmentType(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm text-[#171717] outline-none placeholder:text-[#89857e] focus:border-[#a88851]" placeholder="e.g. Tuxedo or Three-Piece Suit" /></label>
        <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Description</span><textarea required rows={6} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full resize-y border border-[#ddd8cd] bg-white px-4 py-3 text-sm text-[#171717] outline-none placeholder:text-[#89857e] focus:border-[#a88851]" placeholder="Describe the fabric, cut, and occasion." /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Included garments</span><input maxLength={500} value={includedGarments} onChange={(event) => setIncludedGarments(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm" placeholder="Jacket and trousers" /></label>
          <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Verified fabric composition</span><input maxLength={500} value={fabricComposition} onChange={(event) => setFabricComposition(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm" placeholder="Leave blank until verified" /></label>
          <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Fit</span><input maxLength={500} value={fit} onChange={(event) => setFit(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm" placeholder="Leave blank until verified" /></label>
          <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Verified country of manufacture</span><input maxLength={100} value={countryOfManufacture} onChange={(event) => setCountryOfManufacture(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-4 py-3 text-sm" placeholder="Leave blank until verified" /></label>
        </div>
        <ImageUploader colors={colors.map((color) => color.name.trim()).filter(Boolean)} onChange={setImages} initialImages={initialProduct?.images} deferExistingDeletes={Boolean(initialProduct)} />
        <VideoUploader initialVideo={initialProduct?.video} onChange={setVideo} />
      </div>
      <aside className="h-fit space-y-5 border border-[#e7e3db] bg-white p-5">
        {initialProduct ? <p className="text-xs text-[#77736b]">Product code <span className="ml-1 font-medium text-[#201e1a]">{getProductCode(initialProduct.slug)}</span></p> : <p className="text-xs text-[#77736b]">A product code is generated when you save.</p>}
        <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Price (GH₵)</span><input required type="number" min="0.01" step="0.01" value={priceGhs} onChange={(event) => setPriceGhs(event.target.value)} className="w-full border border-[#ddd8cd] px-3 py-3 text-sm" placeholder="2850.00" /></label>
        <label className="block space-y-2"><span className="text-xs font-medium uppercase tracking-wider">Category</span><select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="w-full border border-[#ddd8cd] bg-white px-3 py-3 text-sm"><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <div className="space-y-3 border-t border-[#eeeae2] pt-5">
          <div className="flex items-center justify-between"><span className="text-xs font-medium uppercase tracking-wider">Available colours</span><button type="button" onClick={() => setColors((current) => [...current, { name: "", hexCode: "" }])} className="text-xs underline">Add colour</button></div>
          {colors.map((color, index) => <div key={index} className="flex gap-2"><input value={color.name} onChange={(event) => updateColor(index, "name", event.target.value)} className="min-w-0 flex-1 border border-[#ddd8cd] px-3 py-2 text-xs" placeholder="Navy Blue" aria-label="Colour name" /><input value={color.hexCode} onChange={(event) => updateColor(index, "hexCode", event.target.value)} className="w-24 border border-[#ddd8cd] px-2 py-2 text-xs" placeholder="#10243A" aria-label="Colour hex code" />{colors.length > 1 && <button type="button" onClick={() => setColors((current) => current.filter((_, i) => i !== index))} className="px-1 text-xs text-[#77736b]" aria-label="Remove colour">×</button>}</div>)}
        </div>
        <div className="space-y-3"><span className="block text-xs font-medium uppercase tracking-wider">Available sizes</span><p className="text-[11px] text-[#77736b]">Enter comma-separated options for each size system and garment.</p>{(["EU_suit", "EU_trouser", "UK_suit", "UK_trouser"] as const).map((key) => <label key={key} className="block space-y-1.5"><span className="text-[10px] font-medium uppercase tracking-wider text-black/60">{key.replace("_", " · ")}</span><input value={sizeLists[key].join(", ")} onChange={(event) => setSizeLists((current) => ({ ...current, [key]: event.target.value.split(",").map((size) => size.trim()).filter(Boolean) }))} className="w-full border border-[#ddd8cd] px-3 py-3 text-sm" placeholder={key.endsWith("suit") ? "e.g. 48, 50, 52" : "e.g. 32, 34, 36"} /></label>)}</div>
        <div className="space-y-3 border-t border-[#eeeae2] pt-5">{([[isFeatured, setIsFeatured, "Featured product"], [isNew, setIsNew, "Mark as new"], [inStock, setInStock, "In stock"]] as const).map(([checked, setter, label]) => <label key={label} className="flex items-center gap-3 text-xs"><input type="checkbox" checked={checked} onChange={(event) => setter(event.target.checked)} className="accent-[#a88851]" />{label}</label>)}</div>
      </aside>
    </div>
    {error && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e7e3db] pt-5"><p className="text-xs text-[#77736b]">Photos still uploading will not be included until their upload finishes.</p><button disabled={saving || categories.length === 0} className="rounded-full bg-[#1b1b1a] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Saving product…" : initialProduct ? "Save changes" : "Save product"}</button></div>
  </form>;
}
