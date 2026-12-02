"use client";

import { useEffect, useState, useCallback } from "react";
import { Receipt, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { type TripPoll, api } from "@/lib/api/client";

interface PollsTabProps {
  tripId: string;
  me: string | null;
  canEdit: boolean;
}

export function PollsTab({ tripId, me, canEdit }: PollsTabProps) {
  const [polls, setPolls] = useState<TripPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [saving, setSaving] = useState(false);
  const [voting, setVoting] = useState<string | null>(null);

  const load = useCallback(() => {
    api.getPolls(tripId)
      .then(setPolls)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load polls."))
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(load, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const opts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || opts.length < 2) {
      setError("A poll needs a question and at least two options.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api.createPoll({
        tripId,
        question: question.trim(),
        options: opts,
        allowMultiple,
      });
      setQuestion("");
      setOptions(["", ""]);
      setOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the poll.");
    } finally {
      setSaving(false);
    }
  }

  async function handleVote(pollId: string, optionId: string, pollAllowMultiple: boolean) {
    setVoting(optionId);
    setError("");
    try {
      await api.castPollVote(pollId, optionId, pollAllowMultiple);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not record your vote.");
    } finally {
      setVoting(null);
    }
  }

  async function handleDeletePoll(pollId: string) {
    try {
      await api.deletePoll(pollId);
      setPolls((prev) => prev.filter((p) => p.id !== pollId));
    } catch {
      setError("Could not delete poll.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-4xl py-6" aria-busy="true">
        {[1, 2].map((i) => (
          <div key={i} className="h-36 bg-slate-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Header & Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Squad Polls &amp; Decision Voting</h3>
          <p className="text-xs text-slate-500">Vote on destinations, activity options, or dining spots</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setOpen((v) => !v)}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} /> {open ? "Cancel" : "Create Poll"}
          </button>
        )}
      </div>

      {/* Create Poll Form Modal / Box */}
      {open && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-slate-900 text-sm">New Group Poll</h4>
          <div>
            <label htmlFor="pl-q" className="block text-xs font-bold text-slate-700 mb-1">
              Poll Question
            </label>
            <input
              id="pl-q"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Which day should we do the high-altitude trek?"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">Options</label>
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <input
                  required
                  value={opt}
                  onChange={(e) =>
                    setOptions((o) => o.map((v, j) => (j === i ? e.target.value : v)))
                  }
                  placeholder={`Option ${i + 1}`}
                  className="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions((o) => o.filter((_, j) => j !== i))}
                    className="p-2 text-slate-400 hover:text-red-500 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setOptions((o) => [...o, ""])}
              className="text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              + Add Option
            </button>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={(e) => setAllowMultiple(e.target.checked)}
                className="rounded border-slate-300 accent-slate-900"
              />
              Allow multiple choices
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Publishing..." : "Publish Poll"}
            </button>
          </div>
        </form>
      )}

      {/* Polls List */}
      {polls.length === 0 && !open ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Receipt size={32} className="text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No active polls</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {canEdit ? "Create a poll to decide activities and plans as a squad." : "Only admins can create polls."}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {polls.map((poll) => {
            const total = poll.votes.length;
            const myVote = me ? poll.votes.find((v) => v.userId === me) : undefined;
            return (
              <div key={poll.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h4 className="font-bold text-slate-900 text-sm leading-snug">{poll.question}</h4>
                    {canEdit && (
                      <button
                        onClick={() => handleDeletePoll(poll.id)}
                        className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                        title="Delete poll"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {/* Options & Percentage Bars */}
                  <div className="space-y-2">
                    {poll.options.map((opt) => {
                      const count = poll.votes.filter((v) => v.optionId === opt.id).length;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      const mine = myVote?.optionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleVote(poll.id, opt.id, poll.allowMultiple)}
                          disabled={voting === opt.id}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                            mine
                              ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500"
                              : "border-slate-200/80 bg-slate-50 hover:bg-slate-100"
                          }`}
                        >
                          <div className="flex justify-between items-center text-xs mb-1.5 font-medium">
                            <span className={`truncate flex items-center gap-1.5 ${mine ? "font-bold text-blue-900" : "text-slate-800"}`}>
                              {mine && <CheckCircle2 size={13} className="text-blue-600 shrink-0" />}
                              {opt.optionText}
                            </span>
                            <span className="font-bold text-slate-600 shrink-0 ml-2">{pct}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="text-[11px] font-semibold text-slate-400 border-t border-slate-100 pt-2 flex justify-between">
                  <span>{total} vote{total === 1 ? "" : "s"}</span>
                  <span>{poll.allowMultiple ? "Multi-choice" : "Single choice"}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
