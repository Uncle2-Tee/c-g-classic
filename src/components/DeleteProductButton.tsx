"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (!window.confirm(`Delete “${name}”? This also removes its product photos and cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete this product.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete this product.");
      setBusy(false);
    }
  }

  return <div className="flex flex-col items-start gap-1"><button type="button" disabled={busy} onClick={() => void remove()} className="text-xs text-red-800 underline disabled:opacity-50">{busy ? "Deleting…" : "Delete"}</button>{error && <span role="alert" className="max-w-32 text-[10px] text-red-800">{error}</span>}</div>;
}
