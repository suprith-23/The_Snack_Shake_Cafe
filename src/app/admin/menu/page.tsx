"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MENU_CATEGORIES } from "@/lib/constants";

type MenuItem = {
  _id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  isBestSeller?: boolean;
  isRecommended?: boolean;
  tags?: string[];
};

async function uploadImage(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
  return data.url;
}

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const editing = useMemo(
    () => items.find((i) => i._id === editingId) ?? null,
    [items, editingId],
  );

  const [name, setName] = useState("");
  const [price, setPrice] = useState<string>("199");
  const [category, setCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [tags, setTags] = useState<string>("");
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isRecommended, setIsRecommended] = useState(false);
  const [image, setImage] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/menu-items", { cache: "no-store" });
      const data = (await res.json()) as { items: MenuItem[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!editing) return;
    setName(editing.name);
    setPrice(String(editing.price));
    setCategory(editing.category);
    setTags((editing.tags ?? []).join(", "));
    setIsBestSeller(!!editing.isBestSeller);
    setIsRecommended(!!editing.isRecommended);
    setImage(editing.image || "");
  }, [editing]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("199");
    setCategory(MENU_CATEGORIES[0]);
    setTags("");
    setIsBestSeller(false);
    setIsRecommended(false);
    setImage("");
  }

  async function save() {
    const p = Number(price);
    if (!name.trim()) return toast.error("Name required");
    if (!Number.isFinite(p) || p <= 0) return toast.error("Invalid price");

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        price: p,
        category,
        image: image.trim(),
        isBestSeller,
        isRecommended,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const res = await fetch(
        editingId ? `/api/menu-items/${editingId}` : "/api/menu-items",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success(editingId ? "Updated" : "Created");
      resetForm();
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(`/api/menu-items/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success("Deleted");
      if (editingId === id) resetForm();
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-3 text-sm text-white placeholder-gray-500 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 transition-all";

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 py-6 md:grid-cols-5">
      {/* Form Panel */}
      <div className="md:col-span-2">
        <div className="p-5 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-bold text-white">
              {editingId ? "✏️ Edit Item" : "➕ Add New Item"}
            </div>
            {editingId && (
              <button
                className="text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors"
                onClick={resetForm}
              >
                + New item
              </button>
            )}
          </div>

          <div className="grid gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 mb-1 block">
                Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="e.g. Crispy Chicken Burger"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-400 mb-1 block">
                  Price (₹)
                </label>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={inputClass}
                  inputMode="numeric"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 mb-1 block">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  {MENU_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 mb-1 block">
                Tags (comma separated)
              </label>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className={inputClass}
                placeholder="Trending, Cheesy"
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-500"
                />
                Best Seller
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRecommended}
                  onChange={(e) => setIsRecommended(e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-500"
                />
                Recommended
              </label>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 mb-1 block">
                Image
              </label>
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className={inputClass}
                placeholder="Paste URL or upload below"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <input
                  type="file"
                  accept="image/*"
                  className="text-xs text-gray-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#2a2a2a] file:text-gray-300 hover:file:bg-[#3a3a3a] file:cursor-pointer file:transition-colors"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const url = await uploadImage(file);
                      setImage(url);
                      toast.success("Uploaded");
                    } catch (err) {
                      toast.error(
                        err instanceof Error ? err.message : "Upload failed",
                      );
                    } finally {
                      setUploading(false);
                      e.target.value = "";
                    }
                  }}
                />
                <span className="text-xs text-gray-500 shrink-0">
                  {uploading ? "⏳ Uploading…" : "☁️ Cloudinary"}
                </span>
              </div>
            </div>

            <button
              onClick={save}
              disabled={saving || uploading}
              className="h-11 w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20"
            >
              {saving
                ? "Saving…"
                : editingId
                  ? "✓ Update Item"
                  : "✓ Create Item"}
            </button>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="md:col-span-3">
        <div className="p-5 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-bold text-white">
              📋 Menu Items
              <span className="text-gray-500 font-normal ml-2">
                ({items.length})
              </span>
            </div>
            <button
              onClick={refresh}
              disabled={loading}
              className="text-xs font-bold text-orange-400 hover:text-orange-300 disabled:text-gray-500 transition-colors"
            >
              {loading ? "Loading…" : "↻ Refresh"}
            </button>
          </div>

          <div className="grid gap-2 max-h-[70vh] overflow-y-auto pr-1">
            {loading ? (
              <div className="rounded-xl bg-[#0a0a0a] p-6 text-sm text-gray-500 text-center">
                <div className="w-8 h-8 border-2 border-[#2a2a2a] border-t-orange-500 rounded-full animate-spin mx-auto mb-3" />
                Loading menu items…
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl bg-[#0a0a0a] border border-[#2a2a2a] p-8 text-center">
                <div className="text-4xl mb-3">🍽️</div>
                <p className="text-sm text-gray-400">
                  No items yet. Create your first menu item.
                </p>
              </div>
            ) : (
              items.map((i) => (
                <button
                  key={i._id}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                    editingId === i._id
                      ? "border-orange-500/50 bg-orange-500/5"
                      : "border-[#2a2a2a] bg-[#0a0a0a] hover:bg-[#151515] hover:border-[#3a3a3a]"
                  }`}
                  onClick={() => setEditingId(i._id)}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-white">
                      {i.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      <span className="text-orange-400 font-bold">
                        ₹{i.price}
                      </span>
                      <span className="mx-1.5">•</span>
                      {i.category}
                      {i.isBestSeller && (
                        <span className="ml-1.5 text-yellow-400">
                          🔥 Best Seller
                        </span>
                      )}
                      {i.isRecommended && (
                        <span className="ml-1.5 text-green-400">
                          ⭐ Recommended
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 hover:text-orange-400 transition-colors">
                      Edit
                    </span>
                    <button
                      className="text-xs font-bold text-gray-500 hover:text-red-400 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        del(i._id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
