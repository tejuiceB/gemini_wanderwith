"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { ArrowRight, ArrowLeft, User, Building2, Camera, Globe, Lock } from "lucide-react";

type Role = "traveler" | "agency";

const INTERESTS = [
  "Beach", "Mountains", "City Breaks", "Road Trips", "Adventure",
  "Culture", "Food", "Photography", "Nightlife", "Wellness",
  "Camping", "Backpacking", "Luxury", "Nature", "Wildlife",
  "Surfing", "Skiing", "Diving", "History", "Art",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Role
  const [role, setRole] = useState<Role | null>(null);

  // Step 2: Basic Info
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  // Step 3: Location
  const [city, setCity] = useState("");

  // Step 4: Interests (traveler) or Agency Details (agency)
  const [interests, setInterests] = useState<string[]>([]);

  // Step 5: Privacy
  const [isPrivate, setIsPrivate] = useState(true);

  const totalSteps = role === "agency" ? 5 : 6;

  function toggleInterest(interest: string) {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  }

  async function handleComplete() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      // Upsert the profiles row (mirrors Flutter AuthService.saveProfile).
      // PATCH /v1/profile 404s when the row does not exist yet.
      await api.saveProfile({
        role,
        display_name: displayName,
        username: username.trim().toLowerCase(),
        bio,
        city,
        interests,
        is_private: isPrivate,
        post_visibility: isPrivate ? "followers" : "public",
        trips_visibility: isPrivate ? "followers" : "public",
        message_privacy: isPrivate ? "followers" : "everyone",
        allow_follow_requests: true,
        onboarding_completed: true,
      });

      await refreshSession();
      router.replace("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex gap-1.5 mb-6">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < step ? "bg-slate-900" : "bg-slate-200"}`} />
          ))}
        </div>

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="relative w-8 h-8 rounded-xl overflow-hidden">
            <Image src="/logo.png" alt="WanderWith" fill className="object-contain" />
          </div>
          <span className="text-lg font-bold text-slate-900">WanderWith</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-8">
          {error && <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}

          {/* STEP 1: Role Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Step 1 of {totalSteps}</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">How do you want to use WanderWith?</h2>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => setRole("traveler")}
                  className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 transition-all text-left ${
                    role === "traveler" ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === "traveler" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}>
                    <User size={22} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Traveler</p>
                    <p className="text-xs text-slate-500">Plan trips, discover places, connect with travelers</p>
                  </div>
                </button>
                <button
                  onClick={() => setRole("agency")}
                  className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 transition-all text-left ${
                    role === "agency" ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === "agency" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}>
                    <Building2 size={22} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Travel Agency</p>
                    <p className="text-xs text-slate-500">Host tours, manage packages, grow your business</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Basic Info */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Step 2 of {totalSteps}</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">Tell us about yourself</h2>
              </div>
              {/* Avatar */}
              <div className="flex justify-center">
                <button className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:border-slate-400 hover:text-slate-500 transition-colors">
                  <Camera size={24} />
                  <span className="text-[10px] font-medium mt-1">Add Photo</span>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Display Name</label>
                  <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your full name" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} placeholder="@username" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
                  <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell others about yourself…" rows={3} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Location */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Step 3 of {totalSteps}</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">Where are you based?</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g., Mumbai, India" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
              </div>
              <button className="w-full py-3 rounded-xl bg-slate-100 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Use my location
              </button>
            </div>
          )}

          {/* STEP 4: Interests */}
          {step === 4 && role === "traveler" && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Step 4 of {totalSteps}</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">What excites you?</h2>
                <p className="text-sm text-slate-500 mt-1">Select your travel interests</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      interests.includes(interest)
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Privacy */}
          {step === (role === "agency" ? 4 : 5) && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Step {role === "agency" ? 4 : 5} of {totalSteps}</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">Account Privacy</h2>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => setIsPrivate(false)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                    !isPrivate ? "border-slate-900 bg-slate-50" : "border-slate-200"
                  }`}
                >
                  <Globe size={22} className="text-slate-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900">Public</p>
                    <p className="text-xs text-slate-500">Anyone can see your profile and trips</p>
                  </div>
                </button>
                <button
                  onClick={() => setIsPrivate(true)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                    isPrivate ? "border-slate-900 bg-slate-50" : "border-slate-200"
                  }`}
                >
                  <Lock size={22} className="text-slate-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900">Private</p>
                    <p className="text-xs text-slate-500">Only approved followers can see your content</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 6 (Traveler) / STEP 5 (Agency): Review */}
          {step === totalSteps && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Final Step</p>
                <h2 className="text-xl font-bold text-slate-900 font-serif">Looking good!</h2>
                <p className="text-sm text-slate-500 mt-1">Review your profile and get started</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Role</span><span className="font-medium text-slate-900">{role}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="font-medium text-slate-900">{displayName || "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Username</span><span className="font-medium text-slate-900">@{username || "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">City</span><span className="font-medium text-slate-900">{city || "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Privacy</span><span className="font-medium text-slate-900">{isPrivate ? "Private" : "Public"}</span></div>
                {interests.length > 0 && (
                  <div className="flex justify-between"><span className="text-slate-500">Interests</span><span className="font-medium text-slate-900">{interests.length} selected</span></div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <button onClick={() => setStep(step - 1)} className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
                <ArrowLeft size={16} /> Back
              </button>
            )}
            {step < totalSteps ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={step === 1 && !role}
                className="flex-1 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
              >
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
              >
                {loading ? "Saving…" : "Complete Setup"}
              </button>
            )}
          </div>
        </div>

        {/* Skip */}
        <p className="text-center mt-4">
          <Link href="/app" className="text-xs text-slate-400 hover:text-slate-600">Skip for now</Link>
        </p>
      </div>
    </div>
  );
}
