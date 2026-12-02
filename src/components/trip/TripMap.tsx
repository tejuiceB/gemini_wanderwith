"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Navigation, Layers, Maximize2, X, ChevronRight, ChevronLeft,
  Compass, CornerUpRight
} from "lucide-react";
import { type TripPlace, api } from "@/lib/api/client";
import { env } from "@/lib/env";
import { fetchLivePlacePhoto, isInvalidPhotoUrl } from "@/lib/scenicPhotos";

interface TripMapProps {
  location: string;
  places: TripPlace[];
  dayNumber?: number;
  tripId?: string;
  onSelectPlace?: (place: TripPlace) => void;
}

type TravelMode = "driving" | "walking" | "cycling";
type MapLayer = "standard" | "satellite" | "terrain";

const TILE_URLS: Record<MapLayer, string> = {
  standard: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  terrain: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
};

// A stop sitting further than this from the trip-city center is treated as a
// wrong-city geocode (e.g. a same-named place resolved to another city) and
// re-resolved. 35km is strict to prevent cross-region mismatch.
const OUTLIER_KM = 35;

function kmBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

// Curated high-res landmark fallbacks
const LANDMARK_FALLBACKS = [
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=300&auto=format&fit=crop&q=80",
];

export function TripMap({ location, places, dayNumber = 1, tripId, onSelectPlace }: TripMapProps) {
  const router = useRouter();
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const mapInstance = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerGroupRef = useRef<any>(null);
  const polylineBorderRef = useRef<any>(null);
  const polylineCoreRef = useRef<any>(null);

  const [resolvedPlaces, setResolvedPlaces] = useState<TripPlace[]>(places);
  const [destinationCoords, setDestinationCoords] = useState<[number, number] | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>("driving");
  const [mapLayer, setMapLayer] = useState<MapLayer>("standard");
  const [is3DView, setIs3DView] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: number; durationMin: number } | null>(null);

  // In-App Live Navigation Mode
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeNavIndex, setActiveNavIndex] = useState(0);

  // Sync places prop
  useEffect(() => {
    setResolvedPlaces(places);
  }, [places]);

  // 1. Geocode Destination to get accurate map center (Never default to Florence/Firenze!)
  useEffect(() => {
    let active = true;
    async function resolveDestinationCenter() {
      if (!location) return;
      try {
        const destInfo = await api.searchPlace(location);
        if (active && destInfo?.latitude && destInfo?.longitude) {
          setDestinationCoords([destInfo.latitude, destInfo.longitude]);
          if (mapInstance.current && (!resolvedPlaces || resolvedPlaces.length === 0)) {
            mapInstance.current.setView([destInfo.latitude, destInfo.longitude], 13);
          }
        }
      } catch {}
    }
    resolveDestinationCenter();
    return () => { active = false; };
  }, [location]);

  // 2. Automatically geocode any places with missing coordinates or images in background
  useEffect(() => {
    let active = true;
    async function resolveMissingData() {
      if (!places || places.length === 0) return;
      const center = destinationCoords;
      // A stop is "wrong-city" if we know the city center and it sits absurdly far.
      const isOutlier = (p: TripPlace) =>
        !!center &&
        typeof p.latitude === "number" &&
        typeof p.longitude === "number" &&
        (p.latitude !== 0 || p.longitude !== 0) &&
        kmBetween(center[0], center[1], p.latitude, p.longitude) > OUTLIER_KM;
      const needsFix = (p: TripPlace) =>
        !p.latitude ||
        !p.longitude ||
        (p.latitude === 0 && p.longitude === 0) ||
        !p.imageUrl ||
        isInvalidPhotoUrl(p.imageUrl) ||
        isOutlier(p);
      if (!places.some(needsFix)) return;

      const updated = await Promise.all(
        places.map(async (p, idx) => {
          let lat = p.latitude;
          let lng = p.longitude;
          let img = p.imageUrl;
          const badCoord = !lat || !lng || (lat === 0 && lng === 0) || isOutlier(p);

          if (badCoord || !img || isInvalidPhotoUrl(img)) {
            try {
              const query = `${p.name}, ${location}`;
              const details = await api.searchPlace(query);
              if (details) {
                // On a wrong-city coordinate, always take the re-resolved (city-biased) point.
                if (details.latitude && details.latitude !== 0) lat = details.latitude;
                if (details.longitude && details.longitude !== 0) lng = details.longitude;
                if (details.photoUrl && !isInvalidPhotoUrl(details.photoUrl)) {
                  img = details.photoUrl;
                }
              }
            } catch {}
          }

          if (!img || isInvalidPhotoUrl(img)) {
            img = await fetchLivePlacePhoto(p.name, location, api.landmarkPhoto);
          }

          return {
            ...p,
            latitude: lat,
            longitude: lng,
            imageUrl: img || LANDMARK_FALLBACKS[idx % LANDMARK_FALLBACKS.length],
          };
        })
      );

      // Smart de-duplication: If two or more stops have identical coordinates,
      // spread them out along a mini radius (~100m-250m) so every marker and number badge is visible!
      const coordCounts = new Map<string, number>();
      const spreadPlaces = updated.map((p) => {
        if (typeof p.latitude !== "number" || typeof p.longitude !== "number" || (p.latitude === 0 && p.longitude === 0)) {
          return p;
        }
        const key = `${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`;
        const count = coordCounts.get(key) || 0;
        coordCounts.set(key, count + 1);

        if (count > 0) {
          const angle = ((count * 60) % 360) * (Math.PI / 180);
          const radiusKm = 0.15 * count; // 150m offset per collision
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

      if (active) {
        setResolvedPlaces(spreadPlaces);
      }
    }

    resolveMissingData();
    return () => { active = false; };
  }, [places, location, destinationCoords]);

  // Filter valid places with coordinates
  const validPlaces = useMemo(() => {
    return resolvedPlaces.filter(
      (p) => typeof p.latitude === "number" && typeof p.longitude === "number" && (p.latitude !== 0 || p.longitude !== 0)
    );
  }, [resolvedPlaces]);

  const placesKey = useMemo(() => {
    return validPlaces.map((p) => `${p.id || p.name}:${p.latitude}:${p.longitude}`).join("|");
  }, [validPlaces]);

  function getPlaceImageUrl(place: TripPlace, idx: number): string {
    if (place.imageUrl && !isInvalidPhotoUrl(place.imageUrl)) {
      return env.resolveMediaUrl(place.imageUrl);
    }
    return LANDMARK_FALLBACKS[idx % LANDMARK_FALLBACKS.length];
  }

  // 3. Initialize Embedded Leaflet Map ONCE
  useEffect(() => {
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

      if (!isMounted || mapInstance.current) return;

      const initialCenter: [number, number] =
        validPlaces.length > 0 && validPlaces[0].latitude && validPlaces[0].longitude
          ? [validPlaces[0].latitude, validPlaces[0].longitude]
          : destinationCoords
          ? destinationCoords
          : [47.3769, 8.5417]; // Fallback to destination center

      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      const tileLayer = L.tileLayer(TILE_URLS.standard, { maxZoom: 19, subdomains: "abcd" }).addTo(map);
      const markerGroup = L.layerGroup().addTo(map);
      const polyBorder = L.polyline([], { color: "#1e40af", weight: 6, opacity: 0.9 }).addTo(map);
      const polyCore = L.polyline([], { color: "#3b82f6", weight: 4, opacity: 1 }).addTo(map);

      mapInstance.current = map;
      tileLayerRef.current = tileLayer;
      markerGroupRef.current = markerGroup;
      polylineBorderRef.current = polyBorder;
      polylineCoreRef.current = polyCore;
    }

    init();

    return () => {
      isMounted = false;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [destinationCoords]);

  // 4. Update Map Tiles when layer changes
  useEffect(() => {
    if (tileLayerRef.current) {
      tileLayerRef.current.setUrl(TILE_URLS[mapLayer]);
    }
  }, [mapLayer]);

  // 5. Fetch Road Routing & Update Embed Map Layers with Photo Pins & Name Pills
  useEffect(() => {
    let isCancelled = false;

    async function updateRouteAndMarkers() {
      if (!mapInstance.current) return;
      const L = (await import("leaflet")).default;
      if (isCancelled || !markerGroupRef.current) return;

      markerGroupRef.current.clearLayers();

      if (validPlaces.length === 0) {
        polylineBorderRef.current?.setLatLngs([]);
        polylineCoreRef.current?.setLatLngs([]);
        setRouteInfo(null);
        if (destinationCoords) {
          mapInstance.current.setView(destinationCoords, 13);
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

        // Rich Photo Avatar Marker with Place Name Pill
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
              <!-- Place Name Pill -->
              <div style="
                background: #0f172a;
                color: #ffffff;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 11px;
                font-weight: 700;
                padding: 3px 8px;
                border-radius: 20px;
                white-space: nowrap;
                box-shadow: 0 4px 10px rgba(0,0,0,0.3);
                border: 1.5px solid #3b82f6;
                margin-bottom: 4px;
                max-width: 140px;
                overflow: hidden;
                text-overflow: ellipsis;
              ">
                ${idx + 1}. ${displayName}
              </div>

              <!-- Photo Avatar & Number Badge -->
              <div style="
                position: relative;
                width: 42px;
                height: 42px;
                border-radius: 50%;
                border: 2.5px solid #ffffff;
                box-shadow: 0 4px 12px rgba(0,0,0,0.35);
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
                  bottom: -2px;
                  right: -2px;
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
          iconSize: [42, 64],
          iconAnchor: [21, 50],
        });

        const marker = L.marker([lat, lng], { icon: customIcon });

        const popupContent = document.createElement("div");
        popupContent.style.padding = "6px";
        popupContent.style.fontFamily = "-apple-system, BlinkMacSystemFont, sans-serif";
        popupContent.innerHTML = `
          <div style="font-weight: 800; font-size: 13px; color: #0f172a; margin-bottom: 2px;">
            ${idx + 1}. ${displayName}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 8px;">
            ${place.type || "Attraction"} ${place.arrivalTime ? `· Arrival ~${place.arrivalTime}` : ""}
          </div>
          <button id="embed-btn-${idx}" style="
            background: #2563eb;
            color: #ffffff;
            border: none;
            padding: 6px 12px;
            border-radius: 10px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            width: 100%;
          ">View Details →</button>
        `;

        marker.bindPopup(popupContent);
        marker.on("popupopen", () => {
          const btn = document.getElementById(`embed-btn-${idx}`);
          if (btn && onSelectPlace) {
            btn.onclick = () => onSelectPlace(place);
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
        mapInstance.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
    }

    const timer = setTimeout(updateRouteAndMarkers, 150);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [placesKey, travelMode, onSelectPlace, destinationCoords]);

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

  function handleOpenFullScreen() {
    if (tripId) {
      router.push(`/app/trips/${tripId}/map`);
    }
  }

  const currentNavPlace = validPlaces[activeNavIndex];

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-xs bg-slate-100 h-72 sm:h-88 group transition-transform duration-500 ${
        is3DView ? "perspective-[1000px]" : ""
      }`}
    >
      {/* Leaflet Canvas (with 3D tilt option) */}
      <div
        ref={mapContainerRef}
        className={`w-full h-full z-0 transition-transform duration-500 ${
          is3DView ? "rotate-x-[24deg] scale-[1.08] shadow-2xl" : ""
        }`}
      />

      {/* In-App Live Navigation HUD Banner */}
      {isNavigating && currentNavPlace && (
        <div className="absolute top-3 left-3 right-3 sm:right-auto bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-xl z-20 border border-slate-700 max-w-md animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 grid place-items-center shrink-0">
                <CornerUpRight size={20} className="stroke-[2.5]" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Step {activeNavIndex + 1} of {validPlaces.length} · Live Navigation
                </span>
                <p className="text-xs font-bold text-white mt-0.5 truncate">
                  Head to {currentNavPlace.name}
                </p>
                <p className="text-[11px] text-slate-300">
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
              <X size={16} />
            </button>
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800">
            <button
              type="button"
              onClick={prevNavStep}
              disabled={activeNavIndex === 0}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-semibold hover:bg-slate-700 disabled:opacity-30 transition-colors flex items-center gap-1"
            >
              <ChevronLeft size={13} /> Prev Stop
            </button>
            <button
              type="button"
              onClick={() => {
                if (onSelectPlace) onSelectPlace(currentNavPlace);
              }}
              className="text-[11px] font-bold text-sky-400 hover:underline"
            >
              View Place Info
            </button>
            <button
              type="button"
              onClick={nextNavStep}
              disabled={activeNavIndex === validPlaces.length - 1}
              className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-30 transition-colors flex items-center gap-1"
            >
              Next Stop <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Top Info Badge (when not in nav mode) */}
      {!isNavigating && (
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl text-xs font-bold text-slate-900 shadow-md flex items-center gap-2 z-10 border border-slate-100">
          <Navigation size={14} className="text-blue-600 animate-pulse" />
          <span>
            Day {dayNumber} Street Route ({validPlaces.length || places.length} Stops)
          </span>
          {routeInfo && (
            <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
              · {routeInfo.distanceKm} km ·{" "}
              {routeInfo.durationMin >= 60
                ? `~${Math.floor(routeInfo.durationMin / 60)}h ${routeInfo.durationMin % 60}min`
                : `~${routeInfo.durationMin} min`}
            </span>
          )}
        </div>
      )}

      {/* Top Right Controls (3D, Layers, Fullscreen Route screen) */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={() => setIs3DView(!is3DView)}
          className={`px-2.5 py-1.5 rounded-xl backdrop-blur-md border text-xs font-bold shadow-sm transition-all flex items-center gap-1 ${
            is3DView
              ? "bg-purple-600 text-white border-purple-500 shadow-purple-500/20"
              : "bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-50"
          }`}
          title="Toggle 3D Perspective Tilt"
        >
          <Compass size={13} className={is3DView ? "rotate-45 transition-transform" : ""} /> 3D
        </button>

        <button
          type="button"
          onClick={() => setMapLayer((l) => (l === "standard" ? "satellite" : l === "satellite" ? "terrain" : "standard"))}
          className="px-2.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-800 text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-1"
          title="Switch Map Layers (Standard / Satellite / Terrain)"
        >
          <Layers size={13} /> {mapLayer === "standard" ? "Satellite" : mapLayer === "satellite" ? "Terrain" : "Map"}
        </button>

        {tripId && (
          <button
            type="button"
            onClick={handleOpenFullScreen}
            className="p-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors shadow-sm"
            title="Open Dedicated Full-Screen Map Screen"
          >
            <Maximize2 size={15} />
          </button>
        )}
      </div>

      {/* Bottom Navigation CTA Bar */}
      <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
        {!isNavigating ? (
          <button
            type="button"
            onClick={startInAppNavigation}
            className="px-3.5 py-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-1.5"
          >
            <Navigation size={14} className="fill-current" /> Start Navigation
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsNavigating(false)}
            className="px-3.5 py-2 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-lg transition-all flex items-center gap-1.5"
          >
            <X size={14} /> Exit Nav
          </button>
        )}
      </div>
    </div>
  );
}
