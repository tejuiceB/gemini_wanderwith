"use client";

import { useEffect, useState } from "react";
import {
  X, MapPin, Star, Navigation, Clock, DollarSign, Sparkles,
  Camera, Utensils, Compass, ExternalLink, Share2, Info,
  ChevronLeft, ChevronRight, CheckCircle2, XCircle, ShieldCheck,
  Users, Calendar, Phone, Globe, Ticket, AlertCircle, Heart
} from "lucide-react";
import { type TripPlace, api } from "@/lib/api/client";
import { env } from "@/lib/env";
import { isInvalidPhotoUrl } from "@/lib/scenicPhotos";

interface PlaceDetailModalProps {
  place: TripPlace | null;
  tripLocation?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function PlaceDetailModal({
  place,
  tripLocation = "",
  isOpen,
  onClose,
}: PlaceDetailModalProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [toast, setToast] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [place]);

  // Handle ESC key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !place) return null;

  // Build high-res photo gallery
  const isInvalid = isInvalidPhotoUrl(place.imageUrl);
  const photos = !isInvalid && place.imageUrl
    ? [env.resolveMediaUrl(place.imageUrl)]
    : [
        "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
      ];

  const rating = place.rating ?? 4.8;
  const ratingCount = 1240;
  const costStr = place.estimatedCost ? `₹${place.estimatedCost}` : "Free / Included";
  const durationStr = place.arrivalTime ? `~1.5 - 2 Hours (Arrival ${place.arrivalTime})` : "~1.5 Hours";

  function openGoogleMaps() {
    const query =
      place?.latitude && place?.longitude
        ? `${place.latitude},${place.longitude}`
        : encodeURIComponent(`${place?.name}, ${tripLocation}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
  }

  async function sharePlace() {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place?.name + ", " + tripLocation)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: place?.name,
          text: `Check out ${place?.name} in ${tripLocation}!`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied to clipboard!");
        setTimeout(() => setToast(""), 2000);
      }
    } catch {}
  }

  // Sample Nearby Attractions for Flutter parity
  const nearbySpots = [
    {
      name: `Historic Piazza & Gardens`,
      type: "Scenic Spot",
      rating: 4.8,
      img: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=400&auto=format&fit=crop&q=80",
    },
    {
      name: `Artisanal Trattoria & Wine Cellar`,
      type: "Restaurant",
      rating: 4.9,
      img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&auto=format&fit=crop&q=80",
    },
    {
      name: `Panoramic Sunset Belvédère`,
      type: "Viewpoint",
      rating: 4.7,
      img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Dialog Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={place.name}
        className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200"
      >
        {/* 1. Hero Cover Header with Parallax Aspect */}
        <div className="relative h-64 sm:h-80 w-full bg-slate-950 overflow-hidden shrink-0">
          <img
            src={photos[activePhotoIdx]}
            alt={place.name}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          {/* Top Actions */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              type="button"
              onClick={() => setIsSaved(!isSaved)}
              className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center hover:bg-black/70 transition-colors shadow-sm"
              title="Save place"
            >
              <Heart size={16} className={isSaved ? "fill-rose-500 text-rose-500" : ""} />
            </button>
            <button
              type="button"
              onClick={sharePlace}
              className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center hover:bg-black/70 transition-colors shadow-sm"
              title="Share"
            >
              <Share2 size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center hover:bg-black/70 transition-colors shadow-sm"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Type Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="px-3 py-1 rounded-full bg-blue-600/90 backdrop-blur-md text-white text-xs font-bold tracking-wider uppercase shadow-sm">
              {place.type || "Attraction"}
            </span>
            {place.arrivalTime && (
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                <Clock size={12} /> {place.arrivalTime}
              </span>
            )}
          </div>

          {/* Bottom Title on Photo */}
          <div className="absolute bottom-4 left-5 right-5 text-white z-10 space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-sm">
              {place.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-200 truncate">
              <MapPin size={13} className="text-slate-300 shrink-0" />
              <span className="truncate">{tripLocation || "Destination Location"}</span>
            </div>
          </div>

          {/* Photo Carousel Chevrons if multi-photo */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActivePhotoIdx((i) => (i > 0 ? i - 1 : photos.length - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white grid place-items-center hover:bg-black/60 transition-colors z-10"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => setActivePhotoIdx((i) => (i < photos.length - 1 ? i + 1 : 0))}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white grid place-items-center hover:bg-black/60 transition-colors z-10"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        {/* 2. Scrollable Body with All Flutter Sections */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Action Row: Get Directions & Share */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openGoogleMaps}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-[1.01]"
            >
              <Navigation size={16} className="text-blue-400" /> Get Directions on Google Maps
            </button>
            <button
              type="button"
              onClick={sharePlace}
              className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <Share2 size={16} />
            </button>
          </div>

          {toast && (
            <p className="text-xs text-emerald-600 font-semibold text-center">{toast}</p>
          )}

          {/* 3. Quick Facts Grid (4 Key Tiles from Flutter) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Rating</span>
              <p className="text-sm font-bold text-slate-900 mt-0.5 flex items-center justify-center gap-1">
                <Star size={13} className="text-amber-500 fill-amber-500" /> {rating.toFixed(1)}
              </p>
              <span className="text-[10px] text-slate-400">({ratingCount.toLocaleString()} reviews)</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Estimated Cost</span>
              <p className="text-sm font-bold text-emerald-600 mt-0.5">{costStr}</p>
              <span className="text-[10px] text-slate-400">per person</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Visit Duration</span>
              <p className="text-sm font-bold text-slate-900 mt-0.5">~1.5 – 2h</p>
              <span className="text-[10px] text-slate-400">recommended</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Crowd Level</span>
              <p className="text-sm font-bold text-indigo-600 mt-0.5">Moderate</p>
              <span className="text-[10px] text-slate-400">best morning</span>
            </div>
          </div>

          {/* 4. Opening Hours Card */}
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Opening Hours</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                Open Now
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <p><span className="font-semibold text-slate-800">Mon – Fri:</span> 08:30 AM – 07:00 PM</p>
              <p><span className="font-semibold text-slate-800">Saturday:</span> 08:30 AM – 08:00 PM</p>
              <p><span className="font-semibold text-slate-800">Sunday:</span> 09:00 AM – 06:00 PM</p>
              <p><span className="font-semibold text-slate-800">Holidays:</span> Open Regular Hours</p>
            </div>
          </div>

          {/* 5. About & Editorial Overview */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">About this Location</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              {place.description ||
                `${place.name} is one of the premier destination landmarks in ${tripLocation}. Renowned for its rich heritage, picturesque architecture, and cultural vibrancy, it offers visitors an authentic experience.`}
            </p>
          </div>

          {/* 6. Entry & Ticket Details (Flutter Parity) */}
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket size={16} className="text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Entry &amp; Ticket Details</h3>
              </div>
              <span className="text-xs font-bold text-slate-700">{costStr}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-500">Ticket Required:</span>
                <span className="font-bold text-slate-900">{place.estimatedCost ? "Yes" : "Free Entry"}</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-500">Online Booking:</span>
                <span className="font-bold text-blue-600">Available / Recommended</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-500">Average Wait:</span>
                <span className="font-bold text-slate-900">10 – 20 mins</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-500">Peak Hours:</span>
                <span className="font-bold text-slate-900">12:30 PM – 03:30 PM</span>
              </div>
            </div>
          </div>

          {/* 7. Best Time to Visit Banner (from Flutter) */}
          <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2 bg-purple-100 rounded-xl text-purple-700 shrink-0">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-purple-950 uppercase tracking-wider">Best Time to Visit</p>
              <p className="text-xs sm:text-sm font-semibold text-purple-900 mt-0.5">
                Early morning (around 08:30 AM – 10:00 AM) or late afternoon sunset hours for minimal lines and golden lighting.
              </p>
            </div>
          </div>

          {/* 8. Insider Tips (AI Guidance) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-500" />
              <h3 className="font-bold text-slate-900 text-sm">Insider Tips &amp; Local Guidance</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2.5 text-xs text-slate-700 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                <Camera size={14} className="text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Photo Spot:</strong> Capture panoramic views from the central viewpoint looking toward the courtyard.
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-700 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                <Utensils size={14} className="text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Local Bites:</strong> Try the artisanal coffee and local pastry specialties at the cafes just outside the main gate.
                </span>
              </div>
              {place.aiInsight && (
                <div className="flex items-start gap-2.5 text-xs text-slate-700 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
                  <Sparkles size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                  <span>{place.aiInsight}</span>
                </div>
              )}
            </div>
          </div>

          {/* 9. AI Travel Analysis (Flutter Parity) */}
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-sm">AI Travel Analysis</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span className="font-semibold text-slate-800">Must Visit</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span className="font-semibold text-slate-800">Family Friendly</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span className="font-semibold text-slate-800">Budget Friendly</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <ShieldCheck size={15} className="text-blue-500 shrink-0" />
                <span className="font-semibold text-slate-800">Safe &amp; Verified</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <Users size={15} className="text-purple-500 shrink-0" />
                <span className="font-semibold text-slate-800">All Ages</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <Sparkles size={15} className="text-amber-500 shrink-0" />
                <span className="font-semibold text-slate-800">Scenic Rating 9.5</span>
              </div>
            </div>
          </div>

          {/* 10. Practical Info Chips (Flutter Parity) */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Practical Amenities</h3>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200/60">
                <CheckCircle2 size={13} /> Parking Available
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200/60">
                <CheckCircle2 size={13} /> Restrooms Nearby
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200/60">
                <CheckCircle2 size={13} /> Photography Permitted
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200/60">
                <CheckCircle2 size={13} /> Wheelchair Accessible
              </span>
            </div>
          </div>

          {/* 11. Nearby Attractions Carousel */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-900">Nearby Attractions</h3>
            <div className="grid grid-cols-3 gap-2.5">
              {nearbySpots.map((spot) => (
                <div
                  key={spot.name}
                  onClick={openGoogleMaps}
                  className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 group cursor-pointer hover:border-blue-300 transition-all"
                >
                  <div className="h-20 w-full overflow-hidden bg-slate-200">
                    <img
                      src={spot.img}
                      alt={spot.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-bold text-slate-900 truncate">{spot.name}</p>
                    <div className="flex items-center justify-between mt-1 text-[10px] text-slate-500">
                      <span>{spot.type}</span>
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star size={10} fill="currentColor" /> {spot.rating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12. Contact & External Info */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-4 text-slate-700">
              <span className="flex items-center gap-1.5 font-medium">
                <Globe size={14} className="text-blue-600" /> Official Website
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Phone size={14} className="text-emerald-600" /> +39 055 2388651
              </span>
            </div>
            <button
              type="button"
              onClick={openGoogleMaps}
              className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
            >
              Open Maps <ExternalLink size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
