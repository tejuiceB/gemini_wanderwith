"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Camera, Upload, Trash2, X, Download, ChevronLeft, ChevronRight,
  Sparkles, Loader2, AlertCircle
} from "lucide-react";
import { type Trip, type GalleryPhoto, api } from "@/lib/api/client";
import { env } from "@/lib/env";

interface GalleryTabProps {
  tripId: string;
  trip: Trip;
  me: string | null;
  canEdit: boolean;
}

export function GalleryTab({ tripId, trip, me, canEdit }: GalleryTabProps) {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api.getPhotos(tripId)
      .then(setPhotos)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load gallery."))
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(load, [load]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      // 1. Generate an AI caption with Gemini
      let caption = `Trip memory from ${trip.location}`;
      try {
        caption = await api.generateImageCaption(file.name, trip.location);
      } catch {}

      // 2. Upload to S3
      await api.uploadTripPhoto(tripId, file, caption);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete(photo: GalleryPhoto) {
    if (!confirm("Delete this photo from the trip gallery?")) return;
    try {
      await api.deletePhoto(photo.id);
      if (activePhotoIdx !== null) setActivePhotoIdx(null);
      load();
    } catch {
      setError("Failed to delete photo.");
    }
  }

  const activePhoto = activePhotoIdx !== null ? photos[activePhotoIdx] : null;

  return (
    <div className="space-y-6 max-w-5xl">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Shared Trip Gallery ({photos.length})</h3>
          <p className="text-xs text-slate-500">Capture and cherish memories together in full resolution</p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-all inline-flex items-center gap-2 shadow-2xs"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading Memory..." : "Upload Photo"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 py-4" aria-busy="true">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-square bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      )}

      {!loading && photos.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center">
          <Camera size={36} className="text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No memories shared yet</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Click &ldquo;Upload Photo&rdquo; to save shared trip memories with AI captions.
          </p>
        </div>
      )}

      {/* Photo Grid */}
      {!loading && photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {photos.map((photo, idx) => {
            const isOwner = photo.uploadedBy === me;
            const canDelete = canEdit || isOwner;
            return (
              <div
                key={photo.id || idx}
                onClick={() => setActivePhotoIdx(idx)}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 cursor-pointer shadow-2xs hover:shadow-md transition-all"
              >
                <img
                  src={env.resolveMediaUrl(photo.imageUrl)}
                  alt={photo.caption || "Trip Memory"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                  {photo.caption && (
                    <p className="text-white text-xs font-medium truncate drop-shadow-xs">
                      {photo.caption}
                    </p>
                  )}
                  {photo.createdAt && (
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      {new Date(photo.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  )}
                </div>

                {canDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(photo);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                    title="Delete photo"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Viewer */}
      {activePhoto && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <button
            onClick={() => setActivePhotoIdx(null)}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-black/40 rounded-full"
          >
            <X size={20} />
          </button>

          {/* Left Arrow */}
          {activePhotoIdx! > 0 && (
            <button
              onClick={() => setActivePhotoIdx((idx) => (idx !== null ? idx - 1 : null))}
              className="absolute left-4 p-3 text-white/80 hover:text-white bg-black/40 hover:bg-black/70 rounded-full transition-all"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Center Image */}
          <div className="max-w-4xl max-h-[85vh] flex flex-col items-center">
            <img
              src={env.resolveMediaUrl(activePhoto.imageUrl)}
              alt={activePhoto.caption || "Trip photo"}
              className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-2xl"
            />
            {activePhoto.caption && (
              <p className="text-white text-sm font-medium mt-3 text-center max-w-lg">
                {activePhoto.caption}
              </p>
            )}
          </div>

          {/* Right Arrow */}
          {activePhotoIdx! < photos.length - 1 && (
            <button
              onClick={() => setActivePhotoIdx((idx) => (idx !== null ? idx + 1 : null))}
              className="absolute right-4 p-3 text-white/80 hover:text-white bg-black/40 hover:bg-black/70 rounded-full transition-all"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
