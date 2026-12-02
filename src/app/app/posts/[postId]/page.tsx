"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Heart, MessageCircle, Share2, Bookmark, MoreHorizontal,
  MapPin, Send, User as UserIcon, Trash2, Calendar, Compass
} from "lucide-react";
import { api, type Post, type Comment } from "@/lib/api/client";
import { env } from "@/lib/env";
import { PostMediaCarousel } from "@/components/social/PostMediaCarousel";
import { useAuth } from "@/lib/auth/AuthContext";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.postId as string;
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    Promise.all([api.getPost(postId), api.getComments(postId)])
      .then(([p, c]) => {
        setPost(p);
        setComments(c || []);
        if (p) {
          setLiked(p.isLiked);
          setSaved(p.isSaved);
          setLikesCount(p.likeCount || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postId]);

  async function handleLike() {
    if (!post) return;
    const next = !liked;
    setLiked(next);
    setLikesCount((n) => n + (next ? 1 : -1));
    try {
      await api.likePost(postId, !next);
    } catch {
      setLiked(!next);
      setLikesCount((n) => n + (next ? -1 : 1));
    }
  }

  async function handleSave() {
    if (!post) return;
    const next = !saved;
    setSaved(next);
    try {
      await api.savePost(postId, !next);
    } catch {
      setSaved(!next);
    }
  }

  async function handleComment() {
    if (!newComment.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      const comment = await api.addComment(postId, newComment.trim());
      setComments((prev) => [...prev, comment]);
      setNewComment("");
    } catch {
      // error handled
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: "WanderWith Post",
          text: post?.caption || "Check out this travel post",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch {}
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-6 w-24 bg-slate-200 rounded mb-6" />
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 aspect-[4/3] bg-slate-200 rounded-2xl" />
          <div className="lg:col-span-2 space-y-4">
            <div className="h-10 bg-slate-200 rounded-xl" />
            <div className="h-24 bg-slate-200 rounded-xl" />
            <div className="h-40 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-20">
        <Compass size={36} className="mx-auto text-slate-300 mb-3" />
        <h1 className="text-lg font-bold text-slate-900 mb-1">Post not found</h1>
        <p className="text-sm text-slate-500 mb-4">This post may have been deleted or is private.</p>
        <Link href="/app" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
          Back to Feed
        </Link>
      </div>
    );
  }

  const images: string[] = post.imageUrls && post.imageUrls.length > 0 ? post.imageUrls : (post.imageUrl ? [post.imageUrl] : []);
  const authorName = post.author?.displayName || post.author?.username || "Traveler";
  const authorAvatar = post.author?.avatarUrl ? env.resolveMediaUrl(post.author.avatarUrl) : null;
  const isOwnPost = user?.userId === post.userId;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
      {/* Back button */}
      <Link
        href="/app"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Feed
      </Link>

      <div className="grid lg:grid-cols-5 gap-8 bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Left: Image Carousel */}
        <div className="lg:col-span-3 bg-slate-900 flex items-center">
          <PostMediaCarousel
            images={images}
            alt={post.caption || "Post photo"}
            onDoubleTap={handleLike}
            aspectRatio="auto"
            className="w-full h-full"
          />
        </div>

        {/* Right: Author, Caption, Comments */}
        <div className="lg:col-span-2 flex flex-col p-6 max-h-[680px]">
          {/* Author Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <Link
              href={post.userId ? `/app/profile/${post.userId}` : "/app/profile"}
              className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 shrink-0 grid place-items-center ring-2 ring-slate-100 hover:ring-slate-300 transition-all"
            >
              {authorAvatar ? (
                <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-bold text-slate-600">
                  {authorName.charAt(0).toUpperCase() || <UserIcon size={18} />}
                </span>
              )}
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={post.userId ? `/app/profile/${post.userId}` : "/app/profile"}
                className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors truncate block"
              >
                {authorName}
              </Link>
              {post.location && (
                <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                  <MapPin size={11} className="text-slate-400 shrink-0" /> {post.location}
                </p>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <MoreHorizontal size={18} />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-8 z-20 w-40 bg-white rounded-xl border border-slate-200 shadow-xl py-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        handleShare();
                      }}
                      className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Share2 size={13} /> Share post
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Caption & Date */}
          <div className="py-4 border-b border-slate-100">
            {post.caption && (
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">{post.caption}</p>
            )}
            <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
              <Calendar size={11} /> {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>

          {/* Actions Bar */}
          <div className="flex items-center gap-4 py-3 border-b border-slate-100">
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                liked ? "text-red-500" : "text-slate-600 hover:text-red-500"
              }`}
            >
              <Heart size={20} fill={liked ? "currentColor" : "none"} /> {likesCount}
            </button>

            <button
              type="button"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"
            >
              <MessageCircle size={20} /> {comments.length}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Share2 size={20} />
            </button>

            <div className="flex-1" />

            <button
              type="button"
              onClick={handleSave}
              className={`transition-colors ${
                saved ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1 no-scrollbar">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                No comments yet. Start the conversation!
              </div>
            ) : (
              comments.map((c) => {
                const cAuthorName = c.author?.displayName || c.author?.username || "traveler";
                const cAvatar = c.author?.avatarUrl ? env.resolveMediaUrl(c.author.avatarUrl) : null;
                return (
                  <div key={c.id} className="flex gap-2.5 items-start text-xs">
                    <div className="w-7 h-7 rounded-full bg-slate-100 overflow-hidden shrink-0 grid place-items-center">
                      {cAvatar ? (
                        <img src={cAvatar} alt={cAuthorName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-bold text-[10px] text-slate-500">
                          {cAuthorName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                      <p className="font-bold text-slate-900">{cAuthorName}</p>
                      <p className="text-slate-700 mt-0.5 whitespace-pre-line">{c.content}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Comment Input */}
          <div className="pt-3 border-t border-slate-100 flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
              placeholder="Add a comment…"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <button
              type="button"
              onClick={handleComment}
              disabled={!newComment.trim() || submittingComment}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-40 transition-all"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
