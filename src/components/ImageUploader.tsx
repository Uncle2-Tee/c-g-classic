"use client";

import { useRef, useState } from "react";

export type UploadedProductImage = {
  url: string;
  publicId?: string;
  isMain: boolean;
  colorName?: string;
  label?: string;
};

type ImageItem = {
  id: string;
  file?: File;
  name: string;
  label: string;
  preview: string;
  status: "uploading" | "uploaded" | "error";
  progress: number;
  error?: string;
  uploaded?: UploadedProductImage;
  existing?: boolean;
};

export default function ImageUploader({
  colors,
  onChange,
  initialImages = [],
  deferExistingDeletes = false,
}: {
  colors: string[];
  onChange: (images: UploadedProductImage[]) => void;
  initialImages?: UploadedProductImage[];
  deferExistingDeletes?: boolean;
}) {
  const [items, setItems] = useState<ImageItem[]>(() => initialImages.map((image, index) => ({
    id: `existing-${index}-${image.publicId}`,
    name: image.publicId?.split("/").pop() || `Product photo ${index + 1}`,
    label: image.label ?? "",
    preview: image.url,
    status: "uploaded",
    progress: 100,
    uploaded: image,
    existing: true,
  })));
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<ImageItem[]>(items);

  function update(next: ImageItem[]) {
    const hasMain = next.some((item) => item.uploaded?.isMain);
    let assignedMain = hasMain;
    const normalized = next.map((item) => {
      if (item.status !== "uploaded" || !item.uploaded || assignedMain) return item;
      assignedMain = true;
      return { ...item, uploaded: { ...item.uploaded, isMain: true } };
    });
    itemsRef.current = normalized;
    setItems(normalized);
    onChange(normalized.filter((item) => item.status === "uploaded" && item.uploaded).map((item) => ({ ...item.uploaded! })));
  }

  function updateCurrent(change: (current: ImageItem[]) => ImageItem[]) {
    update(change(itemsRef.current));
  }

  async function upload(item: ImageItem) {
    if (!item.file) return;
    setError("");
    updateCurrent((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "uploading", progress: 0, error: undefined } : entry));
    try {
      const signatureResponse = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mimeType: item.file.type, size: item.file.size }),
      });
      const signed = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signed.error || "Could not prepare the upload.");

      const form = new FormData();
      form.append("file", item.file);
      form.append("api_key", signed.apiKey);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("signature", signed.signature);

      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("POST", `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`);
        request.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            const next = itemsRef.current.map((entry) => entry.id === item.id ? { ...entry, progress: percent } : entry);
            itemsRef.current = next;
            setItems(next);
          }
        };
        request.onload = () => {
          const data = JSON.parse(request.responseText || "{}");
          if (request.status >= 200 && request.status < 300) resolve(data);
          else reject(new Error(data.error?.message || "Cloudinary rejected the image."));
        };
        request.onerror = () => reject(new Error("Upload connection failed. Check your internet and try again."));
        request.send(form);
      });

      updateCurrent((current) => current.map((entry) => entry.id === item.id ? {
        ...entry,
        status: "uploaded" as const,
        progress: 100,
        uploaded: { url: result.secure_url, publicId: result.public_id, isMain: false, label: item.label || undefined },
      } : entry));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Upload failed. Try again.";
      updateCurrent((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "error", error: message } : entry));
    }
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const accepted = Array.from(fileList);
    const invalid = accepted.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024);
    if (invalid) {
      setError(`${invalid.name}: choose a JPG, PNG, or WebP file smaller than 10 MB.`);
      return;
    }
    setError("");
    let added = [...items];
    for (const file of accepted) {
      if (added.length >= 20) { setError("You can add up to 20 product photos."); break; }
      const item: ImageItem = { id: crypto.randomUUID(), file, name: file.name, label: "", preview: URL.createObjectURL(file), status: "uploading", progress: 0 };
      added = [...added, item];
      itemsRef.current = added;
      setItems(added);
      void upload(item);
    }
  }

  async function remove(item: ImageItem) {
    const remaining = items.filter((entry) => entry.id !== item.id);
    update(remaining);
    URL.revokeObjectURL(item.preview);
    if (item.uploaded?.publicId && !(deferExistingDeletes && item.existing)) {
      await fetch("/api/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId: item.uploaded.publicId }) });
    }
  }

  function setMain(item: ImageItem) {
    update(items.map((entry) => entry.uploaded ? { ...entry, uploaded: { ...entry.uploaded, isMain: entry.id === item.id } } : entry));
  }

  function setColor(item: ImageItem, colorName: string) {
    updateCurrent((current) => current.map((entry) => entry.id === item.id && entry.uploaded
      ? { ...entry, uploaded: { ...entry.uploaded, colorName: colorName || undefined } }
      : entry));
  }

  function setPhotoLabel(item: ImageItem, label: string) {
    update(items.map((entry) => entry.id === item.id ? {
      ...entry,
      label,
      uploaded: entry.uploaded ? { ...entry.uploaded, label: label || undefined } : undefined,
    } : entry));
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-[#201e1a]">Product photos</h2>
          <p className="mt-1 text-xs text-[#77736b]">JPG, PNG, or WebP. Up to 10 MB each and 20 photos.</p>
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} className="rounded-full border border-[#c8b58e] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em]">Choose photos</button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {items.length > 0 && <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => <article key={item.id} className="overflow-hidden border border-[#e7e3db] bg-white">
          <div className="relative aspect-[4/5] bg-[#efede8]"><img src={item.preview} alt={item.name} className="h-full w-full object-cover" />{item.status === "uploading" && <div className="absolute inset-x-0 bottom-0 bg-black/65 px-3 py-2 text-xs text-white">Uploading {item.progress}%</div>}</div>
          <div className="space-y-3 p-3">
            <p className="truncate text-xs text-[#58554f]" title={item.name}>{item.name}</p>
            {item.status === "error" && <div className="space-y-2"><p className="text-xs text-red-700">{item.error}</p><button type="button" onClick={() => void upload(item)} className="text-xs underline">Retry upload</button></div>}
            {item.status === "uploaded" && <>
              <select aria-label={`Photo view for ${item.name}`} value={item.label} onChange={(event) => setPhotoLabel(item, event.target.value)} className="w-full border border-[#e7e3db] bg-white px-2 py-2 text-xs">
                <option value="">Choose photo view</option>
                <option value="Full outfit">Full outfit</option>
                <option value="Jacket open over waistcoat">Jacket open over waistcoat</option>
                <option value="Back view">Back view</option>
                <option value="Fabric close-up">Fabric close-up</option>
                <option value="Other detail">Other detail</option>
              </select>
              <button type="button" onClick={() => setMain(item)} className={`w-full border px-2 py-2 text-[9px] uppercase tracking-wider ${item.uploaded?.isMain ? "border-[#a88851] bg-[#f6f1e7]" : "border-[#e7e3db]"}`}>{item.uploaded?.isMain ? "Main photo" : "Set as main photo"}</button>
              {colors.length > 0 && <select aria-label={`Photo colour for ${item.name}`} value={item.uploaded?.colorName ?? ""} onChange={(event) => setColor(item, event.target.value)} className="w-full border border-[#e7e3db] bg-white px-2 py-2 text-xs"><option value="">All colours</option>{colors.map((color) => <option key={color} value={color}>{color}</option>)}</select>}
            </>}
            <button type="button" onClick={() => void remove(item)} className="text-xs text-[#77736b] underline">Remove photo</button>
          </div>
        </article>)}
      </div>}
    </section>
  );
}
