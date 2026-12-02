"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ImagePlus, MapPin, Globe, Users, Lock, X, Loader2,
  Plus, ChevronLeft, ChevronRight, Sparkles, CheckCircle2
} from "lucide-react";
import { api, type Trip } from "@/lib/api/client";

const VISIBILITY = [
  { value: "public", label: "Everyone", icon: Globe },
  { value: "followers", label: "Followers", icon: Users },
  { value: "private", label: "Only me", icon: Lock },
];

const MAX_IMAGES = 10;

export default function CreatePostPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);

  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [visibility, setVisibility] = useState("followers");
  const [tripId, setTripId] = useState("");
  const [trips, setTrips] = useState<Trip[]>([]);

  const [posting, setPosting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.getTrips().then(setTrips).catch(() => {});
  }, []);

  useEffect(() => {
    // Generate object URLs for all files
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    if (activePreviewIndex >= files.length) {
      setActivePreviewIndex(Math.max(0, files.length - 1));
    }
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  function handleChooseFiles(list: FileList | null) {
    setError("");
    if (!list || !list.length) return;

    const newFiles: File[] = [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (f.type.startsWith("image/")) {
        newFiles.push(f);
      }
    }

    if (!newFiles.length) {
      setError("Please choose image files.");
      return;
    }

    const combined = [...files, ...newFiles].slice(0, MAX_IMAGES);
    if (files.length + newFiles.length > MAX_IMAGES) {
      setError(`You can share up to ${MAX_IMAGES} photos per post.`);
    }

    setFiles(combined);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    if (activePreviewIndex >= index && activePreviewIndex > 0) {
      setActivePreviewIndex((i) => i - 1);
    }
  }

  async function publish() {
    if (posting) return;
    if (!files.length) {
      setError("Please add at least one photo to share.");
      return;
    }

    setPosting(true);
    setError("");
    try {
      // 1. Upload all files to S3 in parallel
      setUploadProgress(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}...`);
      const uploadPromises = files.map((f, idx) =>
        api.uploadMedia(f, "posts", `${Date.now()}_${idx}.jpg`)
      );
      const objectKeys = await Promise.all(uploadPromises);

      // 2. Create the post in backend
      setUploadProgress("Finalizing post...");
      const post = await api.createPost({
        object_key: objectKeys[0],
        object_keys: objectKeys,
        image_urls: objectKeys,
        caption: caption.trim() || undefined,
        location: location.trim() || undefined,
        visibility,
        ...(tripId ? { trip_id: tripId } : {}),
      });

      router.replace(post?.id ? `/app/posts/${post.id}` : "/app/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't publish your post.");
      setPosting(false);
      setUploadProgress("");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app" aria-label="Back" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Create a Post</h1>
      </div>

      {error && (
        <p className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      <div className="space-y-6">
        {/* Photo Selection / Carousel Studio */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Photos {files.length > 0 && `(${files.length}/${MAX_IMAGES})`}
            </h2>
            {files.length > 0 && files.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Plus size={14} /> Add more
              </button>
            )}
          </div>

          {files.length > 0 ? (
            <div className="space-y-3">
              {/* Main Photo Preview */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-square sm:aspect-[4/3] flex items-center justify-center">
                <img
                  src={previews[activePreviewIndex]}
                  alt={`Photo ${activePreviewIndex + 1}`}
                  className="w-full h-full object-cover"
                />

                {/* Remove current photo button */}
                <button
                  type="button"
                  onClick={() => removeFile(activePreviewIndex)}
                  aria-label="Remove photo"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white grid place-items-center hover:bg-black/80 transition-colors z-10"
                >
                  <X size={15} />
                </button>

                {/* Left/Right Navigation */}
                {files.length > 1 && (
                  <>
                    {activePreviewIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => setActivePreviewIndex((i) => i - 1)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white grid place-items-center z-10 transition-colors"
                      >
                        <ChevronLeft size={18} />
                      </button>
                    )}
                    {activePreviewIndex < files.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setActivePreviewIndex((i) => i + 1)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white grid place-items-center z-10 transition-colors"
                      >
                        <ChevronRight size={18} />
                      </button>
                    )}
                    <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-bold tracking-wider">
                      {activePreviewIndex + 1}/{files.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {files.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {previews.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePreviewIndex(idx)}
                      className={`relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                        activePreviewIndex === idx
                          ? "border-slate-900 ring-2 ring-slate-900/20"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                  {files.length < MAX_IMAGES && (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="w-16 h-16 shrink-0 rounded-xl border-2 border-dashed border-slate-200 grid place-items-center text-slate-400 hover:border-slate-400 hover:bg-slate-50 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-slate-200 grid place-items-center text-slate-400 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span className="text-center">
                <ImagePlus size={32} className="mx-auto mb-2 text-slate-400" />
                <span className="block text-sm font-bold text-slate-700">Choose photos to share</span>
                <span className="block text-xs text-slate-400 mt-1">Select up to 10 photos for a carousel post</span>
              </span>
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleChooseFiles(e.target.files)}
          />
        </section>

        {/* Post Metadata */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div>
            <label htmlFor="caption" className="block text-sm font-medium text-slate-700 mb-1.5">
              Caption
            </label>
            <textarea
              id="caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Say something about this moment or itinerary… Add #hashtags or @mentions"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1.5">
              Location
            </label>
            <div className="relative">
              <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Manali, Himachal Pradesh"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
            </div>
          </div>

          {trips.length > 0 && (
            <div>
              <label htmlFor="trip" className="block text-sm font-medium text-slate-700 mb-1.5">
                Attach to a Trip (optional)
              </label>
              <select
                id="trip"
                value={tripId}
                onChange={(e) => setTripId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 bg-white"
              >
                <option value="">No trip linked</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.location})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Who can see this</p>
            <div className="flex gap-2">
              {VISIBILITY.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => setVisibility(v.value)}
                  aria-pressed={visibility === v.value}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    visibility === v.value
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <v.icon size={13} /> {v.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="sticky bottom-20 lg:bottom-6 mt-8 flex items-center gap-3">
        <button
          type="button"
          onClick={publish}
          disabled={posting || !files.length}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 shadow-sm transition-all"
        >
          {posting ? (
            <>
              <Loader2 size={15} className="animate-spin text-sky-400" />
              {uploadProgress || "Publishing..."}
            </>
          ) : (
            <>Share Post 🚀</>
          )}
        </button>
        <Link
          href="/app"
          className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </div>
  );
}
