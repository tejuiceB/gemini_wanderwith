"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, Send } from "lucide-react";
import { api, type StoryGroup } from "@/lib/api/client";
import { env } from "@/lib/env";

export default function StoriesPage() {
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentGroup, setCurrentGroup] = useState(0);
  const [currentStory, setCurrentStory] = useState(0);
  const [reply, setReply] = useState("");

  useEffect(() => {
    api.getStories().then((g) => { setGroups(g || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading stories...</p>
      </div>
    );
  }
  if (groups.length === 0) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-sm max-w-sm w-full">
        <p className="text-slate-700 font-bold text-base mb-1">No stories yet</p>
        <p className="text-slate-400 text-xs mb-5">Be the first to share an ephemeral moment with your crew!</p>
        <Link href="/app" className="inline-flex items-center px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors">
          ← Back to Home
        </Link>
      </div>
    </div>
  );

  const group = groups[currentGroup];
  const story = group?.stories?.[currentStory];
  const totalStories = group?.stories?.length || 1;

  function nextStory() {
    if (currentStory < totalStories - 1) { setCurrentStory(currentStory + 1); }
    else if (currentGroup < groups.length - 1) { setCurrentGroup(currentGroup + 1); setCurrentStory(0); }
    else { window.location.href = "/app"; }
  }

  function prevStory() {
    if (currentStory > 0) { setCurrentStory(currentStory - 1); }
    else if (currentGroup > 0) { setCurrentGroup(currentGroup - 1); setCurrentStory(0); }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative">
      {/* Close */}
      <Link href="/app" className="absolute top-4 right-4 z-50 p-2 text-white/70 hover:text-white">
        <X size={24} />
      </Link>

      {/* Progress bars */}
      <div className="absolute top-4 left-4 right-14 z-50 flex gap-1">
        {Array.from({ length: totalStories }).map((_, i) => (
          <div key={i} className="h-0.5 flex-1 rounded-full overflow-hidden bg-white/20">
            <div className={`h-full rounded-full transition-all duration-300 ${i < currentStory ? "bg-white w-full" : i === currentStory ? "bg-white w-1/2 animate-pulse" : "w-0"}`} />
          </div>
        ))}
      </div>

      {/* User info */}
      <div className="absolute top-10 left-4 z-50 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/20 border-2 border-white overflow-hidden">
          {group.avatarUrl && <img src={env.resolveMediaUrl(group.avatarUrl)} alt="" className="w-full h-full object-cover" />}
        </div>
        <span className="text-sm font-semibold text-white">{group.username}</span>
        <span className="text-xs text-white/50">{story?.createdAt ? new Date(story.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>
      </div>

      {/* Navigation arrows */}
      <button onClick={prevStory} className="absolute left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
        <ChevronLeft size={20} />
      </button>
      <button onClick={nextStory} className="absolute right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
        <ChevronRight size={20} />
      </button>

      {/* Story content */}
      <div className="w-full max-w-[420px] aspect-[9/16] rounded-2xl overflow-hidden bg-slate-800 relative">
        {story?.mediaUrl && (
          story.mediaType === "video" ? (
            <video src={env.resolveMediaUrl(story.mediaUrl)} className="w-full h-full object-cover" autoPlay muted loop />
          ) : (
            <img src={env.resolveMediaUrl(story.mediaUrl)} alt="" className="w-full h-full object-cover" />
          )
        )}
        {!story?.mediaUrl && (
          <div className="w-full h-full flex items-center justify-center text-white/30 text-sm">Story content</div>
        )}
        {/* Caption overlay */}
        {story?.caption && (
          <div className="absolute bottom-20 left-4 right-4 text-white text-sm font-medium drop-shadow-lg">
            {story.caption}
          </div>
        )}
      </div>

      {/* Reply bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-[420px] px-4 flex gap-3">
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder={`Reply to ${group.username}…`}
          className="flex-1 px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
        {reply && (
          <button className="p-2.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
            <Send size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
