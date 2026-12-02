"use client";

import { useState } from "react";
import { MessageSquareText, Star, AlertCircle, CheckCircle2 } from "lucide-react";
import { type Trip, api } from "@/lib/api/client";

interface ReviewsTabProps {
  trip: Trip;
  me: string | null;
  tripId: string;
  onSaved: () => void;
}

export function ReviewsTab({ trip, me, tripId, onSaved }: ReviewsTabProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reviews = (trip.metadata?.reviews && typeof trip.metadata.reviews === "object"
    ? trip.metadata.reviews
    : {}) as Record<string, { rating?: number; comment?: string; timestamp?: string }>;

  const entries = Object.entries(reviews);
  const hasReviewed = !!me && me in reviews;
  const tripEnded = !!trip.endDate && new Date(trip.endDate) < new Date();
  const isCompleted = trip.status === "completed" || tripEnded;

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!me) return;
    setSaving(true);
    setError("");
    try {
      await api.submitTripReview(tripId, me, rating, comment.trim());
      setComment("");
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit review.");
    } finally {
      setSaving(false);
    }
  }

  if (!isCompleted) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
          <MessageSquareText size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">Reviews Locked</h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Post-trip reviews and reflections will unlock once your expedition concludes!
        </p>
        {trip.endDate && (
          <p className="text-xs text-blue-600 font-semibold mt-3">
            Expected Completion: {new Date(trip.endDate).toLocaleDateString()}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Review Submission Box */}
      {!hasReviewed && me && (
        <form onSubmit={submitReview} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Write a Trip Review</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl transition-transform hover:scale-125 ${
                    star <= rating ? "text-amber-400" : "text-slate-200"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="text-xs font-bold text-slate-700 ml-2">{rating} / 5 Stars</span>
            </div>
          </div>

          <div>
            <label htmlFor="rev-comment" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Your Feedback &amp; Memories
            </label>
            <textarea
              id="rev-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What was the best part of the trip? Any tips for future travelers?"
              className="w-full p-3.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !comment.trim()}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-2xs"
            >
              {saving ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-900 text-base">Traveler Reviews ({entries.length})</h3>

        {entries.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No reviews submitted yet. Be the first to share your trip thoughts!
          </p>
        ) : (
          entries.map(([uid, r]) => (
            <div key={uid} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-400 text-sm">
                  {[...Array(5)].map((_, i) => (
                    <span key={i}>{i < (r.rating || 5) ? "★" : "☆"}</span>
                  ))}
                </div>
                {r.timestamp && (
                  <span className="text-[11px] text-slate-400">
                    {new Date(r.timestamp).toLocaleDateString()}
                  </span>
                )}
              </div>
              {r.comment && <p className="text-xs text-slate-700 leading-relaxed font-medium">{r.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
