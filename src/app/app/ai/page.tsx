"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, Check, CircleStop, Clock3, LoaderCircle, Mic, MicOff,
  MessageSquareText, Send, ShieldCheck, Sparkles, Volume2, WandSparkles,
} from "lucide-react";
import { useOperationsState } from "@/hooks/useOperationsState";
import {
  interpretAgentCommand, stagePlannedActions, type AgentPlan,
} from "@/lib/operations-demo";

type SpeechResultLike = { isFinal: boolean; 0: { transcript: string } };
type SpeechEventLike = { resultIndex: number; results: ArrayLike<SpeechResultLike> };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const DEMO_COMMAND = "Goa pending enquiries ko follow-up bhejo, aur kal ke Manali group ka pickup 6 AM kar do.";

export default function AIPage() {
  const { state, error: stateError } = useOperationsState();
  const [input, setInput] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [speechLanguage, setSpeechLanguage] = useState("en-IN");
  const [recording, setRecording] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [notice, setNotice] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");

  useEffect(() => {
    if (window.location.search.includes("demo=dual")) setInput(DEMO_COMMAND);
    return () => recognitionRef.current?.abort();
  }, []);

  async function runCommand(command: string) {
    if (!command.trim() || !state || planning) return;
    setPlanning(true);
    setPlan(null);
    setNotice("");
    setLiveTranscript(command.trim());
    setInput(command.trim());
    try {
      setPlan(await interpretAgentCommand(command.trim(), state));
    } finally {
      setPlanning(false);
    }
  }

  async function submitCommand(event: FormEvent) {
    event.preventDefault();
    await runCommand(input);
  }

  function startVoice() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Voice capture is not supported by this browser. You can still type the command below.");
      return;
    }
    if (recording) {
      recognitionRef.current?.stop();
      return;
    }

    finalTranscriptRef.current = "";
    setLiveTranscript("");
    setNotice("");
    const recognition = new Recognition();
    recognition.lang = speechLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result[0]?.transcript?.trim();
        if (!text) continue;
        if (result.isFinal) finalTranscriptRef.current = `${finalTranscriptRef.current} ${text}`.trim();
        else interim = `${interim} ${text}`.trim();
      }
      setLiveTranscript([finalTranscriptRef.current, interim].filter(Boolean).join(" "));
    };
    recognition.onerror = (event) => {
      setRecording(false);
      setNotice(`Voice capture stopped (${event.error}). You can continue by typing.`);
    };
    recognition.onend = () => {
      setRecording(false);
      const command = finalTranscriptRef.current.trim();
      if (command) void runCommand(command);
      else if (liveTranscript.trim()) setNotice("No final transcript was captured. Please try again or type your command.");
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setRecording(true);
    } catch (reason) {
      setRecording(false);
      setNotice(reason instanceof Error ? reason.message : "Could not start browser voice capture.");
    }
  }

  function stagePlan() {
    if (!plan?.actions.length) return;
    try {
      const staged = stagePlannedActions(plan.actions);
      setNotice(`${staged.length} action${staged.length === 1 ? "" : "s"} added to the approval queue. Nothing has been sent or changed yet.`);
      setPlan(null);
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not add these actions to the approval queue.");
    }
  }

  function speakPlan() {
    if (!plan || !("speechSynthesis" in window)) {
      setNotice("Text-to-speech is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(plan.summary));
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-5 pb-28 sm:px-7 lg:px-10 lg:py-8 lg:pb-10">
      <div className="mx-auto max-w-[1100px]">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 text-cyan-200"><Sparkles size={22} /></span>
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">WanderWith operations agent</p><h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Talk through the work</h1></div>
          </div>
          <Link href="/app/activity" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Approval queue <ArrowRight size={15} /></Link>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-950 p-5 text-white sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-cyan-100"><WandSparkles size={14} /> Voice-first · human-approved</div>
                  <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">What should we take care of?</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Speak naturally in English, Hindi or Hinglish. Mochi turns your request into reviewable CRM, group and booking actions.</p>
                </div>
                <label className="text-xs font-semibold text-slate-300">Voice language
                  <select value={speechLanguage} onChange={(event) => setSpeechLanguage(event.target.value)} className="mt-1.5 block rounded-xl border border-white/15 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300">
                    <option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option><option value="en-US">English (US)</option>
                  </select>
                </label>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-sm font-semibold">Browser voice capture</p><p className="mt-1 text-xs text-slate-400">Speech recognition support depends on your browser.</p></div>
                  <button type="button" onClick={startVoice} disabled={planning} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 ${recording ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-cyan-300 text-slate-950 hover:bg-cyan-200"}`}>
                    {recording ? <><CircleStop size={17} /> Stop listening</> : <><Mic size={17} /> Speak command</>}
                  </button>
                </div>
                {(recording || liveTranscript) && <div aria-live="polite" className="mt-4 rounded-xl bg-slate-950/60 p-3 text-sm text-slate-100"><span className="mr-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">{recording ? <><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> Listening</> : "Transcript"}</span>{liveTranscript || "Start speaking…"}</div>}
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <form onSubmit={submitCommand}>
                <label htmlFor="agent-command" className="mb-2 block text-sm font-bold text-slate-900">Or type your command</label>
                <textarea id="agent-command" rows={3} maxLength={2000} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Example: Follow up with pending Goa enquiries, but exclude confirmed customers. Move tomorrow’s Manali pickup to 6 AM." className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-900 outline-none transition focus:border-blue-400 focus:bg-white" />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onClick={() => { setInput(DEMO_COMMAND); setPlan(null); setNotice(""); }} className="text-xs font-semibold text-blue-800 hover:text-blue-950">Load flagship demo command</button>
                  <button type="submit" disabled={planning || !input.trim() || !state} className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{planning ? <><LoaderCircle size={16} className="animate-spin" /> Planning…</> : <><Send size={15} /> Interpret request</>}</button>
                </div>
              </form>

              {stateError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{stateError}</p>}
              {notice && <p aria-live="polite" className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{notice}</p>}

              {plan && <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-blue-800"><Sparkles size={18} /></span><div><h3 className="font-bold text-slate-950">Mochi’s proposed plan</h3><p className="mt-1 text-sm leading-5 text-slate-700">{plan.summary}</p></div></div>
                  <button type="button" onClick={speakPlan} aria-label="Read plan aloud" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-slate-700 hover:bg-blue-100"><Volume2 size={16} /></button>
                </div>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{plan.mode === "gemini" ? "Gemini-assisted interpretation" : "Local input-based fallback"} · {plan.language}</p>
                {plan.note && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{plan.note}</p>}
                {plan.clarification && <p className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-950"><MessageSquareText size={16} className="mt-0.5 shrink-0" />{plan.clarification}</p>}
                {plan.actions.length > 0 && <div className="mt-4 space-y-2">
                  {plan.actions.map((action, index) => <div key={`${action.type}-${action.tripId || action.destination || index}`} className="flex gap-3 rounded-xl border border-white bg-white p-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800"><Check size={15} /></span><div><p className="text-sm font-bold text-slate-900">{action.title}</p><p className="mt-0.5 text-xs leading-5 text-slate-600">{action.description}</p></div></div>)}
                </div>}
                {plan.actions.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4"><p className="flex items-center gap-1.5 text-xs text-slate-600"><ShieldCheck size={14} /> Review is still required before anything runs.</p><button type="button" onClick={stagePlan} className="rounded-full bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Add to approval queue</button></div>}
                {!plan.actions.length && !plan.clarification && <p className="mt-4 text-sm text-slate-600">No safe matching actions found. Try a more specific request or check the local demo data.</p>}
              </div>}
            </div>
          </section>

          <aside className="space-y-4">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><ShieldCheck size={18} /></span><h2 className="font-bold text-slate-950">Guardrails on every action</h2></div>
              <ul className="mt-4 space-y-3">
                {["Only saved leads, groups and bookings can be referenced.", "Confirmed customers are excluded from pending follow-ups.", "Potential duplicates are blocked before queueing.", "Approval updates the local demo only; no external message is sent."].map((text) => <li key={text} className="flex gap-2.5 text-sm leading-5 text-slate-600"><Check size={15} className="mt-0.5 shrink-0 text-emerald-700" />{text}</li>)}
              </ul>
            </section>
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-800"><Clock3 size={18} /></span><h2 className="font-bold text-slate-950">How a command flows</h2></div>
              <ol className="mt-4 space-y-3">
                {[["01", "Capture", "Speak or type in your preferred supported language."], ["02", "Interpret", "Gemini is tried first; the local parser is used if unavailable."], ["03", "Review", "Inspect and edit a proposed action before queueing."], ["04", "Approve", "Approve or reject it in the audit hub."]].map(([number, title, detail]) => <li key={number} className="flex gap-3"><span className="grid h-7 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-700">{number}</span><div><p className="text-sm font-semibold text-slate-900">{title}</p><p className="text-xs leading-5 text-slate-500">{detail}</p></div></li>)}
              </ol>
            </section>
            <p className="px-2 text-center text-[11px] leading-5 text-slate-500"><MicOff size={12} className="mr-1 inline" /> Voice capture uses your browser’s speech-recognition support. This prototype does not connect Gemini Live audio or external messaging services.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
