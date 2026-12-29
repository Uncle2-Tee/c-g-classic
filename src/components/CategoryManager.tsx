"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: string; name: string; slug: string; description: string | null; _count: { products: number } };

export default function CategoryManager({ initialCategories }: { initialCategories: Category[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function beginEdit(category: Category) {
    setEditing(category.id);
    setName(category.name);
    setDescription(category.description ?? "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditing(null);
    setName("");
    setDescription("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(editing ? `/api/categories/${editing}` : "/api/categories", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save category.");
      reset();
      router.refresh();
      if (editing) setCategories((current) => current.map((category) => category.id === editing ? { ...category, ...data.category } : category));
      else setCategories((current) => [...current, { ...data.category, _count: { products: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save category.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Remove the “${category.name}” category?`)) return;
    setError("");
    try {
      const response = await fetch(`/api/categories/${category.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not remove category.");
      setCategories((current) => current.filter((item) => item.id !== category.id));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove category.");
    }
  }

  return <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
    <form onSubmit={save} className="h-fit space-y-5 border border-[#e7e3db] bg-white p-5">
      <div><h2 className="font-serif text-xl text-[#201e1a]">{editing ? "Edit category" : "Add a category"}</h2><p className="mt-1 text-xs text-[#77736b]">Use a clear name customers will understand.</p></div>
      <label className="block space-y-2"><span className="text-[10px] font-medium uppercase tracking-wider">Category name</span><input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="w-full border border-[#ddd8cd] px-3 py-3 text-sm" placeholder="e.g. Two-Piece Suits" /></label>
      <label className="block space-y-2"><span className="text-[10px] font-medium uppercase tracking-wider">Description</span><textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full border border-[#ddd8cd] px-3 py-3 text-sm" placeholder="A short description for this collection." /></label>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <div className="flex gap-3"><button disabled={busy} className="rounded-full bg-[#1b1b1a] px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-white disabled:opacity-50">{busy ? "Saving…" : editing ? "Save changes" : "Create category"}</button>{editing && <button type="button" onClick={reset} className="rounded-full border border-[#ddd8cd] px-4 py-3 text-[10px] uppercase tracking-wider">Cancel</button>}</div>
    </form>
    <section className="space-y-3"><h2 className="font-serif text-xl text-[#201e1a]">Your categories <span className="font-sans text-sm text-[#77736b]">({categories.length})</span></h2>{categories.length === 0 ? <p className="border border-[#e7e3db] bg-white p-6 text-sm text-[#77736b]">No categories have been added yet.</p> : categories.map((category) => <article key={category.id} className="flex flex-wrap items-center justify-between gap-4 border border-[#e7e3db] bg-white p-4"><div><h3 className="font-serif text-base">{category.name}</h3><p className="mt-1 text-xs text-[#77736b]">{category._count.products} products · /{category.slug}</p>{category.description && <p className="mt-2 max-w-xl text-xs leading-5 text-[#77736b]">{category.description}</p>}</div><div className="flex gap-4"><button type="button" onClick={() => beginEdit(category)} className="text-xs underline">Edit</button><button type="button" onClick={() => void remove(category)} className="text-xs text-red-800 underline">Delete</button></div></article>)}</section>
  </div>;
}
