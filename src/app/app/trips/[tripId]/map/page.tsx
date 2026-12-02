"use client";

import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Navigation, MapPin, Layers, ZoomIn, ZoomOut,
  Car, Footprints, Bike, X, Copy, Check, Eye,
  Compass, ChevronRight, ChevronLeft, CornerUpRight, Loader2,
} from "lucide-react";
import { api, type Trip, type TripDay, type TripPlace } from "@/lib/api/client";
import { env } from "@/lib/env";
import { fetchLivePlacePhoto, isInvalidPhotoUrl } from "@/lib/scenicPhotos";
import { PlaceDetailModal } from "@/components/trip/PlaceDetailModal";

type TravelMode = "driving" | "walking" | "cycling";
type MapLayer = "standard" | "satellite" | "terrain";

const TILE_URLS: Record<MapLayer, string> = {
  standard: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  terrain: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
};

const LANDMARK_FALLBACKS = [
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=300&auto=format&fit=crop&q=80",
];

function kmBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export default function FullScreenMapPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [days, setDays] = useState<TripDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [destinationCoords, setDestinationCoords] = useState<[number, number] | null>(null);

  const [travelMode, setTravelMode] = useState<TravelMode>("driving");
  const [mapLayer, setMapLayer] = useState<MapLayer>("standard");
  const [is3DView, setIs3DView] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: number; durationMin: number } | null>(null);
  const [copied, setCopied] = useState(false);

  // Navigation state
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeNavIndex, setActiveNavIndex] = useState(0);

  // Place detail modal
  const [selectedPlace, setSelectedPlace] = useState<TripPlace | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Map refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerGroupRef = useRef<any>(null);
  const polylineBorderRef = useRef<any>(null);
  const polylineCoreRef = useRef<any>(null);

  // Load trip and plan data
  useEffect(() => {
    async function load() {
      try {
        const [tripData, planData] = await Promise.all([
          api.getTrip(tripId),
          api.getTripPlan(tripId).catch(() => []),
        ]);
        setTrip(tripData);

        let finalDays = planData || [];
        if (finalDays.length === 0) {
          const rawMeta = tripData?.metadata as any;
          if (rawMeta?.ai_plan?.day_plans?.length) {
            await api.persistTripExtras(tripId, { plan: rawMeta.ai_plan, location: tripData.location });
            finalDays = await api.getTripPlan(tripId).catch(() => []);
          }
        }
        setDays(finalDays);

        // Geocode Destination
        if (tripData?.location) {
          const dest = await api.searchPlace(tripData.location);
          if (dest?.latitude && dest?.longitude) {
            setDestinationCoords([dest.latitude, dest.longitude]);
          }
        }
      } catch {
        router.replace(`/app/trips/${tripId}`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [tripId, router]);

  // Auto-resolve any missing coordinates, outliers, or photos across days
  useEffect(() => {
    if (!days.length || !trip?.location) return;
    const center = destinationCoords;
    const isOutlier = (p: TripPlace) =>
      !!center &&
      typeof p.latitude === "number" &&
      typeof p.longitude === "number" &&
      (p.latitude !== 0 || p.longitude !== 0) &&
      kmBetween(center[0], center[1], p.latitude, p.longitude) > 35;

    const hasUnresolved = days.some((d) =>
      d.places.some(
        (p) =>
          !p.latitude ||
          !p.longitude ||
          (p.latitude === 0 && p.longitude === 0) ||
          !p.imageUrl ||
          isInvalidPhotoUrl(p.imageUrl) ||
          isOutlier(p)
      )
    );
    if (!hasUnresolved) return;

    let active = true;
    (async () => {
      const updatedDays = await Promise.all(
        days.map(async (day) => {
          const updatedPlaces = await Promise.all(
            day.places.map(async (p) => {
              let lat = p.latitude;
              let lng = p.longitude;
              let img = p.imageUrl;
              const badCoord = !lat || !lng || (lat === 0 && lng === 0) || isOutlier(p);

              if (badCoord || !img || isInvalidPhotoUrl(img)) {
                try {
                  const details = await api.searchPlace(`${p.name}, ${trip.location}`);
                  if (details) {
                    lat = details.latitude && details.latitude !== 0 ? details.latitude : lat;
                    lng = details.longitude && details.longitude !== 0 ? details.longitude : lng;
                    if (details.photoUrl && !isInvalidPhotoUrl(details.photoUrl)) {
                      img = details.photoUrl;
                    }
                  }
                } catch {}
              }

              if (!img || isInvalidPhotoUrl(img)) {
                img = await fetchLivePlacePhoto(p.name, trip.location, api.landmarkPhoto);
              }

              return {
                ...p,
                latitude: lat,
                longitude: lng,
                imageUrl: img,
              };
            })
          );

          // De-duplicate any collision coordinates per day
          const coordCounts = new Map<string, number>();
          const spreadPlaces = updatedPlaces.map((p) => {
            if (typeof p.latitude !== "number" || typeof p.longitude !== "number" || (p.latitude === 0 && p.longitude === 0)) {
              return p;
            }
            const key = `${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`;
            const count = coordCounts.get(key) || 0;
            coordCounts.set(key, count + 1);

            if (count > 0) {
              const angle = ((count * 60) % 360) * (Math.PI / 180);
              const radiusKm = 0.15 * count;
              const latOffset = (radiusKm / 111) * Math.cos(angle);
              const lngOffset = (radiusKm / (111 * Math.cos(p.latitude * Math.PI / 180))) * Math.sin(angle);
              return {
                ...p,
                latitude: p.latitude + latOffset,
                longitude: p.longitude + lngOffset,
              };
            }
            return p;
          });

          return { ...day, places: spreadPlaces };
        })
      );
      if (active) setDays(updatedDays);
    })();

    return () => { active = false; };
  }, [days.length, trip?.location, destinationCoords]);

  const currentDay = days[selectedDayIndex] || days[0];

  const validPlaces = useMemo(() => {
    if (!currentDay) return [];
    return currentDay.places.filter(
      (p) => typeof p.latitude === "number" && typeof p.longitude === "number" && (p.latitude !== 0 || p.longitude !== 0)
    );
  }, [currentDay]);

  const placesKey = useMemo(() => {
    return validPlaces.map((p) => `${p.id || p.name}:${p.latitude}:${p.longitude}`).join("|");
  }, [validPlaces]);

  const getPlaceImageUrl = useCallback((place: TripPlace, idx: number): string => {
    if (place.imageUrl && !isInvalidPhotoUrl(place.imageUrl)) {
      return env.resolveMediaUrl(place.imageUrl);
    }
    return LANDMARK_FALLBACKS[idx % LANDMARK_FALLBACKS.length];
  }, []);

  // Initialize Leaflet map
  useEffect(() => {
    if (loading || !trip) return;
    let isMounted = true;

    async function init() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      const L = (await import("leaflet")).default;

      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      if (!isMounted) return;

      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }

      const defaultCenter: [number, number] =
        validPlaces.length > 0 && validPlaces[0].latitude && validPlaces[0].longitude
          ? [validPlaces[0].latitude, validPlaces[0].longitude]
          : destinationCoords
          ? destinationCoords
          : [47.3769, 8.5417];

      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      const tileLayer = L.tileLayer(TILE_URLS[mapLayer], { maxZoom: 19, subdomains: "abcd" }).addTo(map);
      const markerGroup = L.layerGroup().addTo(map);
      const polyBorder = L.polyline([], { color: "#1e40af", weight: 7, opacity: 0.9 }).addTo(map);
      const polyCore = L.polyline([], { color: "#3b82f6", weight: 5, opacity: 1 }).addTo(map);

      mapInstance.current = map;
      tileLayerRef.current = tileLayer;
      markerGroupRef.current = markerGroup;
      polylineBorderRef.current = polyBorder;
      polylineCoreRef.current = polyCore;

      setTimeout(() => map.invalidateSize(), 50);
      setTimeout(() => map.invalidateSize(), 250);
    }

    init();

    return () => {
      isMounted = false;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [loading, trip, mapLayer, destinationCoords]);

  // Update markers and routing when places change
  useEffect(() => {
    let isCancelled = false;

    async function updateRouteAndMarkers() {
      if (!mapInstance.current || !markerGroupRef.current) return;
      const L = (await import("leaflet")).default;
      if (isCancelled) return;

      markerGroupRef.current.clearLayers();

      if (validPlaces.length === 0) {
        polylineBorderRef.current?.setLatLngs([]);
        polylineCoreRef.current?.setLatLngs([]);
        setRouteInfo(null);
        if (destinationCoords) {
          mapInstance.current.setView(destinationCoords, 14);
        }
        return;
      }

      const latLngs: [number, number][] = [];
      validPlaces.forEach((place, idx) => {
        const lat = place.latitude!;
        const lng = place.longitude!;
        latLngs.push([lat, lng]);
        const imgUrl = getPlaceImageUrl(place, idx);
        const displayName = place.name.replace(/^[0-9]+\.\s*/, "");

        const customIcon = L.divIcon({
          className: "custom-map-pin",
          html: `
            <div style="
              display: flex;
              flex-direction: column;
              align-items: center;
              transform: translate(-50%, -70%);
              cursor: pointer;
            ">
              <!-- Name Pill -->
              <div style="
                background: #0f172a;
                color: #ffffff;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 11px;
                font-weight: 700;
                padding: 3px 8px;
                border-radius: 20px;
                white-space: nowrap;
                box-shadow: 0 4px 10px rgba(0,0,0,0.35);
                border: 1.5px solid #3b82f6;
                margin-bottom: 4px;
                max-width: 150px;
                overflow: hidden;
                text-overflow: ellipsis;
              ">
                ${idx + 1}. ${displayName}
              </div>

              <!-- Photo Avatar -->
              <div style="
                position: relative;
                width: 44px;
                height: 44px;
                border-radius: 50%;
                border: 3px solid #ffffff;
                box-shadow: 0 4px 14px rgba(0,0,0,0.4);
                background: #0f172a;
              ">
                <img src="${imgUrl}" style="
                  width: 100%;
                  height: 100%;
                  border-radius: 50%;
                  object-fit: cover;
                  display: block;
                " onerror="this.src='https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=100&auto=format&fit=crop&q=80'" />
                <span style="
                  position: absolute;
                  bottom: -3px;
                  right: -3px;
                  background: #2563eb;
                  color: #ffffff;
                  width: 18px;
                  height: 18px;
                  border-radius: 50%;
                  font-size: 10px;
                  font-weight: 800;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  border: 1.5px solid #ffffff;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                ">${idx + 1}</span>
              </div>
            </div>
          `,
          iconSize: [44, 68],
          iconAnchor: [22, 52],
        });

        const marker = L.marker([lat, lng], { icon: customIcon });

        const popupContent = document.createElement("div");
        popupContent.style.padding = "6px";
        popupContent.style.fontFamily = "-apple-system, BlinkMacSystemFont, sans-serif";
        popupContent.innerHTML = `
          <div style="font-weight: 800; font-size: 14px; color: #0f172a; margin-bottom: 2px;">
            ${idx + 1}. ${displayName}
          </div>
          <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">
            ${place.type || "Attraction"} ${place.arrivalTime ? `· Arrival ~${place.arrivalTime}` : ""}
          </div>
          <button id="fullscreen-btn-${idx}" style="
            background: #2563eb;
            color: #ffffff;
            border: none;
            padding: 6px 12px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            width: 100%;
          ">View Details →</button>
        `;

        marker.bindPopup(popupContent);
        marker.on("popupopen", () => {
          const btn = document.getElementById(`fullscreen-btn-${idx}`);
          if (btn) {
            btn.onclick = () => {
              setSelectedPlace(place);
              setDetailModalOpen(true);
            };
          }
        });

        markerGroupRef.current.addLayer(marker);
      });

      // OSRM road geometry
      let detailedCoords: [number, number][] = latLngs;
      if (validPlaces.length >= 2) {
        const osrmProfile = travelMode === "walking" ? "walking" : travelMode === "cycling" ? "cycling" : "driving";
        const coordStr = validPlaces.map((p) => `${p.longitude},${p.latitude}`).join(";");
        try {
          const res = await fetch(
            `https://router.project-osrm.org/route/v1/${osrmProfile}/${coordStr}?overview=full&geometries=geojson`
          );
          const data = await res.json();
          if (!isCancelled && data.code === "Ok" && data.routes?.[0]) {
            const route = data.routes[0];
            detailedCoords = route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]);
            setRouteInfo({
              distanceKm: Math.round((route.distance / 1000) * 10) / 10,
              durationMin: Math.round(route.duration / 60),
            });
          }
        } catch {
          detailedCoords = latLngs;
        }
      }

      if (isCancelled) return;

      polylineBorderRef.current?.setLatLngs(detailedCoords);
      polylineCoreRef.current?.setLatLngs(detailedCoords);

      if (latLngs.length > 0) {
        const bounds = L.latLngBounds(latLngs);
        mapInstance.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
      }
    }

    const timer = setTimeout(updateRouteAndMarkers, 100);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [placesKey, travelMode, destinationCoords, getPlaceImageUrl, validPlaces]);

  function startInAppNavigation() {
    setIsNavigating(true);
    setActiveNavIndex(0);
    if (validPlaces.length > 0 && validPlaces[0].latitude && validPlaces[0].longitude) {
      mapInstance.current?.flyTo([validPlaces[0].latitude, validPlaces[0].longitude], 17, { duration: 1.2 });
    }
  }

  function nextNavStep() {
    if (activeNavIndex < validPlaces.length - 1) {
      const nextIdx = activeNavIndex + 1;
      setActiveNavIndex(nextIdx);
      const place = validPlaces[nextIdx];
      if (place.latitude && place.longitude) {
        mapInstance.current?.flyTo([place.latitude, place.longitude], 17, { duration: 1.2 });
      }
    }
  }

  function prevNavStep() {
    if (activeNavIndex > 0) {
      const prevIdx = activeNavIndex - 1;
      setActiveNavIndex(prevIdx);
      const place = validPlaces[prevIdx];
      if (place.latitude && place.longitude) {
        mapInstance.current?.flyTo([place.latitude, place.longitude], 17, { duration: 1.2 });
      }
    }
  }

  function handleCopyDirections() {
    if (!validPlaces.length) return;
    const lines = validPlaces.map(
      (p, i) => `${i + 1}. ${p.name}${p.arrivalTime ? ` (~${p.arrivalTime})` : ""}${(p as any).address ? ` - ${(p as any).address}` : ""}`
    );
    const text = `Trip Itinerary: Day ${selectedDayIndex + 1} (${trip?.location})\n${lines.join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const currentNavPlace = validPlaces[activeNavIndex];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 flex">
      {/* Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`w-full h-full z-0 transition-transform duration-500 ${
          is3DView ? "rotate-x-[24deg] scale-[1.08]" : ""
        }`}
      />

      {/* Top Left Floating Trip Header */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.push(`/app/trips/${tripId}`)}
          className="p-2.5 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors shadow-lg flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft size={16} /> Back to Trip
        </button>

        {trip && (
          <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-200 shadow-lg text-xs">
            <span className="font-extrabold text-slate-900 block truncate max-w-44 sm:max-w-64">
              {trip.name}
            </span>
            <span className="text-[11px] text-slate-500">{trip.location}</span>
          </div>
        )}
      </div>

      {/* Top Center Day Selector Chips */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 hidden md:flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200 shadow-xl">
        {days.map((day, idx) => (
          <button
            key={day.id || idx}
            onClick={() => setSelectedDayIndex(idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedDayIndex === idx
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Day {day.dayNumber || idx + 1}
          </button>
        ))}
      </div>

      {/* Top Right Map Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIs3DView(!is3DView)}
          className={`px-3 py-2 rounded-2xl backdrop-blur-md border text-xs font-bold shadow-lg transition-all flex items-center gap-1.5 ${
            is3DView
              ? "bg-purple-600 text-white border-purple-500 shadow-purple-500/25"
              : "bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-50"
          }`}
          title="Toggle 3D View"
        >
          <Compass size={14} className={is3DView ? "rotate-45 transition-transform" : ""} /> 3D View
        </button>

        <button
          type="button"
          onClick={() => setMapLayer((l) => (l === "standard" ? "satellite" : l === "satellite" ? "terrain" : "standard"))}
          className="px-3 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-800 text-xs font-bold shadow-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          title="Switch Map Layers"
        >
          <Layers size={14} /> {mapLayer === "standard" ? "Satellite" : mapLayer === "satellite" ? "Terrain" : "Standard"}
        </button>

        <button
          type="button"
          onClick={() => setSheetExpanded(!sheetExpanded)}
          className={`px-3 py-2 rounded-2xl backdrop-blur-md border text-xs font-bold shadow-lg transition-colors flex items-center gap-1.5 ${
            sheetExpanded
              ? "bg-blue-600 text-white border-blue-500"
              : "bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Navigation size={14} /> {sheetExpanded ? "Hide Stops" : `Stops (${validPlaces.length})`}
        </button>
      </div>

      {/* Live Navigation HUD */}
      {isNavigating && currentNavPlace && (
        <div className="absolute top-20 left-4 right-4 sm:right-auto sm:w-96 bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-3xl shadow-2xl z-30 border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 grid place-items-center shrink-0">
                <CornerUpRight size={22} className="stroke-[2.5]" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Step {activeNavIndex + 1} of {validPlaces.length} · Live Navigation
                </span>
                <p className="text-sm font-bold text-white mt-0.5 truncate">
                  Head to {currentNavPlace.name}
                </p>
                <p className="text-xs text-slate-300 truncate">
                  {currentNavPlace.type || "Attraction"} {currentNavPlace.arrivalTime ? `· Arrival ~${currentNavPlace.arrivalTime}` : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsNavigating(false)}
              className="text-slate-400 hover:text-white p-1"
              title="Exit Navigation"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={prevNavStep}
              disabled={activeNavIndex === 0}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold hover:bg-slate-700 disabled:opacity-30 transition-colors flex items-center gap-1"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPlace(currentNavPlace);
                setDetailModalOpen(true);
              }}
              className="text-xs font-bold text-sky-400 hover:underline"
            >
              View Place Info
            </button>
            <button
              type="button"
              onClick={nextNavStep}
              disabled={activeNavIndex === validPlaces.length - 1}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 disabled:opacity-30 transition-colors flex items-center gap-1"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Directions Sidebar */}
      {sheetExpanded && (
        <div className="absolute top-20 right-4 bottom-6 w-full max-w-sm bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200 shadow-2xl z-20 flex flex-col overflow-hidden animate-in slide-in-from-right-4 duration-300">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Day {selectedDayIndex + 1} Directions
              </h3>
              <p className="text-xs text-slate-500">
                {validPlaces.length} Stops planned in {trip?.location}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSheetExpanded(false)}
              className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>

          {/* Travel Mode Pills */}
          <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
            {(["driving", "walking", "cycling"] as TravelMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTravelMode(mode)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition-all flex items-center justify-center gap-1.5 ${
                  travelMode === mode
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {mode === "driving" && <Car size={13} />}
                {mode === "walking" && <Footprints size={13} />}
                {mode === "cycling" && <Bike size={13} />}
                {mode}
              </button>
            ))}
          </div>

          {/* Places List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {validPlaces.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Compass size={32} className="mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">No stops with coordinates</p>
              </div>
            ) : (
              validPlaces.map((place, idx) => {
                const imgUrl = getPlaceImageUrl(place, idx);
                const displayName = place.name.replace(/^[0-9]+\.\s*/, "");
                return (
                  <div
                    key={place.id || idx}
                    onClick={() => {
                      if (place.latitude && place.longitude) {
                        mapInstance.current?.flyTo([place.latitude, place.longitude], 16, { duration: 1 });
                      }
                    }}
                    className="p-3 bg-white rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all flex items-start gap-3 group"
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                      <img src={imgUrl} alt={displayName} className="w-full h-full object-cover" />
                      <span className="absolute top-1 left-1 w-4 h-4 rounded-md bg-black/70 text-white text-[9px] font-extrabold grid place-items-center">
                        {idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                        {displayName}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {place.type || "Attraction"} {place.arrivalTime ? `· ~${place.arrivalTime}` : ""}
                      </p>
                      {place.aiInsight && (
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                          {place.aiInsight}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Action Bar */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
            <button
              type="button"
              onClick={startInAppNavigation}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Navigation size={14} className="fill-current" /> Start In-App Navigation
            </button>
            <button
              type="button"
              onClick={handleCopyDirections}
              className="w-full py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? "Copied to Clipboard!" : "Copy Route Directions"}
            </button>
          </div>
        </div>
      )}

      {/* Place Detail Modal */}
      {selectedPlace && (
        <PlaceDetailModal
          isOpen={detailModalOpen}
          place={selectedPlace}
          tripLocation={trip?.location || ""}
          onClose={() => {
            setDetailModalOpen(false);
            setSelectedPlace(null);
          }}
        />
      )}
    </div>
  );
}
