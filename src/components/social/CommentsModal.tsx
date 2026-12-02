"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { X, Send, User as UserIcon, Loader2, MessageCircle, Heart } from "lucide-react";
import { api, type Comment } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { env } from "@/lib/env";

interface CommentsModalProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
  onCommentCountChange?: (newCount: number) => void;
  initialCount?: number;
}

export function CommentsModal({
  postId,
  isOpen,
  onClose,
  onCommentCountChange,
  initialCount = 0,
}: CommentsModalProps) {
  const { profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen || !postId) return;

    setLoading(true);
    api.getComments(postId)
      .then((data) => {
        setComments(data || []);
      })
      .catch(() => {
        setComments([]);
      })
      .finally(() => setLoading(false));
  }, [isOpen, postId]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      const added = await api.addComment(postId, trimmed);
      const updatedCount = comments.length + 1;
      setComments((prev) => [...prev, added]);
      if (onCommentCountChange) {
        onCommentCountChange(updatedCount);
      }
      setText("");
      // Scroll to bottom
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 50);
    } catch {
      // Handled
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Bottom Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Comments"
        className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] sm:max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">Comments</h2>
            <span className="text-xs font-semibold text-slate-400">
              {loading ? initialCount : comments.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Comments List */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[220px] max-h-[50vh] sm:max-h-[55vh]"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
              <Loader2 size={24} className="animate-spin text-slate-400" />
              <span className="text-xs font-medium">Loading comments…</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-2 text-slate-400">
                <MessageCircle size={22} />
              </div>
              <p className="text-sm font-bold text-slate-800">No comments yet</p>
              <p className="text-xs text-slate-400 mt-0.5">Be the first to start the conversation!</p>
            </div>
          ) : (
            comments.map((c) => {
              const isCurrentUser = Boolean(profile && (c.userId === profile.uid || !c.userId));
              const authorName =
                c.author?.displayName ||
                c.author?.username ||
                (isCurrentUser ? (profile?.displayName || profile?.username) : null) ||
                "Traveler";
              const authorAvatarRaw =
                c.author?.avatarUrl ||
                (isCurrentUser ? profile?.avatarUrl : null);
              const authorAvatar = authorAvatarRaw ? env.resolveMediaUrl(authorAvatarRaw) : null;
              const commentText = c.content || (c as unknown as { text?: string }).text || "";

              return (
                <div key={c.id} className="flex items-start gap-3 py-1">
                  <Link
                    href={c.userId ? `/app/profile/${c.userId}` : "#"}
                    className="shrink-0 pt-0.5"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 ring-1 ring-slate-200 grid place-items-center">
                      {authorAvatar ? (
                        <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-slate-500">
                          {authorName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <Link
                        href={c.userId ? `/app/profile/${c.userId}` : "#"}
                        className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {authorName}
                      </Link>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {timeAgo(c.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-800 leading-relaxed break-words whitespace-pre-wrap mt-0.5">
                      {commentText}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Fixed Sticky Input Bar at Bottom */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-slate-100 bg-white flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 shrink-0 grid place-items-center ring-1 ring-slate-200">
            {profile?.avatarUrl ? (
              <img
                src={env.resolveMediaUrl(profile.avatarUrl)}
                alt="Your avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon size={14} className="text-slate-400" />
            )}
          </div>

          <div className="flex-1 relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a comment..."
              aria-label="Add a comment"
              className="w-full h-9.5 pl-3.5 pr-10 rounded-full bg-slate-100 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!text.trim() || submitting}
              aria-label="Post comment"
              className="absolute right-1.5 p-1.5 rounded-full text-blue-600 hover:bg-blue-50 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
            >
              {submitting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Send size={15} />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function timeAgo(iso?: string): string {
  if (!iso) return "just now";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
