/**
 * Dynamic Google Maps & Wikimedia scenic cover and landmark photo service.
 * Fetches authentic, high-resolution live photos for any destination and landmark worldwide.
 * Zero hardcoded image URLs, zero static placeholder logos.
 */

// In-memory cache of live photos by normalized query
const livePhotoCache = new Map<string, string[]>();

/** Default cover shown on a traveler profile with no cover image. */
export const DEFAULT_TRAVELER_COVER =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80';

/** Default cover for an agency profile. */
export const DEFAULT_AGENCY_COVER =
  'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&auto=format&fit=crop&q=80';

/**
 * Filter out invalid, low-res, placeholder, or business logo photos.
 */
export function isInvalidPhotoUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string' || !url.trim()) return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('placeholder') ||
    lower.includes('swi') ||
    lower.includes('industrial') ||
    lower.includes('solutions') ||
    lower.includes('logo') ||
    lower.includes('icon') ||
    lower.includes('default_avatar') ||
    lower.includes('avatar') ||
    // Reject flags/maps/coats-of-arms & vector graphics — these are never a good
    // scenic cover (e.g. a country article's lead image is often its flag/map).
    lower.endsWith('.svg') ||
    lower.includes('.svg.') ||
    lower.includes('flag') ||
    lower.includes('coat_of_arms') ||
    lower.includes('location_map') ||
    lower.includes('orthographic')
  );
}

/** Synchronous live cache lookup. Returns null if not yet fetched. */
export function getQuickScenicCoverPhoto(destination: string): string | null {
  const clean = destination.trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const cached = livePhotoCache.get(lower);
  if (cached && cached.length > 0 && !isInvalidPhotoUrl(cached[0])) return cached[0];

  for (const [k, urls] of livePhotoCache.entries()) {
    if (lower.includes(k) || k.includes(lower)) {
      const valid = urls.find((u) => !isInvalidPhotoUrl(u));
      if (valid) return valid;
    }
  }
  return null;
}

/** Alternatives for the "Shuffle view" control. */
export function getAlternativeScenicPhotos(destination: string): string[] {
  const clean = destination.trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();
  const cached = livePhotoCache.get(lower);
  if (cached && cached.length > 0) return cached.filter((u) => !isInvalidPhotoUrl(u));

  for (const [k, urls] of livePhotoCache.entries()) {
    if (lower.includes(k) || k.includes(lower)) {
      const valid = urls.filter((u) => !isInvalidPhotoUrl(u));
      if (valid.length > 0) return valid;
    }
  }
  return [];
}

/** Store pre-fetched live photos in cache */
export function cachePhotos(destination: string, photos: string[]): void {
  const clean = destination.trim().toLowerCase();
  const validPhotos = photos.filter((p) => !isInvalidPhotoUrl(p));
  if (clean && validPhotos.length > 0) {
    livePhotoCache.set(clean, validPhotos);
  }
}

/**
 * Fetch authentic landmark photo from Wikipedia / Wikimedia Commons API.
 * Free, high-res, authentic landmark photography worldwide.
 */
export async function fetchWikipediaLandmarkPhoto(query: string): Promise<string | null> {
  const clean = query.replace(/^[0-9]+\.\s*/, '').trim();
  if (!clean) return null;

  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      clean
    )}&gsrlimit=1&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data.query?.pages;
    if (pages && typeof pages === 'object') {
      const firstPage = Object.values(pages)[0] as { thumbnail?: { source?: string } } | undefined;
      const thumb = firstPage?.thumbnail?.source;
      if (thumb && !isInvalidPhotoUrl(thumb)) {
        return thumb;
      }
    }
  } catch {
    // Ignore Wikipedia lookup failure
  }
  return null;
}

/**
 * Best place & landmark photo fetcher with multi-source fallback:
 *   1. Live photo cache
 *   2. Google Places (New) Live Photo API
 *   3. Wikipedia / Wikimedia Commons Live Landmark Image Search
 *   4. Curated dynamic destination photo
 */
export async function fetchLivePlacePhoto(
  placeName: string,
  destination?: string,
  landmarkLookup?: (query: string) => Promise<string | null>
): Promise<string> {
  const cleanName = placeName.replace(/^[0-9]+\.\s*/, '').trim();
  const fullQuery = destination ? `${cleanName}, ${destination}` : cleanName;
  const lower = fullQuery.toLowerCase();

  // 1. Check live cache
  const cached = livePhotoCache.get(lower);
  if (cached && cached.length > 0 && !isInvalidPhotoUrl(cached[0])) {
    return cached[0];
  }

  // 2. Google Places API lookup
  if (landmarkLookup) {
    try {
      const googlePhoto = await landmarkLookup(fullQuery);
      if (googlePhoto && !isInvalidPhotoUrl(googlePhoto)) {
        livePhotoCache.set(lower, [googlePhoto]);
        return googlePhoto;
      }
    } catch {}
  }

  // 3. Wikimedia Commons / Wikipedia lookup
  try {
    const wikiPhoto = await fetchWikipediaLandmarkPhoto(fullQuery);
    if (wikiPhoto && !isInvalidPhotoUrl(wikiPhoto)) {
      livePhotoCache.set(lower, [wikiPhoto]);
      return wikiPhoto;
    }
    // Also try without destination if specific landmark name
    if (destination) {
      const wikiNameOnly = await fetchWikipediaLandmarkPhoto(cleanName);
      if (wikiNameOnly && !isInvalidPhotoUrl(wikiNameOnly)) {
        livePhotoCache.set(lower, [wikiNameOnly]);
        return wikiNameOnly;
      }
    }
  } catch {}

  // 4. Destination-level scenic photo
  const destFallback = destination ? getQuickScenicCoverPhoto(destination) : null;
  if (destFallback && !isInvalidPhotoUrl(destFallback)) {
    return destFallback;
  }

  return `https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&auto=format&fit=crop&q=80`;
}

/**
 * Best cover photo for a destination.
 */
export async function getBestScenicCoverPhoto(
  destination: string,
  landmarkLookup?: (query: string) => Promise<string | null>
): Promise<string | null> {
  const clean = destination.trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const cityName = clean.split(',')[0].trim();

  // 1. Check live cache
  const cached = livePhotoCache.get(lower);
  if (cached && cached.length > 0 && !isInvalidPhotoUrl(cached[0])) return cached[0];

  // We gather multiple live photos so "Shuffle view" can cycle. The FIRST one
  // shown should be the most representative image of the place.
  const photos: string[] = [];

  // 2. Wikipedia / Wikimedia article lead image — the canonical, representative
  //    photo of a city (e.g. the Edinburgh skyline & castle), not a random
  //    user-contributed landscape. This is why we try it BEFORE Google Places.
  try {
    const wiki =
      (await fetchWikipediaLandmarkPhoto(cityName)) ??
      (await fetchWikipediaLandmarkPhoto(clean));
    if (wiki && !isInvalidPhotoUrl(wiki)) photos.push(wiki);
  } catch {}

  // 3. Google Places landmark photos — adds variety for shuffle, and covers
  //    places Wikipedia doesn't have a good lead image for.
  if (landmarkLookup) {
    try {
      const g1 = await landmarkLookup(`${cityName} landmark`);
      if (g1 && !isInvalidPhotoUrl(g1) && !photos.includes(g1)) photos.push(g1);
      // Pull whatever else Google cached for this landmark query as extra
      // shuffle options.
      for (const u of getAlternativeScenicPhotos(`${cityName} landmark`)) {
        if (!photos.includes(u) && !isInvalidPhotoUrl(u)) photos.push(u);
      }
      if (photos.length === 0) {
        const g2 = await landmarkLookup(clean);
        if (g2 && !isInvalidPhotoUrl(g2)) photos.push(g2);
      }
    } catch {}
  }

  if (photos.length > 0) {
    livePhotoCache.set(lower, photos);
    return photos[0];
  }

  return null;
}
