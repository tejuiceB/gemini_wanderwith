"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark } from "lucide-react";
import { api, mapPost, type Post } from "@/lib/api/client";
import { env } from "@/lib/env";

/**
 * Saved Posts.
 * Flutter parity: the `listSavedPosts` data operation, which the backend
 * scopes to the authenticated user.
 */
export default function SavedPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getSavedPosts()
      .then((rows) => setPosts(rows.map((r) => mapPost(r))))
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load saved posts"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Saved Posts</h1>
      </div>

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aspect-square rounded-xl bg-slate-100 animate-pulse" />)}
        </div>
      )}

      {!loading && error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
          <Bookmark size={30} className="mx-auto text-slate-300 mb-3" />
          <h2 className="font-semibold text-slate-900 mb-1">No saved posts yet</h2>
          <p className="text-sm text-slate-500 mb-5">Tap the bookmark icon on a post to save it for later.</p>
          <Link href="/app" className="inline-flex px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
            Browse feed
          </Link>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {posts.map((p) => {
            const media = p.imageUrl || p.imageUrls?.[0];
            return (
              <Link key={p.id} href={`/app/posts/${p.id}`} className="block aspect-square rounded-xl overflow-hidden bg-slate-100 group">
                {media ? (
                  <img src={env.resolveMediaUrl(media)} alt={p.caption || "Saved post"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <span className="w-full h-full grid place-items-center"><Bookmark size={20} className="text-slate-300" /></span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
