"use client";

import { useEffect, useRef, useState } from "react";
import {
  X, Image as ImageIcon, Sparkles, Send, Loader2, MapPin,
  CheckCircle2, AlertCircle, RefreshCw
} from "lucide-react";
import { api } from "@/lib/api/client";

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateStoryModal({ isOpen, onClose, onSuccess }: CreateStoryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Auto-trigger file input when modal is opened without a file
  useEffect(() => {
    if (isOpen && !selectedFile && !uploading && !success) {
      const timer = setTimeout(() => {
        fileInputRef.current?.click();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, selectedFile, uploading, success]);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  function handleFileChange(files: FileList | null) {
    setError("");
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleChooseAnother() {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError("");
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 50);
  }

  async function handleSendStory() {
    if (!selectedFile || uploading) return;
    setUploading(true);
    setError("");
    try {
      await api.createStory(selectedFile, caption, location);
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 1000);
    } catch (err: any) {
      setError(err?.message || "Failed to publish story. Please try again.");
      setUploading(false);
    }
  }

  function handleClose() {
    if (uploading) return;
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setCaption("");
    setLocation("");
    setError("");
    setSuccess(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      {/* Hidden file input that opens user's gallery / file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files)}
      />

      <div className="bg-white rounded-3xl max-w-sm sm:max-w-md w-full overflow-hidden shadow-2xl border border-slate-200/80 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 animate-pulse" />
            <h3 className="font-extrabold text-slate-900 text-sm">Add New Story</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors disabled:opacity-30"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* If No Image Selected yet */}
          {!previewUrl && (
            <div className="py-12 px-4 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 grid place-items-center mx-auto shadow-inner">
                <ImageIcon size={30} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Select a Photo for your Story</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Stories are visible to other travelers and squad members for 24 hours.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-bold hover:bg-slate-800 transition-all shadow-md inline-flex items-center gap-2"
              >
                <ImageIcon size={16} /> Open Gallery
              </button>
            </div>
          )}

          {/* If Image Selected -> Preview & Story Controls */}
          {previewUrl && (
            <div className="space-y-4">
              {/* 9:16 Instagram-style Story Preview Frame */}
              <div className="relative aspect-[9/14] sm:aspect-[9/13] max-h-[50vh] w-full rounded-2xl overflow-hidden bg-slate-950 shadow-lg border border-slate-200 flex items-center justify-center group">
                <img
                  src={previewUrl}
                  alt="Story preview"
                  className="w-full h-full object-cover"
                />

                {/* Overlay Change Photo Button */}
                <button
                  type="button"
                  onClick={handleChooseAnother}
                  disabled={uploading}
                  className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold hover:bg-slate-900 transition-colors flex items-center gap-1.5 shadow-md"
                >
                  <RefreshCw size={12} /> Change
                </button>

                {/* Overlay Caption Preview if typed */}
                {caption && (
                  <div className="absolute bottom-4 left-3 right-3 bg-slate-950/75 backdrop-blur-md p-2.5 rounded-xl text-white text-xs font-medium text-center border border-white/10 shadow-lg">
                    {caption}
                  </div>
                )}
              </div>

              {/* Caption Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Story Caption (Optional)
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Add a thought, highlight, or quote..."
                  maxLength={120}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                  disabled={uploading}
                />
              </div>

              {/* Location Tag */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Location Tag (Optional)
                </label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Kyoto, Japan or Kasol Cafe"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                    disabled={uploading}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Success confirmation */}
          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center justify-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Story shared successfully! 🚀
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {previewUrl && (
          <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={uploading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSendStory}
              disabled={uploading || success}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Sending Story...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 size={14} /> Sent!
                </>
              ) : (
                <>
                  <Send size={14} /> Send Story
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
