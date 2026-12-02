"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Send, Sparkles, Image as ImageIcon, Smile, Reply, Loader2, X,
  Bot, AlertCircle, Maximize2, MapPin, BarChart2, Plus, Check,
  ExternalLink, Navigation, ThumbsUp, Heart, Flame, MessageSquare
} from "lucide-react";
import { type Trip, type ChatMessage, api } from "@/lib/api/client";
import { env } from "@/lib/env";

interface ChatTabProps {
  tripId: string;
  trip: Trip;
  me: string | null;
}

interface PollOption {
  id: string;
  text: string;
  votes: string[]; // array of userIds
}

interface PollData {
  question: string;
  options: PollOption[];
  creatorId?: string;
  creatorName?: string;
}

interface LocationData {
  title: string;
  address?: string;
  latitude: number;
  longitude: number;
}

const EMOJI_REACTIONS = ["❤️", "👍", "🔥", "😂", "👏", "✈️", "🎉", "😍"];

const QUICK_AI_PROMPTS = [
  { label: "💡 Recommend Dinner", text: "@mochi recommend top 3 must-try dinner spots for our squad tonight" },
  { label: "🎒 Packing Advice", text: "@mochi what essentials should we pack based on local weather and culture?" },
  { label: "🗺️ Daily Summary", text: "@mochi give us a quick 3-bullet summary of our scheduled itinerary" },
];

export function ChatTab({ tripId, trip, me }: ChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reactions, setReactions] = useState<Record<string, Array<{ userId: string; reaction: string }>>>({});
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState<string | null>(null); // messageId or 'input'
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);

  // Poll creation modal state
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [submittingPoll, setSubmittingPoll] = useState(false);

  // Location share modal state
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locTitle, setLocTitle] = useState("");
  const [locAddress, setLocAddress] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    try {
      const [msgs, rMap] = await Promise.all([
        api.getMessages(tripId),
        api.getReactions(tripId),
      ]);
      const sorted = (msgs || []).sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      setMessages(sorted);
      setReactions(rMap || {});
    } catch {} finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000); // 3s live polling
    return () => clearInterval(interval);
  }, [loadData]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, aiThinking]);

  const handleSend = async (customText?: string, msgType: "text" | "poll" | "location" = "text") => {
    const textToSend = (customText !== undefined ? customText : newMessage).trim();
    if (!textToSend) return;

    if (customText === undefined) setNewMessage("");
    const replyId = replyingTo?.id;
    setReplyingTo(null);
    setError("");
    setAttachmentMenuOpen(false);

    // Optimistic message
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      tripId,
      senderId: me || "user",
      senderName: "You",
      content: textToSend,
      type: msgType,
      replyToId: replyId,
      isPinned: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      await api.sendMessage(tripId, textToSend, msgType);

      // Check if message addresses @ai or @mochi
      const isAiQuery = textToSend.toLowerCase().startsWith("@ai") || textToSend.toLowerCase().startsWith("@mochi");
      if (isAiQuery) {
        setAiThinking(true);
        const query = textToSend.replace(/^@(ai|mochi)\s*/i, "").trim();
        const aiReply = await api.getAiChatResponse(query, trip, messages.slice(-5));
        setAiThinking(false);

        // Send AI reply
        await api.sendMessage(tripId, `✨ ${aiReply}`, "ai_agent");
      }

      loadData();
    } catch {
      setError("Failed to send message.");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setAttachmentMenuOpen(false);
    setError("");
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const fileName = `chat_${Date.now()}_${crypto.randomUUID().slice(0, 6)}.${ext}`;
      const objectKey = await api.uploadMedia(file, `trips/${tripId}/chat`, fileName);
      await api.sendMessage(tripId, objectKey, "image");
      loadData();
    } catch {
      setError("Image upload failed.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    try {
      setEmojiPickerOpen(null);
      await api.addReaction(tripId, messageId, emoji);
      loadData();
    } catch {}
  };

  const handleCreatePoll = async () => {
    const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || validOptions.length < 2) {
      alert("Please provide a question and at least 2 options.");
      return;
    }

    setSubmittingPoll(true);
    const pollPayload: PollData = {
      question: pollQuestion.trim(),
      options: validOptions.map((opt, i) => ({
        id: `opt_${i + 1}`,
        text: opt,
        votes: [],
      })),
      creatorId: me || "user",
      creatorName: "You",
    };

    try {
      await handleSend(JSON.stringify(pollPayload), "poll");
      setPollModalOpen(false);
      setPollQuestion("");
      setPollOptions(["", ""]);
    } catch {
      setError("Failed to create poll.");
    } finally {
      setSubmittingPoll(false);
    }
  };

  const handleVotePoll = async (message: ChatMessage, optionId: string) => {
    try {
      let poll: PollData;
      try {
        poll = JSON.parse(message.content);
      } catch {
        return;
      }

      const myId = me || "user";
      // Toggle vote
      const updatedOptions = poll.options.map((opt) => {
        const hasVoted = opt.votes?.includes(myId);
        if (opt.id === optionId) {
          return {
            ...opt,
            votes: hasVoted ? opt.votes.filter((id) => id !== myId) : [...(opt.votes || []), myId],
          };
        } else {
          // Single vote behavior: remove from other options
          return {
            ...opt,
            votes: (opt.votes || []).filter((id) => id !== myId),
          };
        }
      });

      const updatedPoll: PollData = { ...poll, options: updatedOptions };
      // Optimistic update
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, content: JSON.stringify(updatedPoll) } : m))
      );

      // Save updated poll state
      await api.sendMessage(tripId, JSON.stringify(updatedPoll), "poll");
      loadData();
    } catch {}
  };

  const handleShareLocation = async () => {
    if (!locTitle.trim()) {
      alert("Please enter a location or place name.");
      return;
    }
    const locPayload: LocationData = {
      title: locTitle.trim(),
      address: locAddress.trim() || trip.location,
      latitude: (trip as any).latitude || 41.9028,
      longitude: (trip as any).longitude || 12.4964,
    };

    await handleSend(JSON.stringify(locPayload), "location");
    setLocationModalOpen(false);
    setLocTitle("");
    setLocAddress("");
  };

  // Helper to format date groups
  const formatGroupDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col h-[700px] overflow-hidden max-w-4xl">
      {/* ─── Chat Header ─── */}
      <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white grid place-items-center font-bold text-sm shadow-xs">
            💬
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              Squad Live Chat
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span>Real-time crew sync &amp; Mochi AI Assistant</span>
            </p>
          </div>
        </div>

        {/* Quick Help Pill */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs">
          <Sparkles size={13} className="text-indigo-600" />
          <span>Type <strong className="text-slate-900">@mochi</strong> for AI concierge</span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs px-4 py-2 flex items-center gap-2 border-b border-red-100">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* ─── Messages Scroll Area ─── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30">
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-2xl animate-pulse w-2/3" />
            ))}
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="text-center py-16 text-slate-400 space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 grid place-items-center mx-auto shadow-inner">
              <MessageSquare size={32} />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">No messages in squad chat yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Coordinate plans, create group polls, share photos, or type <span className="font-bold text-blue-600">@mochi</span> for instant travel guidance.
              </p>
            </div>
            {/* Quick Starter Chips */}
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {QUICK_AI_PROMPTS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleSend(p.text)}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600 shadow-2xs transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const isMe = msg.senderId === me || msg.senderName === "You";
          const isAi = msg.type === "ai_agent" || msg.content.startsWith("✨");
          const msgReactions = reactions[msg.id] || [];
          const senderName = isAi ? "Mochi AI Concierge 🤖" : msg.senderName || (isMe ? "You" : "Squad Member");

          // Date separator check
          const prevMsg = messages[index - 1];
          const showDateSeparator =
            !prevMsg ||
            new Date(msg.createdAt).toDateString() !== new Date(prevMsg.createdAt).toDateString();

          return (
            <div key={msg.id || index} className="space-y-3">
              {/* Date divider */}
              {showDateSeparator && (
                <div className="flex items-center justify-center my-3">
                  <span className="px-3 py-1 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-bold shadow-2xs">
                    {formatGroupDate(msg.createdAt)}
                  </span>
                </div>
              )}

              <div className={`flex flex-col group ${isMe ? "items-end" : "items-start"}`}>
                {/* Sender Name & Timestamp */}
                <div className="flex items-center gap-2 px-1 mb-1 text-[11px] text-slate-400">
                  <span className={`font-bold ${isAi ? "text-indigo-600 flex items-center gap-1" : isMe ? "text-slate-600" : "text-slate-900"}`}>
                    {isAi && <Sparkles size={11} className="text-indigo-600" />}
                    {senderName}
                  </span>
                  <span>
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : ""}
                  </span>
                </div>

                {/* Bubble Container */}
                <div className="relative max-w-[90%] sm:max-w-[75%]">
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm shadow-2xs leading-relaxed transition-all ${
                      isAi
                        ? "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-sky-100 border border-indigo-500/30 shadow-md"
                        : isMe
                        ? "bg-slate-900 text-white rounded-tr-xs"
                        : "bg-white text-slate-900 border border-slate-200/80 rounded-tl-xs"
                    }`}
                  >
                    {/* Reply Quote Banner */}
                    {msg.replyToId && (
                      <div className="bg-black/10 rounded-xl p-2 mb-2.5 text-xs opacity-90 border-l-3 border-blue-400">
                        <p className="font-semibold text-[11px] opacity-75">Replying to message</p>
                      </div>
                    )}

                    {/* 1. IMAGE ATTACHMENT */}
                    {msg.type === "image" && (
                      <div
                        onClick={() => setPreviewImage(env.resolveMediaUrl(msg.content))}
                        className="rounded-xl overflow-hidden my-1 max-w-sm cursor-pointer group/img relative border border-slate-200/50"
                      >
                        <img
                          src={env.resolveMediaUrl(msg.content)}
                          alt="Shared media"
                          className="w-full h-auto object-cover rounded-xl group-hover/img:scale-102 transition-transform duration-200"
                        />
                        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover/img:opacity-100 transition-opacity">
                          <Maximize2 size={13} />
                        </span>
                      </div>
                    )}

                    {/* 2. GROUP POLL ATTACHMENT */}
                    {msg.type === "poll" && (() => {
                      let poll: PollData;
                      try {
                        poll = JSON.parse(msg.content);
                      } catch {
                        return <p>{msg.content}</p>;
                      }

                      const totalVotes = poll.options.reduce((sum, o) => sum + (o.votes?.length || 0), 0);
                      const myId = me || "user";

                      return (
                        <div className="min-w-[260px] sm:min-w-[300px] space-y-3 py-1">
                          <div className="flex items-center gap-2 text-indigo-400">
                            <BarChart2 size={16} />
                            <span className="text-xs font-extrabold uppercase tracking-wider">
                              Group Poll · {totalVotes} Vote{totalVotes === 1 ? "" : "s"}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-white">{poll.question}</h4>

                          <div className="space-y-2 pt-1">
                            {poll.options.map((opt) => {
                              const hasVoted = (opt.votes || []).includes(myId);
                              const voteCount = opt.votes?.length || 0;
                              const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;

                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleVotePoll(msg, opt.id)}
                                  className={`w-full text-left p-2.5 rounded-xl border relative overflow-hidden transition-all ${
                                    hasVoted
                                      ? "bg-blue-600/30 border-blue-400 text-white font-bold"
                                      : "bg-white/10 hover:bg-white/15 border-white/20 text-slate-100"
                                  }`}
                                >
                                  {/* Progress fill */}
                                  <div
                                    className="absolute inset-0 bg-blue-500/20 transition-all duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="relative z-10 flex items-center justify-between text-xs">
                                    <span className="flex items-center gap-2">
                                      <span className={`w-4 h-4 rounded-full border grid place-items-center text-[10px] ${hasVoted ? "bg-blue-500 border-blue-400 text-white" : "border-white/40"}`}>
                                        {hasVoted ? "✓" : ""}
                                      </span>
                                      {opt.text}
                                    </span>
                                    <span className="font-extrabold opacity-80">{pct}% ({voteCount})</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 3. LOCATION ATTACHMENT */}
                    {msg.type === "location" && (() => {
                      let loc: LocationData;
                      try {
                        loc = JSON.parse(msg.content);
                      } catch {
                        return <p>{msg.content}</p>;
                      }

                      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${loc.latitude},${loc.longitude}`;

                      return (
                        <div className="min-w-[240px] space-y-2 py-1">
                          <div className="flex items-center gap-2 text-rose-500 font-bold text-xs uppercase tracking-wider">
                            <MapPin size={15} /> Shared Meeting Point
                          </div>
                          <p className="font-bold text-sm text-slate-900">{loc.title}</p>
                          {loc.address && <p className="text-xs text-slate-500">{loc.address}</p>}
                          <a
                            href={mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-colors mt-2"
                          >
                            <Navigation size={13} /> View on Google Maps
                          </a>
                        </div>
                      );
                    })()}

                    {/* 4. FORMATTED TEXT & MOCHI AI RESPONSES */}
                    {msg.type !== "image" && msg.type !== "poll" && msg.type !== "location" && (
                      <FormattedChatContent content={msg.content} isAi={isAi} />
                    )}
                  </div>

                  {/* Hover Reaction Toolbar */}
                  <div
                    className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-lg border border-slate-200 rounded-full px-2 py-1 flex items-center gap-1 z-10 ${
                      isMe ? "right-full mr-2" : "left-full ml-2"
                    }`}
                  >
                    {EMOJI_REACTIONS.slice(0, 5).map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleReaction(msg.id, emoji)}
                        className="hover:scale-130 transition-transform text-xs p-0.5"
                      >
                        {emoji}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 text-slate-400 hover:text-slate-700 ml-1 rounded-full hover:bg-slate-100"
                      title="Reply"
                    >
                      <Reply size={12} />
                    </button>
                  </div>

                  {/* Reaction Pill Counters */}
                  {msgReactions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {Array.from(new Set(msgReactions.map((r) => r.reaction))).map((emoji) => {
                        const count = msgReactions.filter((r) => r.reaction === emoji).length;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleReaction(msg.id, emoji)}
                            className="bg-white border border-slate-200 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-2xs text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
                          >
                            <span>{emoji}</span>
                            <span>{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* AI Assistant Thinking Indicator */}
        {aiThinking && (
          <div className="flex items-start gap-2.5 text-xs text-indigo-900 bg-gradient-to-r from-indigo-50 to-sky-50 border border-indigo-100 rounded-2xl p-3.5 max-w-sm animate-pulse">
            <Sparkles size={16} className="animate-spin text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Mochi AI is curating recommendations...</span>
              <p className="text-[11px] text-slate-500 mt-0.5">Analyzing trip context and live destination guides</p>
            </div>
          </div>
        )}
      </div>

      {/* ─── Reply Quote Bar ─── */}
      {replyingTo && (
        <div className="bg-slate-100 px-4 py-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700">
          <div className="truncate mr-2 flex items-center gap-2">
            <Reply size={14} className="text-blue-600 shrink-0" />
            <span className="font-bold text-slate-900">Replying to {replyingTo.senderName || "Message"}:</span>
            <span className="italic truncate text-slate-600">{replyingTo.content}</span>
          </div>
          <button type="button" onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ─── Quick AI Chips Bar ─── */}
      <div className="px-4 py-1.5 bg-slate-50/80 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 shrink-0">
          Ask Mochi:
        </span>
        {QUICK_AI_PROMPTS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => handleSend(p.text)}
            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-[11px] font-semibold text-slate-600 whitespace-nowrap shadow-2xs transition-colors shrink-0 flex items-center gap-1"
          >
            <Sparkles size={11} className="text-indigo-500" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* ─── Message Composer Bar ─── */}
      <div className="border-t border-slate-200 p-3 sm:p-4 bg-white relative">
        {/* Attachment Floating Menu */}
        {attachmentMenuOpen && (
          <div className="absolute bottom-full left-4 mb-2 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 flex flex-col gap-1 z-30 min-w-[190px] animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => {
                fileInputRef.current?.click();
                setAttachmentMenuOpen(false);
              }}
              className="px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2.5 transition-colors"
            >
              <ImageIcon size={16} className="text-emerald-600" />
              <span>Share Photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPollModalOpen(true);
                setAttachmentMenuOpen(false);
              }}
              className="px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2.5 transition-colors"
            >
              <BarChart2 size={16} className="text-indigo-600" />
              <span>Create Group Poll</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLocationModalOpen(true);
                setAttachmentMenuOpen(false);
              }}
              className="px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2.5 transition-colors"
            >
              <MapPin size={16} className="text-rose-600" />
              <span>Share Meeting Point</span>
            </button>
          </div>
        )}

        {/* Emoji Quick Picker Overlay */}
        {emojiPickerOpen === "input" && (
          <div className="absolute bottom-full left-12 mb-2 bg-white rounded-2xl border border-slate-200 shadow-xl p-2.5 flex items-center gap-1.5 z-20">
            {EMOJI_REACTIONS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  setNewMessage((prev) => prev + em);
                  setEmojiPickerOpen(null);
                }}
                className="text-base hover:scale-125 transition-transform p-1"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          {/* Hidden Image File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {/* Plus / Attachment Button */}
          <button
            type="button"
            onClick={() => setAttachmentMenuOpen((v) => !v)}
            className="p-2.5 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Attach Media, Poll, or Location"
          >
            <Plus size={18} className={attachmentMenuOpen ? "rotate-45 transition-transform" : "transition-transform"} />
          </button>

          {/* Emoji button */}
          <button
            type="button"
            onClick={() => setEmojiPickerOpen((v) => (v === "input" ? null : "input"))}
            className="p-2.5 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs hidden sm:block"
            title="Add Emoji"
          >
            <Smile size={18} />
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Message squad, or @mochi for travel advice..."
            className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="px-4 py-2.5 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 disabled:opacity-40 transition-colors flex items-center gap-1.5 shadow-md shadow-slate-900/10"
          >
            <Send size={15} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* ─── CREATE GROUP POLL MODAL ─── */}
      {pollModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <BarChart2 className="text-indigo-600" /> Create Squad Poll
              </h3>
              <button onClick={() => setPollModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Poll Question
              </label>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="e.g. Which rooftop lounge for sunset drinks?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Options
              </label>
              {pollOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const copy = [...pollOptions];
                      copy[i] = e.target.value;
                      setPollOptions(copy);
                    }}
                    placeholder={`Option ${i + 1}`}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setPollOptions((opts) => opts.filter((_, idx) => idx !== i))}
                      className="p-2 text-slate-400 hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {pollOptions.length < 5 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((opts) => [...opts, ""])}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 py-1"
                >
                  + Add Another Option
                </button>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPollModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePoll}
                disabled={submittingPoll}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-1.5"
              >
                {submittingPoll ? <Loader2 size={14} className="animate-spin" /> : <BarChart2 size={14} />}
                <span>Post Poll</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── SHARE MEETING POINT MODAL ─── */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <MapPin className="text-rose-600" /> Share Meeting Point
              </h3>
              <button onClick={() => setLocationModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Place / Landmark Name
              </label>
              <input
                type="text"
                value={locTitle}
                onChange={(e) => setLocTitle(e.target.value)}
                placeholder="e.g. Hotel Lobby / Piazza Navona Fountain"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Address / Note (Optional)
              </label>
              <input
                type="text"
                value={locAddress}
                onChange={(e) => setLocAddress(e.target.value)}
                placeholder="e.g. Meet near the north gate by 6:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleShareLocation}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition-all flex items-center justify-center gap-1.5"
              >
                <MapPin size={14} />
                <span>Share Point</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── FULL-SCREEN IMAGE LIGHTBOX MODAL ─── */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={20} />
          </button>
          <img
            src={previewImage}
            alt="Full size chat media"
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Renders formatted chat text, converting Markdown (**bold**, *italic*, bullets, links)
 * to clean typography with zero raw asterisk artifacts.
 */
function FormattedChatContent({ content, isAi }: { content: string; isAi?: boolean }) {
  // Strip leading sparkles if already rendered in avatar/header
  let clean = content;
  if (isAi && clean.startsWith("✨")) {
    clean = clean.replace(/^✨\s*/, "");
  }

  // Split text into paragraphs / lines
  const lines = clean.split("\n");

  return (
    <div className={`space-y-1.5 leading-relaxed text-sm ${isAi ? "font-normal text-sky-50" : ""}`}>
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1" />;

        // Header (### or ##)
        if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
          const headingText = trimmed.replace(/^#+\s*/, "");
          return (
            <div key={lineIdx} className="font-extrabold text-white text-[13.5px] pt-1.5 pb-0.5 tracking-tight flex items-center gap-1.5">
              {isAi && <Sparkles size={12} className="text-indigo-400 shrink-0" />}
              {renderInlineStyles(headingText)}
            </div>
          );
        }

        // Bullet point (- or * or •)
        if (/^[-*•]\s+/.test(trimmed)) {
          const bulletText = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1 py-0.5">
              <span className={`text-xs mt-1 shrink-0 ${isAi ? "text-indigo-400" : "opacity-60"}`}>•</span>
              <span className="flex-1">{renderInlineStyles(bulletText)}</span>
            </div>
          );
        }

        // Numbered list (1. 2. etc.)
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1 py-0.5">
              <span className={`text-xs font-bold shrink-0 mt-0.5 ${isAi ? "text-indigo-400" : "opacity-70"}`}>{numMatch[1]}.</span>
              <span className="flex-1">{renderInlineStyles(numMatch[2])}</span>
            </div>
          );
        }

        // Regular line
        return <p key={lineIdx} className="whitespace-pre-wrap">{renderInlineStyles(line)}</p>;
      })}
    </div>
  );
}

/**
 * Parses inline markdown: **bold**, *italic*, @mentions, #tags
 */
function renderInlineStyles(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*|@\w+|https?:\/\/[^\s]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-extrabold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={match.index} className="italic opacity-90">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("@")) {
      parts.push(
        <span key={match.index} className="font-bold text-sky-400 bg-sky-950/60 px-1.5 py-0.5 rounded-md text-xs">
          {token}
        </span>
      );
    } else if (token.startsWith("http")) {
      parts.push(
        <a
          key={match.index}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:underline inline-flex items-center gap-0.5"
        >
          {token}
        </a>
      );
    } else {
      parts.push(token);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}
