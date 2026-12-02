"use client";

import { useEffect, useState, useCallback } from "react";
import { Link2, Plus, Trash2, ExternalLink, Pin, AlertCircle } from "lucide-react";
import { type Trip, type TripLink, api } from "@/lib/api/client";

interface LinksTabProps {
  tripId: string;
  trip: Trip;
  me: string | null;
  canEdit: boolean;
}

const CATEGORIES = ["General", "Bookings", "Tickets", "Documents", "Ideas"];

export function LinksTab({ tripId, trip, me, canEdit }: LinksTabProps) {
  const [links, setLinks] = useState<TripLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("General");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");

  const load = useCallback(() => {
    api.getLinks(tripId)
      .then(setLinks)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load links."))
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000); // Poll every 5s like Flutter
    return () => clearInterval(timer);
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (adding || !title.trim() || !url.trim()) return;
    setAdding(true);
    setError("");
    try {
      const formattedUrl = url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`;
      await api.addLink({
        trip_id: tripId,
        title: title.trim(),
        url: formattedUrl,
        category,
        added_by: me,
      });
      setTitle("");
      setUrl("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save that link.");
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteLink(id);
      load();
    } catch {
      setError("Failed to delete link.");
    }
  }

  const filteredLinks = selectedFilter === "All"
    ? links
    : links.filter((l) => (l.category || "General").toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Add Resource Form */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Link2 size={18} className="text-blue-600" />
          <h3 className="font-bold text-slate-900 text-base">Add Trip Booking or Document</h3>
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g. Flight ticket, Airbnb confirmation)"
              className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="URL (https://...)"
              className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <button
              type="submit"
              disabled={adding || !title.trim() || !url.trim()}
              className="h-10 px-5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-2xs"
            >
              {adding ? "Adding..." : "+ Add Link"}
            </button>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  category === c
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {["All", ...CATEGORIES].map((f) => (
          <button
            key={f}
            onClick={() => setSelectedFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              selectedFilter === f
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-2 py-4" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && filteredLinks.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Link2 size={32} className="text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No resources in this category</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Add tickets, Google Doc itineraries, or booking links above.
          </p>
        </div>
      )}

      {/* Resource Cards List */}
      {!loading && filteredLinks.length > 0 && (
        <div className="space-y-2.5">
          {filteredLinks.map((link) => {
            const isOwner = link.addedBy === me;
            const canDelete = canEdit || isOwner;
            return (
              <div
                key={link.id}
                className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                  <Link2 size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-slate-900 text-sm hover:underline hover:text-blue-600 truncate flex items-center gap-1.5"
                    >
                      {link.title}
                      <ExternalLink size={12} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{link.url}</p>
                </div>

                {link.category && (
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0">
                    {link.category}
                  </span>
                )}

                {canDelete && (
                  <button
                    onClick={() => handleDelete(link.id)}
                    aria-label={`Delete ${link.title}`}
                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
