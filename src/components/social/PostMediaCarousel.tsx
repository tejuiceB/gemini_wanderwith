"use client";

import { useState, useRef, TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Heart, ImageOff } from "lucide-react";
import { env } from "@/lib/env";

interface PostMediaCarouselProps {
  images: string[];
  alt?: string;
  onDoubleTap?: () => void;
  aspectRatio?: string;
  className?: string;
  showIndicators?: boolean;
}

export function PostMediaCarousel({
  images,
  alt = "Post photo",
  onDoubleTap,
  aspectRatio,
  className = "",
  showIndicators = true,
}: PostMediaCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [ratios, setRatios] = useState<Record<number, number>>({});

  // Touch swipe support
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const validImages = images.filter(Boolean);

  function prev(e?: React.MouseEvent) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentIndex((i) => Math.max(0, i - 1));
  }

  function next(e?: React.MouseEvent) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentIndex((i) => Math.min(validImages.length - 1, i + 1));
  }

  function handleTouchStart(e: TouchEvent) {
    touchStartX.current = e.targetTouches[0].clientX;
  }

  function handleTouchMove(e: TouchEvent) {
    touchEndX.current = e.targetTouches[0].clientX;
  }

  function handleTouchEnd() {
    if (touchStartX.current == null || touchEndX.current == null) return;
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 40;
    if (diff > threshold) {
      next();
    } else if (diff < -threshold) {
      prev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  }

  function handleDoubleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setShowHeart(true);
    if (onDoubleTap) onDoubleTap();
    setTimeout(() => setShowHeart(false), 800);
  }

  if (!validImages.length) {
    return (
      <div className={`w-full aspect-square bg-slate-100 grid place-items-center rounded-2xl ${className}`}>
        <ImageOff size={28} className="text-slate-300" />
      </div>
    );
  }

  const currentMedia = validImages[currentIndex];
  const isBroken = brokenUrls[currentMedia];
  const activeRatio = ratios[currentIndex] ?? ratios[0];

  const dynamicStyle: React.CSSProperties =
    aspectRatio && aspectRatio !== "auto"
      ? {}
      : activeRatio
      ? { aspectRatio: String(activeRatio) }
      : { minHeight: "260px" };

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-100 select-none group transition-all duration-200 ${
        aspectRatio && aspectRatio !== "auto" ? aspectRatio : ""
      } ${className}`}
      style={dynamicStyle}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onDoubleClick={handleDoubleClick}
    >
      {/* Sliding Images Track */}
      <div
        className="flex w-full h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {validImages.map((img, idx) => {
          const resolved = env.resolveMediaUrl(img);
          const broken = brokenUrls[img];

          return (
            <div
              key={idx}
              className="w-full h-full shrink-0 relative bg-slate-100 flex items-center justify-center overflow-hidden"
            >
              {broken ? (
                <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center text-slate-400 gap-1 bg-slate-100">
                  <ImageOff size={24} />
                  <span className="text-[11px] font-medium">Image unavailable</span>
                </div>
              ) : (
                <img
                  src={resolved}
                  alt={`${alt} (${idx + 1}/${validImages.length})`}
                  loading={idx === 0 ? "eager" : "lazy"}
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    if (el.naturalWidth > 0 && el.naturalHeight > 0) {
                      const r = el.naturalWidth / el.naturalHeight;
                      setRatios((prev) => ({ ...prev, [idx]: r }));
                    }
                  }}
                  onError={() => setBrokenUrls((b) => ({ ...b, [img]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Double Tap Heart Pop Animation */}
      {showHeart && (
        <div className="absolute inset-0 pointer-events-none grid place-items-center z-30">
          <div className="animate-ping duration-500 scale-150">
            <Heart size={80} className="text-white fill-white drop-shadow-2xl opacity-90" />
          </div>
        </div>
      )}

      {/* Multi-image Controls */}
      {validImages.length > 1 && (
        <>
          {/* Navigation Chevron Buttons */}
          {currentIndex > 0 && (
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-xs text-white grid place-items-center transition-all opacity-80 group-hover:opacity-100 shadow-md"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {currentIndex < validImages.length - 1 && (
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-xs text-white grid place-items-center transition-all opacity-80 group-hover:opacity-100 shadow-md"
            >
              <ChevronRight size={18} />
            </button>
          )}

          {/* Top-Right Counter Badge */}
          <div className="absolute top-3 right-3 z-20 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold tracking-wider pointer-events-none">
            {currentIndex + 1}/{validImages.length}
          </div>

          {/* Bottom Dot Indicators */}
          {showIndicators && (
            <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center items-center gap-1.5 pointer-events-none">
              {validImages.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === currentIndex
                      ? "w-5 bg-white shadow-xs"
                      : "w-1.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
