"use client";

import { useEffect, useState } from "react";
import { Plus, CheckSquare, Trash2, Loader2, Sparkles } from "lucide-react";
import { api, type ChecklistItem } from "@/lib/api/client";

export function PackingCard({ tripId, canEdit = true }: { tripId: string; canEdit?: boolean }) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [newItemText, setNewItemText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Clothing");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadChecklist();
  }, [tripId]);

  async function loadChecklist() {
    try {
      const data = await api.getChecklist(tripId);
      setItems(data || []);
    } catch {
      // Ignore initial load error
    } finally {
      setLoading(false);
    }
  }

  async function toggle(id: string, next: boolean) {
    if (busy) return;
    setBusy(id);
    setError("");
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, isChecked: next } : i)));
    try {
      await api.toggleChecklistItem(id, next);
    } catch (err) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, isChecked: !next } : i)));
      setError(err instanceof Error ? err.message : "Couldn't update that item.");
    } finally {
      setBusy(null);
    }
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItemText.trim()) return;
    try {
      const created = await api.addChecklistItem({
        trip_id: tripId,
        item_text: newItemText.trim(),
        category: selectedCategory,
        is_checked: false,
      });
      setItems((prev) => [...prev, created]);
      setNewItemText("");
      setIsAdding(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item.");
    }
  }

  async function removeItem(id: string) {
    try {
      await api.deleteChecklistItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setError("Could not delete item.");
    }
  }

  const checked = items.filter((i) => i.isChecked).length;
  const categories = [...new Set(items.map((i) => i.category || "General"))];
  const percent = items.length > 0 ? Math.round((checked / items.length) * 100) : 0;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CheckSquare size={18} className="text-emerald-600" />
          <h3 className="font-bold text-slate-900 text-base">Packing Checklist</h3>
        </div>
        <div className="flex items-center gap-3">
          {items.length > 0 && (
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {checked} of {items.length} ({percent}%)
            </span>
          )}
          {canEdit && (
            <button
              onClick={() => setIsAdding((a) => !a)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Plus size={14} /> Add
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="space-y-2 py-3" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}

      {/* Add Item Form */}
      {isAdding && (
        <form onSubmit={handleAddItem} className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Passport, Power adapter, Sunscreen..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
              autoFocus
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
            >
              {["Clothing", "Documents", "Electronics", "Toiletries", "Health", "Gear", "General"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
            >
              Save Item
            </button>
          </div>
        </form>
      )}

      {!loading && items.length === 0 && (
        <div className="text-center py-6 text-slate-400">
          <p className="text-sm text-slate-500">Nothing on your packing checklist yet.</p>
          <p className="text-xs text-slate-400 mt-0.5">Mochi automatically generates smart packing items with your plan.</p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <div key={cat}>
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                {cat}
              </h4>
              <div className="space-y-1">
                {items
                  .filter((i) => (i.category || "General") === cat)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.isChecked}
                          disabled={busy === item.id}
                          onChange={(e) => toggle(item.id, e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                        />
                        <span
                          className={`text-sm select-none truncate ${
                            item.isChecked ? "text-slate-400 line-through" : "text-slate-800 font-medium"
                          }`}
                        >
                          {item.itemText}
                        </span>
                      </label>
                      {canEdit && (
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label="Delete item"
                          className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
