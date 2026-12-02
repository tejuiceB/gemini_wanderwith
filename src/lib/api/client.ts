/**
 * WanderWith Backend API Client.
 * Mirrors the Flutter BackendApiClient — uses Cognito access token for auth,
 * communicates with the AWS Lambda API Gateway backend.
 */
import { getAccessToken } from '../auth/cognito';
import { jwtDecode } from 'jwt-decode';
import { env } from '../env';
import {
  getQuickScenicCoverPhoto,
  cachePhotos,
  fetchLivePlacePhoto,
  isInvalidPhotoUrl,
} from '../scenicPhotos';
import { deriveSeason } from '../season';
import type { DynamicBudgetTiersResult } from '../budget';

/** Cognito `sub` of the signed-in user, read from the access token. */
export async function getCurrentUserId(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    return jwtDecode<{ sub?: string }>(token).sub ?? null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildUrl(path: string, params?: Record<string, string>): string {
  // Use Next.js API proxy to avoid CORS. In SSR, fall back to direct URL.
  const base = typeof window !== 'undefined' ? '/api/proxy/' : `${env.backendUrl}/`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const url = new URL(base + path, origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options?: {
    body?: Record<string, unknown>;
    params?: Record<string, string>;
    requireAuth?: boolean;
  },
): Promise<T> {
  const { body, params, requireAuth = true } = options || {};

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (requireAuth) {
    const token = await getAccessToken();
    if (!token) {
      throw new ApiError(401, 'missing_access_token', 'Authentication required. Please sign in.');
    }
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildUrl(path, params), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    let errorCode = 'request_failed';
    try {
      const errorBody = await response.json();
      errorMessage = errorBody.message || errorBody.error || errorMessage;
      errorCode = errorBody.code || errorCode;
    } catch {
      // Ignore JSON parse errors on error responses
    }
    throw new ApiError(response.status, errorCode, errorMessage);
  }

  if (response.status === 204) return null as T;

  const text = await response.text();
  if (!text.trim()) return null as T;
  return JSON.parse(text) as T;
}

/* ──────────────────────────────────────────────────────────────
 * Geographic guards for itinerary place resolution.
 *
 * A generic place name ("Casina del Bosco") can match a same-named spot in
 * the wrong city, producing map pins hundreds of km from the trip. We bias
 * every lookup to the trip city and reject matches that land too far away.
 * ────────────────────────────────────────────────────────────── */

/** Great-circle distance in km. */
function kmBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

// How far a resolved place may sit from the trip-city center before we treat
// it as a wrong-city mismatch. 35km is strict to prevent cross-region mismatch.
const PLACE_REJECT_KM = 35;

const cityCenterCache = new Map<string, { lat: number; lng: number } | null>();

/** Geocode a city/region hint to a center point (cached). */
async function geocodeCityCenter(cityHint: string): Promise<{ lat: number; lng: number } | null> {
  const key = cityHint.trim().toLowerCase();
  if (!key) return null;
  if (cityCenterCache.has(key)) return cityCenterCache.get(key) ?? null;
  let center: { lat: number; lng: number } | null = null;

  // 1. Try Nominatim (OpenStreetMap) - fast, reliable, CORS-friendly
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityHint)}&format=json&limit=1`;
    const nomRes = await fetch(nomUrl, { headers: { 'User-Agent': 'WanderWith-Travel-App/1.0' } });
    if (nomRes.ok) {
      const data = await nomRes.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        if (!isNaN(lat) && !isNaN(lng)) center = { lat, lng };
      }
    }
  } catch { /* ignore */ }

  // 2. Try Google Geocoding API if key configured
  const apiKey = env.googleMapsApiKey;
  if (!center && apiKey) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(cityHint)}&key=${apiKey}`
      );
      if (res.ok) {
        const data = await res.json();
        const loc = data?.results?.[0]?.geometry?.location;
        if (loc && typeof loc.lat === 'number') center = { lat: loc.lat, lng: loc.lng };
      }
    } catch { /* ignore */ }
  }

  cityCenterCache.set(key, center);
  return center;
}

/** The city/region hint in a query like "Place Name, Rome, Italy" → "Rome, Italy". */
function cityHintFromQuery(query: string): string {
  const parts = query.split(',').map((s) => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts.slice(1).join(', ') : '';
}

/* ──────────────────────────────────────────────────────────────
 * Generic data primitives.
 *
 * The backend exposes only a small set of REST routes; everything else
 * goes through the generic `/v1/data/*` surface. This mirrors Flutter's
 * AwsDatabaseService exactly. Endpoints that do NOT exist on the backend
 * (verified by probing: /v1/search, /v1/stories, /v1/posts/{id}/like,
 * /v1/trips/{id}/plan, /v1/agency/packages, ...) must never be called.
 * ────────────────────────────────────────────────────────────── */

export type Row = Record<string, unknown>;

/** Relationship state with another profile. Mirrors Flutter's FollowStatus enum. */
export type FollowStatus = 'none' | 'pending' | 'following';

/**
 * The 11 privacy columns Flutter's AuthService.updatePrivacySettings writes.
 * Column names are snake_case because they go straight to `profiles`.
 */
export interface PrivacySettings {
  is_private?: boolean;
  post_visibility?: string;
  trips_visibility?: string;
  allow_follow_requests?: boolean;
  message_privacy?: string;
  comment_privacy?: string;
  hide_like_count?: boolean;
  hide_followers_list?: boolean;
  trip_invite_privacy?: string;
  travel_mood_visibility?: string;
  badges_visibility?: string;
}

/** POST /v1/data/query — returns `{ items: [...] }`. */
export async function dataQuery(opts: {
  table: string;
  select?: string;
  where?: Row;
  orderBy?: string;
  limit?: number;
  offset?: number;
}): Promise<Row[]> {
  const res = await request<{ items?: Row[] }>('POST', 'v1/data/query', {
    body: {
      table: opts.table,
      select: opts.select ?? '*',
      ...(opts.where ? { where: opts.where } : {}),
      ...(opts.orderBy ? { order_by: opts.orderBy } : {}),
      ...(opts.limit != null ? { limit: opts.limit } : {}),
      ...(opts.offset != null ? { offset: opts.offset } : {}),
    },
  });
  return Array.isArray(res?.items) ? res.items : [];
}

/** POST /v1/data/operations/{name} — returns `{ items: [...] }`. */
export async function dataOperation(name: string, parameters: Row = {}): Promise<Row[]> {
  const res = await request<{ items?: Row[] }>('POST', `v1/data/operations/${name}`, {
    body: { parameters },
  });
  return Array.isArray(res?.items) ? res.items : [];
}

export function dataInsert(table: string, data: Row): Promise<Row> {
  return request<Row>('POST', 'v1/data/insert', { body: { table, data } });
}

export async function dataUpdate(table: string, data: Row, where: Row): Promise<Row[]> {
  const res = await request<{ items?: Row[] }>('POST', 'v1/data/update', { body: { table, data, where } });
  return Array.isArray(res?.items) ? res.items : [];
}

export function dataDelete(table: string, where: Row): Promise<void> {
  return request<void>('POST', 'v1/data/delete', { body: { table, where } });
}

export function dataUpsert(table: string, data: Row, conflictColumn = 'id'): Promise<Row> {
  return request<Row>('POST', 'v1/data/upsert', { body: { table, data, conflict_column: conflictColumn } });
}

/* ─── Row → model mappers (backend returns snake_case DB rows) ─── */

const str = (v: unknown): string | undefined => (v == null ? undefined : String(v));
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v) || 0);
const bool = (v: unknown): boolean => v === true || v === 'true' || v === 1;
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

export function mapProfile(r: Row): UserProfile {
  return {
    uid: String(r.id ?? r.uid ?? ''),
    username: str(r.username),
    email: str(r.email),
    displayName: str(r.display_name ?? r.displayName),
    avatarUrl: str(r.avatar_url ?? r.avatarUrl),
    coverImageUrl: str(r.cover_image_url ?? r.coverImageUrl),
    bio: str(r.bio),
    role: (r.role === 'agency' ? 'agency' : 'traveler'),
    city: str(r.city),
    country: str(r.country),
    interests: list(r.interests),
    isPrivate: r.is_private == null ? true : bool(r.is_private),
    followersCount: num(r.followers_count),
    followingCount: num(r.following_count),
    tripsCount: num(r.trips_count),
    onboardingCompleted: bool(r.onboarding_completed),
    agencyName: str(r.agency_name ?? r.agencyName),
    isVerified: bool(r.is_verified),
    specializations: list(r.specializations),
  };
}

function parseList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === 'string' && v.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {}
  }
  return [];
}

export function mapPost(r: Row, extras?: Partial<Post>): Post {
  const primaryImg = str(r.image_url ?? r.object_key ?? r.media_url ?? r.url ?? r.imageUrl);
  let parsedUrls = parseList(r.image_urls ?? r.imageUrls);
  if (!parsedUrls.length && primaryImg) parsedUrls = [primaryImg];
  return {
    id: String(r.id ?? ''),
    userId: String(r.user_id ?? r.userId ?? ''),
    imageUrl: primaryImg || (parsedUrls[0] ?? ''),
    imageUrls: parsedUrls,
    caption: str(r.caption),
    location: str(r.location),
    visibility: String(r.visibility ?? 'public'),
    createdAt: String(r.created_at ?? r.createdAt ?? new Date().toISOString()),
    likeCount: num(r.like_count ?? r.likeCount),
    commentCount: num(r.comment_count ?? r.commentCount),
    isLiked: bool(r.is_liked ?? r.isLiked),
    isSaved: bool(r.is_saved ?? r.isSaved),
    ...extras,
  };
}

export function mapExpense(r: Row): TripExpense {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    title: String(r.title ?? r.description ?? 'Expense'),
    amount: num(r.amount),
    currency: String(r.currency ?? 'INR'),
    category: String(r.category ?? 'other'),
    paidBy: String(r.paid_by ?? ''),
    splitType: String(r.split_type ?? 'equal'),
    createdAt: String(r.created_at ?? ''),
    receiptUrl: str(r.receipt_url),
    notes: str(r.notes),
  };
}

export function mapPoll(r: Row): TripPoll {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    question: String(r.question ?? ''),
    createdBy: String(r.created_by ?? ''),
    endsAt: str(r.ends_at),
    isAnonymous: bool(r.is_anonymous),
    allowMultiple: bool(r.allow_multiple),
    isPinned: bool(r.is_pinned),
    createdAt: String(r.created_at ?? ''),
    options: [],
    votes: [],
  };
}

export function mapPhoto(r: Row): GalleryPhoto {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    // trip_photos stores the S3 objectKey in `url` (there is no object_key
    // column on this table) — see trip_service.dart:1362.
    imageUrl: String(r.url ?? r.image_url ?? r.media_url ?? r.object_key ?? ''),
    caption: str(r.caption),
    uploadedBy: String(r.uploader_id ?? r.uploaded_by ?? r.user_id ?? ''),
    createdAt: String(r.created_at ?? ''),
  };
}

export function mapChecklistItem(r: Row): ChecklistItem {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    itemText: String(r.item_text ?? r.title ?? ''),
    isChecked: bool(r.is_checked),
    category: String(r.category ?? 'general'),
    assignedTo: str(r.assigned_to),
    createdAt: String(r.created_at ?? ''),
  };
}

export function mapLink(r: Row): TripLink {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    title: String(r.title ?? ''),
    url: String(r.url ?? ''),
    category: str(r.category),
    previewImage: str(r.preview_image),
    addedBy: String(r.added_by ?? r.user_id ?? ''),
    isPinned: bool(r.is_pinned),
    createdAt: String(r.created_at ?? ''),
  };
}

export function mapComment(r: Row): Comment {
  return {
    id: String(r.id ?? ''),
    postId: String(r.post_id ?? ''),
    userId: String(r.user_id ?? ''),
    content: String(r.content ?? r.text ?? ''),
    createdAt: String(r.created_at ?? ''),
  };
}

export function mapPackage(r: Row): AgencyPackage {  return {
    id: String(r.id ?? ''),
    title: String(r.title ?? r.name ?? ''),
    route: str(r.route),
    category: str(r.category),
    difficulty: str(r.difficulty),
    duration: str(r.duration),
    price: r.price == null ? undefined : num(r.price),
    currency: str(r.currency),
    coverImageUrl: str(r.cover_image_url),
    inclusions: list(r.inclusions),
    exclusions: list(r.exclusions),
    batches: Array.isArray(r.batches) ? (r.batches as AgencyPackage['batches']) : [],
    isPublic: bool(r.is_public),
    createdAt: String(r.created_at ?? ''),
  };
}

export function mapTripDay(r: Row): TripDay {
  return {
    id: String(r.id ?? ''),
    tripId: String(r.trip_id ?? ''),
    dayNumber: num(r.day_number),
    date: str(r.date),
    summary: str(r.summary),
    places: [],
  };
}

export function mapPlace(r: Row): TripPlace {
  return {
    id: String(r.id ?? ''),
    name: String(r.name ?? r.place_name ?? ''),
    type: str(r.type ?? r.place_type),
    latitude: r.latitude == null ? undefined : num(r.latitude),
    longitude: r.longitude == null ? undefined : num(r.longitude),
    imageUrl: str(r.image_url),
    arrivalTime: str(r.arrival_time),
    description: str(r.description),
    rating: r.rating == null ? undefined : num(r.rating),
    aiInsight: str(r.ai_insight),
    estimatedCost: r.estimated_cost == null ? undefined : num(r.estimated_cost),
  };
}

/**
 * Trip row → Trip.
 *
 * Flutter parity (trip.dart:140-187 fromMap, plus the derived getters):
 *  - adminIds defaults to [createdBy] when absent (trip.dart:100)
 *  - estimatedCost is read from metadata['estimated_cost'], NOT a column
 *    (trip.dart:71-76)
 *  - isDateDecided defaults to true (trip.dart:164)
 *  - budgetCurrency falls back to 'INR' (trip.dart:172)
 *
 * The REST endpoints return snake_case rows, so casting them straight to Trip
 * silently produced undefined memberIds/adminIds/createdBy — which broke every
 * permission check on the dashboard. Always map.
 */
export function mapTrip(r: Row): Trip {
  const createdBy = String(r.created_by ?? r.createdBy ?? '');
  const metadata = (r.metadata && typeof r.metadata === 'object' ? r.metadata : undefined) as
    Record<string, unknown> | undefined;
  const adminIds = list(r.admin_ids ?? r.adminIds ?? metadata?.adminIds);
  const estimated = metadata?.estimated_cost;

  return {
    id: String(r.id ?? ''),
    name: String(r.name ?? ''),
    location: String(r.location ?? ''),
    startDate: str(r.start_date ?? r.startDate),
    endDate: str(r.end_date ?? r.endDate),
    isDateDecided: r.is_date_decided == null ? true : bool(r.is_date_decided),
    createdBy,
    memberIds: list(r.member_ids ?? r.memberIds),
    adminIds: adminIds.length ? adminIds : (createdBy ? [createdBy] : []),
    budgetCurrency: String(r.budget_currency ?? r.budgetCurrency ?? 'INR'),
    coverImageUrl: str(r.cover_image_url),
    visibility: String(r.visibility ?? 'public') === 'private' ? 'private' : 'public',
    joinCode: str(r.join_code),
    metadata,
    status: str(r.status),
    estimatedCost: estimated == null ? num(r.estimated_cost) : num(estimated),
  };
}

/**
 * PATCH /v1/profile accepts ONLY these snake_case fields.
 * Anything else -> 400 "The request contains unsupported fields."
 */
export interface UpdateProfilePayload {
  username?: string;
  display_name?: string;
  bio?: string;
  country?: string;
  city?: string;
  interests?: string[];
  is_private?: boolean;
  post_visibility?: string;
  trips_visibility?: string;
  message_privacy?: string;
}

const PROFILE_FIELDS: ReadonlyArray<keyof UpdateProfilePayload> = [
  'username', 'display_name', 'bio', 'country', 'city',
  'interests', 'is_private', 'post_visibility', 'trips_visibility', 'message_privacy',
];

/** Drop unsupported keys and undefined values before hitting the API. */
export function sanitizeProfilePayload(input: Record<string, unknown>): UpdateProfilePayload {
  const out: Record<string, unknown> = {};
  for (const k of PROFILE_FIELDS) {
    if (input[k] !== undefined && input[k] !== null && input[k] !== '') out[k] = input[k];
  }
  return out as UpdateProfilePayload;
}

/** Strip a ```json fence from an AI response. Port of Flutter's _stripCodeFence. */
function stripCodeFence(value: string): string {
  let text = value.trim();
  if (text.startsWith('```json')) text = text.slice(7);
  else if (text.startsWith('```')) text = text.slice(3);
  if (text.endsWith('```')) text = text.slice(0, -3);
  return text.trim();
}

/**
 * Ultra-resilient JSON parser for LLM responses.
 * Handles markdown fences, single quotes, unquoted keys, trailing commas,
 * JavaScript comments, Python literals, and truncated JSON blocks.
 */
export function safeJsonParse<T = any>(value: string, fallback?: T): T {
  if (!value || typeof value !== 'string') {
    if (fallback !== undefined) return fallback;
    throw new Error('Empty AI response.');
  }

  let text = value.trim();
  if (text.startsWith('```json')) text = text.slice(7);
  else if (text.startsWith('```')) text = text.slice(3);
  if (text.endsWith('```')) text = text.slice(0, -3);
  text = text.trim();

  // 1. Direct parse
  try {
    return JSON.parse(text) as T;
  } catch {}

  // 2. Extract outermost JSON container ({...} or [...])
  const firstBrace = text.indexOf('{');
  const firstBracket = text.indexOf('[');
  let startIdx = -1;
  let isObject = true;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    isObject = true;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    isObject = false;
  }

  if (startIdx !== -1) {
    const endChar = isObject ? '}' : ']';
    const lastIdx = text.lastIndexOf(endChar);
    if (lastIdx > startIdx) {
      text = text.substring(startIdx, lastIdx + 1);
    } else {
      text = text.substring(startIdx);
    }
  }

  // 2b. Try parse extracted chunk
  try {
    return JSON.parse(text) as T;
  } catch {}

  // 3. Sanitization & Repairs
  let cleaned = text;

  // Remove Javascript single-line and multi-line comments
  cleaned = cleaned.replace(/\/\/[^\n\r]*/g, '');
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');

  // Normalize Python booleans & nulls
  cleaned = cleaned.replace(/:\s*True\b/g, ': true')
                   .replace(/:\s*False\b/g, ': false')
                   .replace(/:\s*None\b/g, ': null');

  // Strip trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,\s*([\}\]])/g, '$1');

  // Fix unquoted property names: { day_number: 1 } -> { "day_number": 1 }
  cleaned = cleaned.replace(/([{,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":');

  // Fix single quotes on keys: { 'day_number': 1 } -> { "day_number": 1 }
  cleaned = cleaned.replace(/([{,]\s*)'([A-Za-z0-9_]+)'\s*:/g, '$1"$2":');

  try {
    return JSON.parse(cleaned) as T;
  } catch {}

  // 4. Auto-closing incomplete/truncated JSON structures
  try {
    let openBraces = 0;
    let openBrackets = 0;
    let inString = false;
    let escapeNext = false;

    for (let i = 0; i < cleaned.length; i++) {
      const c = cleaned[i];
      if (escapeNext) {
        escapeNext = false;
        continue;
      }
      if (c === '\\') {
        escapeNext = true;
        continue;
      }
      if (c === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (c === '{') openBraces++;
        else if (c === '}') openBraces = Math.max(0, openBraces - 1);
        else if (c === '[') openBrackets++;
        else if (c === ']') openBrackets = Math.max(0, openBrackets - 1);
      }
    }

    let repaired = cleaned;
    if (inString) repaired += '"';
    repaired = repaired.replace(/,\s*$/, '');
    while (openBrackets > 0) {
      repaired += ']';
      openBrackets--;
    }
    while (openBraces > 0) {
      repaired += '}';
      openBraces--;
    }

    return JSON.parse(repaired) as T;
  } catch (e) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Invalid JSON in AI itinerary: ${e instanceof Error ? e.message : String(e)}`);
  }
}

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * Short, unambiguous invite code. Mirrors Flutter's
 * TripService.generateJoinCode — I/O/0/1 are excluded so codes stay readable
 * when spoken aloud or retyped.
 */
export function generateJoinCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}


/** Extract generated text from the backend AI envelope (mirrors Flutter's _extractText). */
function extractAiText(res: unknown): string | null {
  if (!res || typeof res !== 'object') return null;
  const r = res as Row;
  for (const key of ['text', 'response', 'output', 'content'] as const) {
    if (typeof r[key] === 'string') return (r[key] as string).trim();
  }
  const candidates = r.candidates;
  if (Array.isArray(candidates) && candidates.length) {
    const parts = (candidates[0] as Row)?.content as Row | undefined;
    const p = parts?.parts;
    if (Array.isArray(p) && p.length && typeof (p[0] as Row)?.text === 'string') {
      return String((p[0] as Row).text).trim();
    }
  }
  if (r.data && typeof r.data === 'object') return extractAiText(r.data);
  return null;
}

/**
 * Present a Trip as an agency package.
 * Flutter renders agency trips through AgencyPackageCard using the trip's
 * name, date span (as "N Days / N-1 Nights") and estimatedCost.
 */
export function tripToPackage(t: Trip): AgencyPackage {
  const meta = (t.metadata ?? {}) as Record<string, unknown>;
  const asStrings = (v: unknown): string[] =>
    Array.isArray(v) ? v.map((x) => String(x)) : [];

  let duration: string | undefined;
  const metaDays = meta.duration_days;
  const days = typeof metaDays === 'number'
    ? metaDays
    : (t.startDate && t.endDate
      ? Math.round((new Date(t.endDate).getTime() - new Date(t.startDate).getTime()) / 86400000) + 1
      : 0);
  if (days > 0) duration = `${days} Days / ${Math.max(days - 1, 0)} Nights`;

  const rawBatches = Array.isArray(meta.batches) ? meta.batches : [];
  const batches = rawBatches
    .filter((b): b is Record<string, unknown> => !!b && typeof b === 'object')
    .map((b) => ({
      id: b.id == null ? undefined : String(b.id),
      name: b.name == null ? undefined : String(b.name),
      startDate: String(b.start_date ?? ''),
      endDate: String(b.end_date ?? ''),
      seats: Number(b.total_seats ?? 0),
      booked: Math.max(Number(b.total_seats ?? 0) - Number(b.available_seats ?? 0), 0),
    }));

  return {
    id: t.id,
    title: t.name,
    route: t.location,
    category: meta.package_category == null ? undefined : String(meta.package_category),
    difficulty: meta.difficulty_level == null ? undefined : String(meta.difficulty_level),
    duration,
    price: typeof meta.price_per_person === 'number' ? meta.price_per_person : t.estimatedCost,
    currency: t.budgetCurrency || 'INR',
    coverImageUrl: t.coverImageUrl,
    advanceDepositPct: meta.advance_deposit_pct == null ? undefined : Number(meta.advance_deposit_pct),
    inclusions: asStrings(meta.inclusions),
    exclusions: asStrings(meta.exclusions),
    brochure: (meta.ai_brochure && typeof meta.ai_brochure === 'object'
      ? meta.ai_brochure as Record<string, unknown>
      : undefined),
    batches: batches.length
      ? batches
      : (t.startDate && t.endDate
        ? [{ startDate: t.startDate, endDate: t.endDate, seats: 0, booked: t.memberIds?.length ?? 0 }]
        : []),
    isPublic: t.visibility === 'public',
    isCommercial: meta.is_commercial_package === true,
    createdAt: '',
  };
}

/** A place returned by the Maps integration. */
export interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  latitude?: number;
  longitude?: number;
  photoUrl?: string;
  formattedAddress?: string;
}

/** Itinerary shape returned by the AI travel agent. Supports both legacy & new Mochi schemas. */
export interface AiDayActivity {
  // Legacy / Web fields
  time_slot?: string;
  name?: string;
  query_name?: string;
  type?: string;
  start_time?: string;
  duration_hours?: number;
  estimated_cost_per_person?: number;
  how_to_reach?: string;
  photo_url?: string;
  image_url?: string;

  // New Mochi schema fields
  period?: 'morning' | 'midday' | 'lunch' | 'afternoon' | 'sunset' | 'evening' | string;
  start?: string;
  duration_min?: number;
  title?: string;
  area?: string;
  category?: 'food' | 'culture' | 'nature' | 'viewpoint' | 'shopping' | 'adventure' | string;
  cost?: { amount?: number; currency?: string; source?: 'places' | 'estimate' | string };
  opening_hours?: string;
  closed_days?: string[];
  advance_booking?: boolean;
  ai_insight?: string;
  travel_to_next?: { mode?: 'walk' | 'metro' | 'cab' | 'car' | string; minutes?: number };
}

export interface AiDayPlan {
  // Legacy / Web fields
  day_number?: number;
  day_title?: string;
  area_focus?: string;
  partial_day?: boolean;
  weather_backup?: string;
  daily_total?: { amount?: number; currency?: string };
  morning_overview?: string;
  afternoon_overview?: string;
  evening_overview?: string;
  local_food_spot?: string;
  day_insider_tip?: string;
  activities?: AiDayActivity[];

  // New Mochi schema fields
  day?: number;
  date?: string;
}

export interface AiTripPlan {
  trip_title?: string;
  summary?: string;
  best_season_weather?: string;
  season_context?: { label?: string; temp_c?: string; rain?: string; note?: string } | string;
  day_plans?: AiDayPlan[];
  days?: AiDayPlan[];
  trip?: {
    destination?: string;
    currency?: string;
    tier?: string;
    season_context?: string;
  };
  smart_checklist?: Array<{ category?: string; item?: string }>;
  estimated_budget_breakdown?: Row;
  local_guide_overview?: Row;
  disclaimer?: string;
}

/**
 * Standardizes any AI response into a unified, rich AiTripPlan where both
 * `day_plans` and `days` arrays and all activity attributes are fully mapped.
 */
export function normalizeAiTripPlan(raw: any, fallbackDestination = ''): AiTripPlan {
  if (!raw || typeof raw !== 'object') {
    return { day_plans: [], days: [] };
  }

  const rawDays = Array.isArray(raw.days)
    ? raw.days
    : Array.isArray(raw.day_plans)
    ? raw.day_plans
    : [];

  const destination = raw.trip?.destination || raw.destination || fallbackDestination;
  const currency = raw.trip?.currency || raw.currency || 'INR';
  const tier = raw.trip?.tier || 'Budget';

  const normalizedDays: AiDayPlan[] = rawDays.map((d: any, idx: number) => {
    const dayNum = Number(d.day ?? d.day_number ?? idx + 1);
    const areaFocus = String(d.area_focus ?? d.area ?? '').trim();
    const dayTitle = d.day_title || (areaFocus ? `Day ${dayNum}: ${areaFocus}` : `Day ${dayNum}`);

    const rawActs = Array.isArray(d.activities) ? d.activities : [];
    const normalizedActs: AiDayActivity[] = rawActs.map((act: any) => {
      const name = String(act.title ?? act.name ?? '').trim();
      const cat = String(act.category ?? act.type ?? 'Attraction').trim();
      const period = String(act.period ?? act.time_slot ?? 'Day').trim();
      const start = String(act.start ?? act.start_time ?? '09:00').trim();
      const durMin = act.duration_min
        ? Number(act.duration_min)
        : act.duration_hours
        ? Math.round(Number(act.duration_hours) * 60)
        : 90;
      const durHours = act.duration_hours
        ? Number(act.duration_hours)
        : act.duration_min
        ? Number(act.duration_min) / 60
        : 1.5;

      const costObj = act.cost && typeof act.cost === 'object'
        ? {
            amount: Number(act.cost.amount ?? 0),
            currency: String(act.cost.currency ?? currency),
            source: String(act.cost.source ?? 'estimate'),
          }
        : {
            amount: Number(act.estimated_cost_per_person ?? act.cost ?? 0),
            currency,
            source: 'estimate',
          };

      return {
        name,
        title: name,
        query_name: act.query_name || (destination ? `${name}, ${destination}` : name),
        type: cat,
        category: cat,
        time_slot: period,
        period,
        start_time: start,
        start,
        duration_hours: durHours,
        duration_min: durMin,
        estimated_cost_per_person: costObj.amount,
        cost: costObj,
        opening_hours: act.opening_hours || 'Open 09:00 - 18:00',
        closed_days: Array.isArray(act.closed_days) ? act.closed_days : [],
        advance_booking: Boolean(act.advance_booking),
        travel_to_next: act.travel_to_next && typeof act.travel_to_next === 'object'
          ? {
              mode: String(act.travel_to_next.mode ?? 'walk'),
              minutes: Number(act.travel_to_next.minutes ?? 10),
            }
          : undefined,
        how_to_reach: act.how_to_reach || (act.travel_to_next ? `${act.travel_to_next.minutes ?? 10} min via ${act.travel_to_next.mode ?? 'transit'}` : ''),
        ai_insight: act.ai_insight || '',
        photo_url: act.photo_url || act.image_url,
        image_url: act.image_url || act.photo_url,
      };
    });

    return {
      day: dayNum,
      day_number: dayNum,
      day_title: dayTitle,
      date: d.date,
      area_focus: areaFocus,
      partial_day: Boolean(d.partial_day),
      weather_backup: d.weather_backup || '',
      daily_total: d.daily_total && typeof d.daily_total === 'object'
        ? { amount: Number(d.daily_total.amount ?? 0), currency: String(d.daily_total.currency ?? currency) }
        : { amount: 0, currency },
      morning_overview: d.morning_overview,
      afternoon_overview: d.afternoon_overview,
      evening_overview: d.evening_overview,
      local_food_spot: d.local_food_spot,
      day_insider_tip: d.day_insider_tip,
      activities: normalizedActs,
    };
  });

  return {
    trip_title: raw.trip_title || (destination ? `${destination} Expedition` : 'Custom Itinerary'),
    summary: raw.summary || (typeof raw.trip?.season_context === 'string' ? raw.trip.season_context : ''),
    season_context: raw.season_context || raw.trip?.season_context,
    trip: {
      destination,
      currency,
      tier,
      season_context: typeof raw.season_context === 'string' ? raw.season_context : (raw.trip?.season_context || ''),
    },
    days: normalizedDays,
    day_plans: normalizedDays,
    smart_checklist: Array.isArray(raw.smart_checklist) ? raw.smart_checklist : [],
    estimated_budget_breakdown: raw.estimated_budget_breakdown,
    disclaimer: raw.disclaimer || 'Approximate — confirm hours and prices before booking.',
  };
}

/**
 * Canonical profile visibility rule.
 *
 * Flutter parity (profile_screen.dart:546-552):
 *   canSeeContent  = isCurrentUser || !isPrivate || isFollowing || role == 'agency'
 *   canSeeMetadata = the above, OR the viewer is followed by the target
 *
 * Any web surface that renders another user's profile MUST use this helper
 * rather than re-deriving the rule, so web and Flutter cannot drift apart.
 */
export function profileVisibility(
  target: Pick<UserProfile, 'uid' | 'isPrivate' | 'role'>,
  viewer: { uid?: string | null; isFollowing: boolean; isFollowedBy: boolean },
): { canSeeContent: boolean; canSeeMetadata: boolean } {
  const isCurrentUser = !!viewer.uid && viewer.uid === target.uid;
  const base = isCurrentUser || !target.isPrivate || viewer.isFollowing || target.role === 'agency';
  return {
    canSeeContent: base,
    canSeeMetadata: base || viewer.isFollowedBy,
  };
}

/**
 * Enrich raw post rows with author, like/comment counts and viewer state.
 *
 * Direct port of Flutter's PostService._enrichPosts (post_service.dart:645-745).
 * Note it uses SCOPED operations keyed by the ids actually in play — it never
 * fetches the whole profiles or post_likes tables.
 */
async function enrichPosts(rows: Row[]): Promise<Post[]> {
  if (!rows.length) return [];

  const postIds = [...new Set(rows.map((r) => String(r.id ?? '')).filter(Boolean))];
  if (!postIds.length) return [];
  const userIds = [...new Set(rows.map((r) => String(r.user_id ?? '')).filter(Boolean))];
  const me = await getCurrentUserId();

  const [authorRows, likeRows, commentRows, savedRows] = await Promise.all([
    userIds.length
      ? dataOperation('listProfilesByIds', { profile_ids: userIds }).catch((): Row[] => [])
      : Promise.resolve([] as Row[]),
    dataOperation('listPostLikes', { post_ids: postIds }).catch((): Row[] => []),
    dataOperation('listPostCommentCounts', { post_ids: postIds }).catch((): Row[] => []),
    me
      ? dataOperation('listSavedPosts', { post_ids: postIds }).catch((): Row[] => [])
      : Promise.resolve([] as Row[]),
  ]);

  const authorMap = new Map(authorRows.map((a) => [String(a.id ?? a.uid), mapProfile(a)]));

  const likeCount = new Map<string, number>();
  const likedByMe = new Set<string>();
  for (const l of likeRows) {
    const pid = String(l.post_id ?? '');
    likeCount.set(pid, (likeCount.get(pid) ?? 0) + 1);
    if (me && String(l.user_id) === me) likedByMe.add(pid);
  }

  const commentCount = new Map<string, number>();
  for (const c of commentRows) {
    const pid = String(c.post_id ?? '');
    // The operation may return either one row per comment or a precomputed count.
    const n = c.count ?? c.comment_count;
    commentCount.set(pid, n != null ? Number(n) : (commentCount.get(pid) ?? 0) + 1);
  }

  const savedByMe = new Set(savedRows.map((s) => String(s.post_id ?? '')));

  return rows.map((r) => {
    const p = mapPost(r);
    p.author = authorMap.get(p.userId);
    p.likeCount = likeCount.get(p.id) ?? 0;
    p.commentCount = commentCount.get(p.id) ?? 0;
    p.isLiked = likedByMe.has(p.id);
    p.isSaved = savedByMe.has(p.id);
    return p;
  });
}

/** Exclude soft-deleted and archived rows, matching the `posts` table flags. */
function visiblePostRows(rows: Row[]): Row[] {
  return rows.filter((r) => r.is_deleted !== true && r.is_archived !== true);
}

/** API Client. Every method below hits a route verified to exist on the backend. */
export const api = {
  /** Cognito `sub` of the signed-in user. Exposed so UI can detect "this is me". */
  getCurrentUserId,
  // ─── Profile ───
  /** GET /v1/profile returns a snake_case row — map it like every other profile. */
  getProfile: async (): Promise<UserProfile> => {
    try {
      const me = await getCurrentUserId();
      if (me) {
        const rows = await dataQuery({ table: 'profiles', where: { id: me }, limit: 1 });
        if (rows.length) return mapProfile(rows[0]);
      }
    } catch {}
    return mapProfile(await request<Row>('GET', 'v1/profile'));
  },

  /**
   * Update the signed-in user's profile row.
   * Flutter parity: AuthService.updateProfile writes a sparse map to `profiles`
   * via data/update and stamps `updated_at`. Note it never writes `role`.
   */
  updateProfileRow: async (updates: Row): Promise<void> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    const data: Row = { ...updates, updated_at: new Date().toISOString() };
    delete data.role; // role is set at onboarding only and is never client-editable
    await dataUpdate('profiles', data, { id: me });
  },

  /** Username uniqueness. Flutter: profiles where username = clean, limit 1. */
  isUsernameTaken: async (username: string): Promise<boolean> => {
    const clean = username.toLowerCase().trim();
    if (clean.length < 3) return true;
    const me = await getCurrentUserId();
    const rows = await dataQuery({ table: 'profiles', select: 'id', where: { username: clean }, limit: 1 });
    if (!rows.length) return false;
    return String(rows[0].id) !== me;
  },

  /**
   * Notification preferences.
   * Flutter parity: stored on `profiles` as the JSONB column
   * `notification_prefs` plus the scalar `preferred_notification_language`.
   */
  getNotificationPrefs: async (): Promise<{ prefs: Record<string, boolean | string>; language: string }> => {
    const me = await getCurrentUserId();
    if (!me) return { prefs: {}, language: 'auto' };
    const rows = await dataQuery({
      table: 'profiles',
      select: 'notification_prefs, preferred_notification_language',
      where: { id: me },
      limit: 1,
    });
    const row = rows[0] ?? {};
    const raw = row.notification_prefs;
    let prefs: Record<string, boolean | string> = {};
    if (raw && typeof raw === 'object') prefs = raw as Record<string, boolean | string>;
    else if (typeof raw === 'string') { try { prefs = JSON.parse(raw); } catch { /* keep empty */ } }
    return { prefs, language: String(row.preferred_notification_language ?? 'auto') };
  },

  updateNotificationPrefs: async (prefs: Record<string, boolean | string>, language: string): Promise<void> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    await dataUpdate('profiles', {
      // The backend rejects a nested object here (503) but accepts a JSON
      // string, so `notification_prefs` is serialised before sending.
      notification_prefs: JSON.stringify(prefs),
      preferred_notification_language: language,
    }, { id: me });
  },

  /** Posts the user has archived (`posts.is_archived`). */
  getArchivedPosts: async (): Promise<Post[]> => {
    const me = await getCurrentUserId();
    if (!me) return [];
    const rows = await dataQuery({ table: 'posts', where: { user_id: me }, orderBy: 'created_at DESC' });
    return rows.filter((r) => r.is_archived === true && r.is_deleted !== true).map((r) => mapPost(r));
  },

  /** Raw `profiles` row for the signed-in user — includes columns the REST profile omits. */
  getOwnProfileRow: async (): Promise<Row | null> => {
    const me = await getCurrentUserId();
    if (!me) return null;
    const rows = await dataQuery({ table: 'profiles', where: { id: me }, limit: 1 });
    return rows[0] ?? null;
  },
  /**
   * Create or update the signed-in user's profile row.
   * Mirrors Flutter's AuthService.saveProfile: it UPSERTs the `profiles`
   * table rather than PATCHing /v1/profile, which 404s for users who
   * do not have a profile row yet.
   */
  saveProfile: async (data: Row): Promise<UserProfile> => {
    const uid = await getCurrentUserId();
    if (!uid) throw new ApiError(401, 'no_user', 'Authentication required.');
    const row = await dataUpsert('profiles', {
      id: uid,
      ...data,
      updated_at: new Date().toISOString(),
    });
    return mapProfile(row && Object.keys(row).length ? row : { id: uid, ...data });
  },

  updateProfile: (data: Record<string, unknown>) =>
    request<UserProfile>('PATCH', 'v1/profile', { body: sanitizeProfilePayload(data) as Record<string, unknown> }),
  /** Raw `profiles` row for any user — includes columns the REST profile omits. */
  getProfileRowById: async (userId: string): Promise<Row | null> => {
    const rows = await dataQuery({ table: 'profiles', where: { id: userId }, limit: 1 });
    return rows[0] ?? null;
  },

  /**
   * Another user's profile.
   * Flutter parity: AuthService.getOtherUserProfile queries the `profiles`
   * table (auth_service.dart:253-274) rather than GET /v1/profiles/{id},
   * which 404s for accounts the REST layer will not expose. The REST call is
   * kept as a fallback so either path can satisfy the request.
   */
  getProfileById: async (id: string): Promise<UserProfile> => {
    const rows = await dataQuery({ table: 'profiles', where: { id }, limit: 1 }).catch((): Row[] => []);
    if (rows.length) return mapProfile(rows[0]);
    return mapProfile(await request<Row>('GET', `v1/profiles/${id}`));
  },
  getProfileByUsername: async (username: string) => {
    const rows = await dataQuery({ table: 'profiles', where: { username }, limit: 1 });
    return rows.length ? mapProfile(rows[0]) : null;
  },
  /**
   * Relationship state with another profile.
   * Flutter parity: FollowService.getFollowStatus uses the getRelationshipStatus
   * operation and maps 'following'|'accepted' -> following, 'pending' -> pending.
   */
  getFollowStatus: async (profileId: string): Promise<FollowStatus> => {
    const me = await getCurrentUserId();
    if (!me || me === profileId) return 'none';
    try {
      const rows = await dataOperation('getRelationshipStatus', { profile_id: profileId });
      if (!rows.length) return 'none';
      const status = String(rows[0].status ?? '');
      if (status === 'following' || status === 'accepted') return 'following';
      if (status === 'pending') return 'pending';
      return 'none';
    } catch {
      return 'none';
    }
  },

  /**
   * Follower / following counts.
   * Flutter parity: FollowService.getFollowCounts — the listRelationshipProfiles
   * operation with result:'counts', falling back to counting `follows` rows
   * while excluding 'pending' and 'rejected'.
   */
  getFollowCounts: async (userId?: string): Promise<{ followers: number; following: number }> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return { followers: 0, following: 0 };
    try {
      const rows = await dataOperation('listRelationshipProfiles', { profile_id: uid, result: 'counts' });
      const c = rows[0] ?? {};
      if (c.followers != null || c.following != null) {
        return { followers: Number(c.followers ?? 0), following: Number(c.following ?? 0) };
      }
    } catch { /* fall through to Flutter's resilient fallback */ }

    try {
      const active = (r: Row) => r.status !== 'rejected' && r.status !== 'pending';
      const [followers, following] = await Promise.all([
        dataQuery({ table: 'follows', where: { following_id: uid } }),
        dataQuery({ table: 'follows', where: { follower_id: uid } }),
      ]);
      return { followers: followers.filter(active).length, following: following.filter(active).length };
    } catch {
      return { followers: 0, following: 0 };
    }
  },

  /** Profile IDs the signed-in user follows (accepted relationships only). */
  getFollowingIds: async (): Promise<string[]> => {
    const rows = await dataOperation('listFollowing');
    return rows.map((r) => String(r.following_id ?? r.profile_id ?? '')).filter(Boolean);
  },

  /**
   * Follow / request to follow.
   * The backend derives the follower from the Cognito token and returns
   * `status: 'pending'` when the target profile is private.
   * Flutter parity: FollowService.sendFollowRequest.
   */
  followProfile: async (profileId: string): Promise<FollowStatus> => {
    const res = await request<Row>('POST', `v1/profiles/${profileId}/follow`);
    return res && res.status === 'pending' ? 'pending' : 'following';
  },

  /**
   * Unfollow, or cancel a pending request.
   * Flutter parity: updateRelationship {action:'unfollow'}. Must NOT delete
   * from `follows` directly — the backend owns relationship state and derives
   * the follower identity from the token.
   */
  unfollowProfile: async (profileId: string): Promise<void> => {
    await dataOperation('updateRelationship', { action: 'unfollow', profile_id: profileId });
  },

  /** Remove someone who follows you. Flutter parity: action 'remove_follower'. */
  removeFollower: (profileId: string) =>
    dataOperation('updateRelationship', { action: 'remove_follower', profile_id: profileId }),

  /** Approve a pending follow request. Flutter parity: action 'accept_follow'. */
  acceptFollowRequest: (profileId: string) =>
    dataOperation('updateRelationship', { action: 'accept_follow', profile_id: profileId }),

  /** Reject a request — Flutter implements this as removeFollower. */
  rejectFollowRequest: (profileId: string) =>
    dataOperation('updateRelationship', { action: 'remove_follower', profile_id: profileId }),

  getFollowRequests: () => dataOperation('listFollowRequests'),
  /** listFollowers requires a profile_id — it 400s without one. */
  getFollowers: async (userId?: string): Promise<UserProfile[]> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return [];
    const rows = await dataOperation('listFollowers', { profile_id: uid });
    return rows.map(mapProfile);
  },
  getFollowingProfiles: async (userId?: string): Promise<UserProfile[]> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return [];
    const rows = await dataOperation('listRelationshipProfiles', { profile_id: uid, result: 'following' });
    return rows.map(mapProfile);
  },

  // ─── Trips ───
  getTrips: async (): Promise<Trip[]> => {
    const data = await request<{ items?: Row[] } | Row[]>('GET', 'v1/trips');
    const rows = Array.isArray(data)
      ? data
      : (data && typeof data === 'object' && 'items' in data ? (data as { items: Row[] }).items || [] : []);
    return rows.map(mapTrip);
  },
  /** Trips created by a user (agency packages are these too). Backend scopes visibility. */
  getUserTrips: async (userId?: string): Promise<Trip[]> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return [];
    const me = await getCurrentUserId();
    if (uid === me) return api.getTrips();
    const rows = await dataQuery({ table: 'trips', where: { created_by: uid } });
    return rows.map(mapTrip);
  },

  /**
   * Request to join a trip.
   *
   * Flutter parity: TripService.joinTrip (trip_service.dart:465-513) looks the
   * trip up by ID, refuses if you are already a member, then submits a REQUEST
   * via submitJoinRequest (:1685-1702). An admin must approve before you become
   * a member — this is NOT an instant join.
   */
  requestToJoinTrip: async (tripIdOrCode: string): Promise<void> => {
    const code = tripIdOrCode.trim();
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');

    const rows = await dataQuery({ table: 'trips', where: { id: code }, limit: 1 });
    if (!rows.length) throw new ApiError(404, 'trip_not_found', 'Trip not found with this ID or Code.');

    const trip = rows[0];
    const members = Array.isArray(trip.member_ids) ? trip.member_ids.map(String) : [];
    if (members.includes(me)) {
      throw new ApiError(409, 'already_member', 'You are already a member of this trip.');
    }

    const profileRow = await api.getOwnProfileRow().catch(() => null);
    await dataInsert('trip_join_requests', {
      trip_id: String(trip.id),
      user_id: me,
      full_name: String(profileRow?.display_name ?? 'User'),
      email: String(profileRow?.email ?? ''),
      phone: String(profileRow?.phone ?? ''),
    });
  },

  /** Public trip templates. Flutter parity: listTemplates {location?, limit:30}. */
  getTripTemplates: (location?: string) =>
    dataOperation('listTemplates', { ...(location ? { location } : {}), limit: 30 }),

  /** Pending/accepted join requests for a trip (admins act on these). */
  getJoinRequests: (tripId: string) =>
    dataQuery({ table: 'trip_join_requests', where: { trip_id: tripId } }),

  /**
   * A single trip.
   * GET /v1/trips/{id} omits member_ids and metadata, so the dashboard reads
   * the full allowlisted row through the data layer and falls back to REST.
   */
  getTrip: async (id: string): Promise<Trip> => {
    const rows = await dataQuery({ table: 'trips', where: { id }, limit: 1 }).catch((): Row[] => []);
    if (rows.length) return mapTrip(rows[0]);
    return mapTrip(await request<Row>('GET', `v1/trips/${id}`));
  },
  createTrip: async (data: CreateTripPayload): Promise<Trip> =>
    mapTrip(await request<Row>('POST', 'v1/trips', { body: data as unknown as Record<string, unknown> })),
  updateTrip: (id: string, data: Partial<Record<'name' | 'location' | 'start_date' | 'end_date' | 'status' | 'visibility', string>>) =>
    request<Trip>('PATCH', `v1/trips/${id}`, { body: data }),
  deleteTrip: (id: string) => request<void>('DELETE', `v1/trips/${id}`),

  /** Read the raw trips row so metadata-backed features can merge safely. */
  getTripRow: async (id: string): Promise<Row | null> => {
    const rows = await dataQuery({ table: 'trips', where: { id }, limit: 1 });
    return rows[0] ?? null;
  },

  /**
   * Merge-and-write trips.metadata.
   * Flutter never blind-writes this column — it reads, mutates one key and
   * writes the whole object back, so concurrent features (reviews, budget,
   * about, ai_plan) don't clobber each other.
   */
  updateTripMetadata: async (tripId: string, mutate: (meta: Row) => Row): Promise<Row> => {
    const row = await api.getTripRow(tripId);
    const current = (row?.metadata && typeof row.metadata === 'object' ? row.metadata : {}) as Row;
    const next = mutate({ ...current });
    await dataUpdate('trips', { metadata: next }, { id: tripId });
    return next;
  },

  /**
   * Trip dates.
   * Flutter parity (trip_service.dart:954-987): writes the date columns plus
   * is_date_decided, and stores the computed day count in metadata.days.
   */
  updateTripDates: async (tripId: string, start: string, end: string) => {
    const days = Math.max(
      Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1, 1);
    await api.updateTripMetadata(tripId, (m) => ({ ...m, days }));
    return dataUpdate('trips', {
      start_date: start, end_date: end, is_date_decided: true,
    }, { id: tripId });
  },

  /**
   * Trip budget.
   * Flutter parity (trip_service.dart:594-618): budget_currency is a real
   * column; estimated_cost and budget_allocations live in metadata.
   */
  updateTripBudget: async (tripId: string, estimatedCost: number, currency: string, allocations?: Row) => {
    await api.updateTripMetadata(tripId, (m) => ({
      ...m,
      estimated_cost: estimatedCost,
      budget_currency: currency,
      ...(allocations ? { budget_allocations: allocations } : {}),
    }));
    return dataUpdate('trips', { budget_currency: currency, estimated_cost: estimatedCost }, { id: tripId });
  },

  /**
   * Reviews.
   * Flutter has NO reviews table — they live in trips.metadata['reviews'],
   * keyed by user id (reviews_tab.dart:247, trip_service.dart:1497-1519).
   */
  submitTripReview: async (tripId: string, userId: string, rating: number, comment: string) =>
    api.updateTripMetadata(tripId, (m) => {
      const reviews = (m.reviews && typeof m.reviews === 'object' ? m.reviews : {}) as Row;
      reviews[userId] = { rating, comment, timestamp: new Date().toISOString() };
      return { ...m, reviews };
    }),
  joinTrip: async (code: string) => {
    const rows = await dataQuery({ table: 'trips', where: { join_code: code }, limit: 1 });
    if (!rows.length) throw new ApiError(404, 'trip_not_found', 'No trip found with that code.');
    return rows[0] as unknown as Trip;
  },

  // ─── Trip Members ───
  /** Load member profiles for a trip with multi-tier fallback. */
  getTripMembers: async (tripId: string, limit = 25): Promise<UserProfile[]> => {
    try {
      // 1. Try listTripMembers operation
      const rows = await dataOperation('listTripMembers', { trip_id: tripId, limit });
      if (rows && rows.length) return rows.map(mapProfile);
    } catch {}

    try {
      // 2. Resolve memberIds and createdBy from the trip row
      const tripRows = await dataQuery({ table: 'trips', where: { id: tripId }, limit: 1 });
      if (tripRows.length) {
        const t = mapTrip(tripRows[0]);
        const allUids = Array.from(new Set([t.createdBy, ...(t.memberIds || []), ...(t.adminIds || [])].filter(Boolean)));
        if (allUids.length) {
          const profRows = await dataOperation('listProfilesByIds', { profile_ids: allUids }).catch(() => []);
          if (profRows && profRows.length) return profRows.map(mapProfile);
          const directProfRows = await dataQuery({ table: 'profiles', limit: 100 }).catch(() => []);
          const matched = directProfRows.filter((p) => allUids.includes(String(p.id ?? p.uid ?? '')));
          if (matched.length) return matched.map(mapProfile);
        }
      }
    } catch {}

    try {
      // 3. Fallback to GET v1/trips/{id}/members
      const res = await request<{ items?: Row[] }>('GET', `v1/trips/${tripId}/members`, {
        params: { limit: String(limit) },
      });
      return (Array.isArray(res?.items) ? res.items : []).map(mapProfile);
    } catch {
      return [];
    }
  },
  addTripMember: (tripId: string, profileId: string, role = 'member') =>
    request<Row>('POST', `v1/trips/${tripId}/members`, { body: { profile_id: profileId, role } }),
  removeTripMember: (tripId: string, profileId: string) =>
    request<void>('DELETE', `v1/trips/${tripId}/members/${profileId}`),

  // ─── Trip Plan / Itinerary ───
  /** Itinerary days with their places, assembled from the generic data layer. */
  getTripPlan: async (tripId: string): Promise<TripDay[]> => {
    const dayRows = await dataQuery({
      table: 'trip_days',
      where: { trip_id: tripId },
      orderBy: 'day_number',
    }).catch((): Row[] => []);
    const days = dayRows.map(mapTripDay);
    if (!days.length) return days;

    // listPlanPlaces is keyed by trip_day_ids, not trip_id, so the day rows
    // have to resolve first. Ordering is preserved by the operation itself
    // (ORDER BY d.day_number, pp.order_index).
    const placeRows = await dataOperation('listPlanPlaces', {
      trip_day_ids: days.map((d) => d.id),
    }).catch((): Row[] => []);

    const byDay = new Map(days.map((d) => [d.id, d]));
    for (const p of placeRows) {
      const day = byDay.get(String(p.trip_day_id ?? p.day_id ?? ''));
      if (day) day.places.push(mapPlace(p));
    }
    return days;
  },
  addPlanPlace: (data: Row) => dataInsert('trip_plan_places', data),
  deletePlanPlace: (id: string) => dataDelete('trip_plan_places', { id }),

  // ─── Trip Chat ───
  /** GET /v1/trips/{id}/messages returns `{ items: [...] }` (max limit 50). */
  getMessages: async (tripId: string, limit = 50): Promise<ChatMessage[]> => {
    const res = await request<{ items?: Row[] }>('GET', `v1/trips/${tripId}/messages`, {
      params: { limit: String(Math.min(limit, 50)) },
    });
    const mapped = (Array.isArray(res?.items) ? res.items : []).map((r) => ({
      id: String(r.id ?? ''),
      tripId,
      senderId: String(r.user_id ?? r.sender_id ?? ''),
      senderName: str(r.sender_name),
      content: String(r.body ?? r.content ?? ''),
      type: String(r.message_type ?? 'text'),
      replyToId: str(r.reply_to_id),
      isPinned: bool(r.is_pinned),
      createdAt: String(r.created_at ?? ''),
    }));
    return mapped.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },
  /** POST body must be `{ message_type, body?, object_key? }`. */
  sendMessage: (tripId: string, content: string, messageType = 'text') =>
    request<Row>('POST', `v1/trips/${tripId}/messages`, {
      body: { message_type: messageType, body: content },
    }),

  // ─── Trip Budget & Expenses ───
  getExpenses: async (tripId: string): Promise<TripExpense[]> =>
    (await dataQuery({ table: 'trip_expenses', where: { trip_id: tripId }, orderBy: 'created_at desc' })).map(mapExpense),

  /**
   * Add an expense.
   * Flutter parity (expense_service.dart:77-136): inserts trip_expenses, then
   * one expense_splits row per participant. 'equal' splits across everyone,
   * anything else ('full') excludes the payer.
   */
  addExpense: async (input: {
    tripId: string; title: string; amount: number; currency: string;
    category: string; paidBy: string; splitType: string; notes?: string;
    splitAmongUserIds: string[];
  }): Promise<TripExpense> => {
    const row = await dataInsert('trip_expenses', {
      trip_id: input.tripId,
      title: input.title,
      amount: input.amount,
      currency: input.currency,
      category: input.category,
      paid_by: input.paidBy,
      split_type: input.splitType,
      notes: input.notes ?? '',
    });
    const expense = mapExpense(row);

    const participants = input.splitType === 'equal'
      ? input.splitAmongUserIds
      : input.splitAmongUserIds.filter((u) => u !== input.paidBy);
    if (participants.length) {
      const share = input.amount / participants.length;
      for (const userId of participants) {
        try {
          await dataInsert('expense_splits', {
            expense_id: expense.id, user_id: userId, amount: share,
          });
        } catch { /* Flutter tolerates a failed split row */ }
      }
    }
    return expense;
  },

  /** Flutter deletes the child splits before the expense (expense_service.dart:167-177). */
  deleteExpense: async (id: string) => {
    try { await dataDelete('expense_splits', { expense_id: id }); } catch { /* no splits */ }
    return dataDelete('trip_expenses', { id });
  },
  /** Backend operation takes `expense_ids` (array), not a trip id. */
  getExpenseSplits: (expenseIds: string[]) =>
    expenseIds.length ? dataOperation('listExpenseSplits', { expense_ids: expenseIds }) : Promise.resolve([]),
  settleSplit: (splitId: string) =>
    dataUpdate('expense_splits', { is_settled: true, settled_at: new Date().toISOString() }, { id: splitId }),

  // ─── Polls ───
  /**
   * Polls with their options and votes resolved.
   * listPollOptions/listPollVotes take `poll_ids` (array) — a singular
   * `poll_id` is rejected with 400.
   */
  getPolls: async (tripId: string): Promise<TripPoll[]> => {
    const rows = await dataQuery({ table: 'trip_polls', where: { trip_id: tripId }, orderBy: 'created_at desc' });
    const polls = rows.map(mapPoll);
    if (!polls.length) return polls;
    const pollIds = polls.map((p) => p.id);
    const [opts, votes] = await Promise.all([
      dataOperation('listPollOptions', { poll_ids: pollIds }).catch((): Row[] => []),
      dataOperation('listPollVotes', { poll_ids: pollIds }).catch((): Row[] => []),
    ]);
    for (const poll of polls) {
      poll.options = opts
        .filter((o) => String(o.poll_id ?? '') === poll.id)
        .map((o) => ({ id: String(o.id ?? ''), optionText: String(o.option_text ?? o.text ?? '') }));
      poll.votes = votes
        .filter((v) => String(v.poll_id ?? '') === poll.id)
        .map((v) => ({ optionId: String(v.option_id ?? ''), userId: String(v.user_id ?? '') }));
    }
    return polls;
  },

  /** Flutter parity (trip_service.dart:1121-1143): poll then one row per option. */
  createPoll: async (input: {
    tripId: string; question: string; options: string[];
    endsAt?: string | null; allowMultiple?: boolean;
  }): Promise<TripPoll> => {
    const row = await dataInsert('trip_polls', {
      trip_id: input.tripId,
      question: input.question,
      ends_at: input.endsAt ?? null,
      is_anonymous: false,
      allow_multiple: input.allowMultiple ?? false,
      is_pinned: false,
    });
    const poll = mapPoll(row);
    for (const text of input.options) {
      if (!text.trim()) continue;
      await dataInsert('trip_poll_options', { poll_id: poll.id, option_text: text.trim() });
    }
    return poll;
  },

  /**
   * Cast a vote. Flutter clears any existing vote first for single-choice
   * polls (castPollVote with clear_existing), then inserts the new vote.
   */
  castPollVote: async (pollId: string, optionId: string, allowMultiple = false) => {
    if (!allowMultiple) {
      await dataOperation('castPollVote', { poll_id: pollId, clear_existing: true }).catch(() => []);
    }
    return dataInsert('trip_poll_votes', { poll_id: pollId, option_id: optionId });
  },
  deletePoll: (id: string) => dataDelete('trip_polls', { id }),

  // ─── Gallery ───
  getPhotos: async (tripId: string): Promise<GalleryPhoto[]> =>
    (await dataQuery({ table: 'trip_photos', where: { trip_id: tripId }, orderBy: 'created_at desc' })).map(mapPhoto),
  addPhoto: async (data: Row): Promise<GalleryPhoto> => mapPhoto(await dataInsert('trip_photos', data)),
  deletePhoto: (id: string) => dataDelete('trip_photos', { id }),

  /**
   * Upload a gallery photo.
   * Flutter parity (trip_service.dart:1335-1372): presigned upload into
   * trips/{id}/gallery, and the returned objectKey is stored in `url`
   * (trip_photos has no object_key column).
   */
  uploadTripPhoto: async (tripId: string, file: File, caption = ''): Promise<GalleryPhoto> => {
    // Flutter: folder 'trips/$tripId/gallery', name 'photo_<ms>_<uuid6>.<ext>'.
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const suffix = crypto.randomUUID().slice(0, 6);
    const fileName = `photo_${Date.now()}_${suffix}.${ext}`;
    const objectKey = await api.uploadMedia(file, `trips/${tripId}/gallery`, fileName);
    return api.addPhoto({ trip_id: tripId, url: objectKey, caption });
  },

  // ─── Links ───
  getLinks: async (tripId: string): Promise<TripLink[]> =>
    (await dataQuery({ table: 'trip_links', where: { trip_id: tripId }, orderBy: 'created_at desc' })).map(mapLink),
  deleteLink: (id: string) => dataDelete('trip_links', { id }),
  addLink: async (data: Row): Promise<TripLink> => mapLink(await dataInsert('trip_links', data)),
  toggleLinkPin: (id: string, isPinned: boolean) =>
    dataUpdate('trip_links', { is_pinned: isPinned }, { id }),

  // ─── Checklist / Packing ───
  /** Flutter's ChecklistService uses `checklist_items` (checklist_service.dart:108). */
  getChecklist: async (tripId: string): Promise<ChecklistItem[]> =>
    (await dataQuery({ table: 'checklist_items', where: { trip_id: tripId } })).map(mapChecklistItem),
  addChecklistItem: async (data: Row): Promise<ChecklistItem> =>
    mapChecklistItem(await dataInsert('checklist_items', data)),
  toggleChecklistItem: (id: string, isChecked: boolean) =>
    dataUpdate('checklist_items', { is_checked: isChecked }, { id }),
  deleteChecklistItem: (id: string) => dataDelete('checklist_items', { id }),

  // ─── Trip Metadata & Intelligence ───
  getTripMetadata: async (tripId: string): Promise<TripMetadata | null> => {
    try {
      const rows = await dataQuery({ table: 'trip_metadata', where: { trip_id: tripId }, limit: 1 });
      if (!rows.length) return null;
      const r = rows[0];
      let weatherData: any = undefined;
      if (r.weather_data) {
        try {
          weatherData = typeof r.weather_data === 'string' ? JSON.parse(r.weather_data) : r.weather_data;
        } catch {}
      }
      return {
        summary: str(r.summary),
        best_time_to_visit: str(r.best_time_to_visit),
        best_time_weather_emoji: str(r.best_time_weather_emoji),
        crowd_level: str(r.crowd_level),
        avg_temp_range: str(r.avg_temp_range),
        visa_required: str(r.visa_required),
        currency_code: str(r.currency_code),
        currency_name: str(r.currency_name),
        timezone: str(r.timezone),
        language: str(r.language),
        emergency_number: str(r.emergency_number),
        local_transport_tips: str(r.local_transport_tips),
        sim_connectivity_info: str(r.sim_connectivity_info),
        safety_tips: str(r.safety_tips),
        local_customs: str(r.local_customs),
        local_food_recommendations: r.local_food_recommendations
          ? (Array.isArray(r.local_food_recommendations) ? r.local_food_recommendations.map(String) : str(r.local_food_recommendations))
          : undefined,
        top_attractions: list(r.top_attractions),
        weather_data: weatherData,
        raw_ai_response: (r.raw_ai_response as Record<string, unknown>) ?? undefined,
      };
    } catch {
      return null;
    }
  },

  getTripInternationalInfo: async (tripId: string): Promise<TripInternationalInfo | null> => {
    try {
      const rows = await dataQuery({ table: 'trip_international_info', where: { trip_id: tripId }, limit: 1 });
      if (!rows.length) return null;
      const r = rows[0];
      let keyPhrases: Array<{ phrase: string; translation: string }> | undefined;
      if (r.key_phrases) {
        try {
          const raw = typeof r.key_phrases === 'string' ? JSON.parse(r.key_phrases) : r.key_phrases;
          if (Array.isArray(raw)) keyPhrases = raw;
        } catch {}
      }
      return {
        visa_summary: str(r.visa_summary),
        power_plug_type: str(r.power_plug_type),
        currency_advice: str(r.currency_advice),
        sim_and_connectivity: str(r.sim_and_connectivity),
        emergency_numbers: str(r.emergency_numbers),
        safety_advisory: str(r.safety_advisory),
        embassy_contact: str(r.embassy_contact),
        key_phrases: keyPhrases,
      };
    } catch {
      return null;
    }
  },

  updateTripAnnouncement: async (tripId: string, announcement: string | null): Promise<void> => {
    await api.updateTripMetadata(tripId, (m) => ({
      ...m,
      pinned_announcement: announcement || null,
    }));
  },

  approveJoinRequest: async (tripId: string, requestId: string, userId: string): Promise<void> => {
    const tripRow = await api.getTripRow(tripId);
    if (tripRow) {
      const memberIds = Array.isArray(tripRow.member_ids) ? tripRow.member_ids.map(String) : [];
      if (!memberIds.includes(userId)) {
        memberIds.push(userId);
        await dataUpdate('trips', { member_ids: memberIds }, { id: tripId });
      }
    }
    await dataDelete('trip_join_requests', { id: requestId });
  },

  declineJoinRequest: async (requestId: string): Promise<void> => {
    await dataDelete('trip_join_requests', { id: requestId });
  },

  // ─── Chat Reactions & AI ───
  addReaction: async (tripId: string, messageId: string, reaction: string): Promise<void> => {
    const me = await getCurrentUserId();
    if (!me) return;
    try {
      await dataInsert('trip_message_reactions', {
        id: crypto.randomUUID(),
        trip_id: tripId,
        message_id: messageId,
        user_id: me,
        reaction,
        created_at: new Date().toISOString(),
      });
    } catch {}
  },

  getReactions: async (tripId: string): Promise<Record<string, Array<{ userId: string; reaction: string }>>> => {
    try {
      const rows = await dataQuery({ table: 'trip_message_reactions', where: { trip_id: tripId } });
      const map: Record<string, Array<{ userId: string; reaction: string }>> = {};
      for (const r of rows) {
        const msgId = String(r.message_id ?? '');
        if (!map[msgId]) map[msgId] = [];
        map[msgId].push({
          userId: String(r.user_id ?? ''),
          reaction: String(r.reaction ?? ''),
        });
      }
      return map;
    } catch {
      return {};
    }
  },

  getAiTripSummary: async (trip: Trip, polls: any[] = [], messages: any[] = []): Promise<string> => {
    const tripContext = {
      name: trip.name,
      location: trip.location,
      dates: trip.isDateDecided && trip.startDate && trip.endDate
        ? `${trip.startDate} to ${trip.endDate}`
        : 'Undecided',
      members_count: trip.memberIds?.length || 1,
      budget: `${trip.budgetCurrency} ${trip.estimatedCost && trip.estimatedCost > 0 ? trip.estimatedCost : 'Flexible'}`,
      recent_chat_messages: messages.slice(0, 5).map((m) => `${m.senderName || 'User'}: ${m.content}`),
      active_polls: polls.slice(0, 3).map((p) => ({ question: p.question, options: p.options?.map((o: any) => o.optionText) })),
    };

    const prompt = `You are Mochi, the intelligent AI Travel Guide for WanderWith.
Summarize the current state of this trip in 2-3 engaging, punchy highlights.
For each point, use an emoji, followed by a bold heading with a colon, and then the sentence.
Example:
🇨🇭 **Destination & Dates:** Description text here...
💰 **Budget Status:** Description text here...
🚀 **Next Steps:** Description text here...

TRIP DATA:
${JSON.stringify(tripContext, null, 2)}

Keep it concise, upbeat, and traveler-focused. Return clean text only without code blocks.`;

    try {
      const res = await api.aiGenerate(prompt);
      return res.replace(/^```[a-z]*|```$/g, '').trim();
    } catch {
      return `🇨🇭 **Trip Active:** Your trip to ${trip.location} is being actively planned with ${trip.memberIds?.length || 1} travelers!`;
    }
  },

  getAiChatResponse: async (userMessage: string, trip: Trip, history: any[] = []): Promise<string> => {
    const prompt = `You are WanderWith AI Travel Guide (Mochi) for a trip to "${trip.location}".
Trip: ${trip.name} (${trip.isDateDecided ? `${trip.startDate} - ${trip.endDate}` : 'Flexible dates'})

User asked: "${userMessage}"

Respond helpfully, concisely, and practically as a friendly local expert guide.`;

    try {
      const res = await api.aiGenerate(prompt, history.length ? { history } : undefined);
      return res.replace(/^```[a-z]*|```$/g, '').trim();
    } catch {
      return `I'm here to help with your trip to ${trip.location}! How can I assist you further?`;
    }
  },

  getAIPlaceSuggestions: async (destination: string, dayNumber: number, existingActivities: string[] = []): Promise<Array<{ name: string; type: string; query_name: string; ai_insight: string }>> => {
    const prompt = `Suggest 4 alternative attractions/places for Day ${dayNumber} of a trip to "${destination}".
Exclude existing places: ${existingActivities.join(', ')}.

Return ONLY a valid JSON array of objects:
[
  {
    "name": "Full Place Name",
    "type": "Attraction | Cafe | Nature | Museum | Viewpoint",
    "query_name": "Searchable place name, ${destination}",
    "ai_insight": "Short insider tip"
  }
]`;

    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      const clean = res.replace(/^```json|^```|```$/g, '').trim();
      const parsed = JSON.parse(clean);
      return Array.isArray(parsed) ? parsed : (parsed.places || parsed.suggestions || []);
    } catch {
      return [];
    }
  },

  tweakSingleDay: async (input: {
    destination: string;
    dayNumber: number;
    currentDayTitle: string;
    userTweakIntent: string;
    currency: string;
  }): Promise<AiDayPlan | null> => {
    const prompt = `You are WanderWith AI Local Guide. The user wants to modify ONLY Day ${input.dayNumber} of their trip to "${input.destination}".
Current Day: "${input.currentDayTitle}"
User Modification Request: "${input.userTweakIntent}"

STRICT RULES:
- Keep all suggested places strictly within "${input.destination}" and its immediate local transit zone.
- Provide real-world places, transit directions, and authentic food recommendations.

JSON OUTPUT STRUCTURE (Return ONLY valid JSON for this single day):
{
  "day_number": ${input.dayNumber},
  "day_title": "New updated day title",
  "area_focus": "Neighborhood / area",
  "local_food_spot": "Must-try food dish and spot for today",
  "day_insider_tip": "Insider local advice for today's stops",
  "activities": [
    {
      "time_slot": "Morning",
      "name": "Exact real place name",
      "query_name": "Searchable place query with city",
      "type": "Attraction | Nature | Cafe | Temple | Viewpoint",
      "start_time": "09:00 AM",
      "duration_hours": 1.5,
      "estimated_cost_per_person": 50.0,
      "how_to_reach": "Specific transit guidance and travel time to get here",
      "ai_insight": "Why to visit, best photo angles, or what not to miss"
    }
  ]
}`;

    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      const clean = res.replace(/^```json|^```|```$/g, '').trim();
      return JSON.parse(clean) as AiDayPlan;
    } catch {
      return null;
    }
  },

  suggestTripTitles: async (destination: string, vibe?: string): Promise<string[]> => {
    const vibeText = vibe ? `with a ${vibe} travel vibe` : '';
    const prompt = `You are WanderWith AI Travel Agent. Suggest 4 creative, catchy, and inspiring trip titles for a journey to "${destination}" ${vibeText}.
Return ONLY a valid JSON array of 4 strings.
Example format:
["4-Day Himalayan Escape in Manali", "Kasol & Parvati Valley Chill", "Manali Alpine Adventure", "Old Manali Cafes & Trails"]`;

    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      const clean = res.replace(/^```json|^```|```$/g, '').trim();
      const list = JSON.parse(clean);
      if (Array.isArray(list) && list.length) {
        return list.map((s: string) => String(s).replace(/^["'`]|["'`]$/g, '').trim());
      }
    } catch {}
    return [
      `${destination} Getaway`,
      `Exploring ${destination}`,
      `${destination} Expedition`,
      `${destination} Adventure`,
    ];
  },

  generateAgencyBrochure: async (input: {
    packageName: string;
    route: string;
    durationDays: number;
    category: string;
    difficulty: string;
    pricePerPerson: number;
    currency: string;
    inclusions: string[];
    exclusions: string[];
    notes?: string;
  }): Promise<Record<string, unknown> | null> => {
    const nights = input.durationDays > 1 ? input.durationDays - 1 : 0;
    const prompt = `You are an expert Luxury & Adventure Tour Copywriter for a registered Travel Agency hosting tours on WanderWith.
Generate a high-converting, professional, and inspiring Tour Brochure & Day-Wise Program.

TOUR DETAILS:
- Package Title: "${input.packageName}"
- Route: "${input.route}"
- Duration: ${input.durationDays} Days (${nights} Nights)
- Category: ${input.category}
- Difficulty Level: ${input.difficulty}
- Price: ${input.currency} ${input.pricePerPerson} per traveler
- Inclusions: ${input.inclusions.join(', ')}
- Exclusions: ${input.exclusions.join(', ')}
- Agency Custom Notes: ${input.notes ?? 'Standard luxury hospitality and licensed mountain guides.'}

OUTPUT JSON FORMAT:
{
  "brochure_title": "${input.packageName}",
  "marketing_tagline": "A short, punchy 1-sentence sales headline",
  "tour_overview": "Compelling 2-3 paragraph tour description highlighting unique experiences, safety, and landscapes",
  "highlights": [
    "Highlight 1",
    "Highlight 2",
    "Highlight 3",
    "Highlight 4"
  ],
  "accommodations_summary": "Description of stays (e.g. 4-Star Mountain Lodges & Luxury Swiss Tents)",
  "physical_rating_notes": "Advice on fitness requirements and altitude acclimatization if applicable",
  "day_wise_itinerary": [
    {
      "day_number": 1,
      "title": "Day 1: Title",
      "route": "Start point to End point",
      "description": "Engaging description of the day's drive, sights, meals, and overnight stay",
      "meals_included": "Breakfast & Dinner",
      "stay": "Boutique Hotel in Kaza"
    }
  ]
}`;

    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      const clean = res.replace(/^```json|^```|```$/g, '').trim();
      return JSON.parse(clean);
    } catch {
      return null;
    }
  },

  enrichDestination: async (location: string): Promise<Record<string, unknown> | null> => {
    const prompt = `For destination "${location}", return rich travel intelligence as JSON.
Use these EXACT field names so the app can display everything:
{
  "summary": "2-sentence inspiring overview",
  "best_time_to_visit": "Months / season",
  "best_time_weather_emoji": "A single weather emoji for that season",
  "avg_temp_range": "e.g. 12°C - 25°C",
  "crowd_level": "Low / Moderate / High for the best season",
  "destination_country_code": "2-letter ISO country code",
  "currency_code": "3-letter currency code, e.g. KGS",
  "currency_name": "Full currency name, e.g. Kyrgyzstani som",
  "language": "Primary language(s)",
  "timezone": "e.g. GMT+6",
  "emergency_number": "Local emergency number",
  "visa_required": "1-2 sentence visa rules summary",
  "top_attractions": ["Spot 1", "Spot 2", "Spot 3", "Spot 4", "Spot 5"],
  "local_food_recommendations": ["Dish 1", "Dish 2", "Dish 3", "Dish 4"],
  "local_transport_tips": "How to get around locally",
  "safety_tips": "Key safety advice and common scams",
  "local_customs": "Etiquette & dress code notes"
}`;
    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      return JSON.parse(res.replace(/^```json|^```|```$/g, '').trim());
    } catch {
      return null;
    }
  },

  getInternationalTravelInfo: async (destination: string, userCountry: string): Promise<Record<string, unknown> | null> => {
    const prompt = `For a traveler from "${userCountry}" traveling to "${destination}", provide international advisory as JSON:
{
  "visa_summary": "Visa requirements",
  "power_plug_type": "Plug type & voltage",
  "currency_advice": "Currency, cash vs card",
  "sim_and_connectivity": "SIM card advice",
  "emergency_numbers": "Emergency number",
  "safety_advisory": "Safety rating and scams to avoid"
}`;
    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      return JSON.parse(res.replace(/^```json|^```|```$/g, '').trim());
    } catch {
      return null;
    }
  },

  getDomesticTravelInfo: async (destination: string): Promise<Record<string, unknown> | null> => {
    const prompt = `For domestic travel to "${destination}", provide practical intelligence as JSON:
{
  "local_transport_tips": "Transport advice (metro, cabs, autos)",
  "sim_connectivity_info": "Network coverage",
  "safety_tips": "Safety advice",
  "local_customs": "Etiquette & dress code",
  "local_food_recommendations": "Must-try dishes"
}`;
    try {
      const res = await api.aiGenerate(prompt, { response_format: 'json_object' });
      return JSON.parse(res.replace(/^```json|^```|```$/g, '').trim());
    } catch {
      return null;
    }
  },

  generateImageCaption: async (imageUrl: string, tripLocation: string): Promise<string> => {
    const prompt = `Generate a short, inspiring 1-sentence social caption for a travel photo taken in ${tripLocation}.`;
    try {
      const res = await api.aiGenerate(prompt, { image_reference: imageUrl });
      return res.replace(/^["'`]|["'`]$/g, '').trim();
    } catch {
      return `Exploring the beauty of ${tripLocation} ✨`;
    }
  },

  reorderPlanPlaces: async (dayId: string, orderedPlaceIds: string[]): Promise<void> => {
    for (let i = 0; i < orderedPlaceIds.length; i++) {
      try {
        await dataUpdate('trip_plan_places', { order_index: i }, { id: orderedPlaceIds[i] });
      } catch {}
    }
  },

  addPlaceToDay: async (dayId: string, tripId: string, place: Partial<TripPlace>): Promise<TripPlace> => {
    const id = crypto.randomUUID();
    const row = await dataInsert('trip_plan_places', {
      id,
      trip_id: tripId,
      day_id: dayId,
      trip_day_id: dayId,
      name: place.name ?? 'New Place',
      type: place.type ?? 'Attraction',
      arrival_time: place.arrivalTime ?? '09:00 AM',
      latitude: place.latitude ?? 0,
      longitude: place.longitude ?? 0,
      image_url: place.imageUrl ?? '',
      description: place.description ?? '',
      ai_insight: place.aiInsight ?? '',
      estimated_cost: place.estimatedCost ?? 0,
      order_index: 99,
    });
    return mapPlace(row);
  },

  // ─── Posts ───
  /**
   * Home feed. Mirrors Flutter FeedService: followed-users' posts first,
   * falling back to public discover posts when the user follows nobody.
   */
  getFeed: async (limit = 20): Promise<Post[]> => {
    let rows: Row[] = [];
    try { rows = await dataOperation('listFeedPosts', { limit }); } catch { /* fall through */ }
    if (!rows.length) {
      try { rows = await dataOperation('listDiscoverPosts', { limit }); } catch { /* fall through */ }
    }
    return enrichPosts(visiblePostRows(rows));
  },

  /**
   * Posts authored by a user.
   * Flutter parity: PostService.getUserPosts — where user_id, ordered
   * `created_at DESC`, paginated with `limit` (Flutter's page size is 12).
   */
  getUserPosts: async (userId?: string, limit = 12, offset = 0): Promise<Post[]> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return [];
    const rows = await dataQuery({
      table: 'posts',
      where: { user_id: uid },
      orderBy: 'created_at DESC',
      limit,
      ...(offset ? { offset } : {}),
    });
    return enrichPosts(visiblePostRows(rows));
  },

  /** Total post count for a profile — independent of the paged list. */
  getUserPostCount: async (userId?: string): Promise<number> => {
    const uid = userId ?? (await getCurrentUserId());
    if (!uid) return 0;
    const rows = await dataQuery({ table: 'posts', select: 'id, is_deleted, is_archived', where: { user_id: uid } });
    return visiblePostRows(rows).length;
  },

  getPost: async (id: string): Promise<Post | null> => {
    let row: Row | null = null;
    try {
      const rows = await dataQuery({ table: 'posts', where: { id }, limit: 1 });
      if (rows.length) row = rows[0];
    } catch {}
    if (!row) {
      try {
        row = await request<Row>('GET', `v1/posts/${id}`);
      } catch {}
    }
    if (!row) return null;
    const post = mapPost(row);
    const me = await getCurrentUserId().catch(() => null);
    // Enrich author
    try {
      if (post.userId) {
        const author = await api.getProfileById(post.userId);
        post.author = author;
      }
    } catch {}
    // Enrich likes and saves
    try {
      const [likes, saves, myLike, mySave] = await Promise.all([
        dataQuery({ table: 'post_likes', select: 'id', where: { post_id: id } }).catch(() => []),
        dataQuery({ table: 'post_bookmarks', select: 'id', where: { post_id: id } }).catch(() => []),
        me ? dataQuery({ table: 'post_likes', where: { post_id: id, user_id: me }, limit: 1 }).catch(() => []) : Promise.resolve([]),
        me ? dataQuery({ table: 'post_bookmarks', where: { post_id: id, user_id: me }, limit: 1 }).catch(() => []) : Promise.resolve([]),
      ]);
      post.likeCount = likes.length || post.likeCount;
      post.isLiked = myLike.length > 0;
      post.isSaved = mySave.length > 0;
    } catch {}
    return post;
  },

  /** POST /v1/posts creates post with primary object_key and optional multiple image_urls */
  createPost: async (data: {
    object_key: string;
    object_keys?: string[];
    image_urls?: string[];
    caption?: string;
    location?: string;
    visibility?: string;
    trip_id?: string;
  }): Promise<Post> => {
    const me = await getCurrentUserId();
    const urls = data.image_urls || data.object_keys || [data.object_key];
    const payload: Row = {
      user_id: me,
      object_key: data.object_key,
      image_url: data.object_key,
      image_urls: JSON.stringify(urls),
      caption: data.caption,
      location: data.location,
      visibility: data.visibility || 'public',
      trip_id: data.trip_id,
      created_at: new Date().toISOString(),
      like_count: 0,
      comment_count: 0,
    };
    let created: Row;
    try {
      created = await dataInsert('posts', payload);
    } catch {
      created = await request<Row>('POST', 'v1/posts', { body: payload });
    }
    const mapped = mapPost(created);
    if (urls.length > 1) mapped.imageUrls = urls;
    return mapped;
  },

  /** Toggle like. There is no /like route — likes live in the `post_likes` table. */
  likePost: async (postId: string, currentlyLiked: boolean) => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    if (currentlyLiked) await dataDelete('post_likes', { post_id: postId, user_id: me });
    else await dataInsert('post_likes', { post_id: postId, user_id: me });
  },

  /** Toggle save. There is no /save route — bookmarks live in `post_bookmarks`. */
  savePost: async (postId: string, currentlySaved: boolean) => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    if (currentlySaved) await dataDelete('post_bookmarks', { post_id: postId, user_id: me });
    else await dataInsert('post_bookmarks', { post_id: postId, user_id: me });
  },

  getSavedPosts: () => dataOperation('listSavedPosts'),

  // ─── Comments ───
  getComments: async (postId: string): Promise<Comment[]> => {
    try {
      const rows = await dataQuery({
        table: 'post_comments',
        where: { post_id: postId, is_deleted: false },
        orderBy: 'created_at ASC',
      }).catch(async () => {
        return dataOperation('listPostComments', { post_id: postId });
      });
      const comments = rows.map(mapComment);
      if (!comments.length) return comments;
      try {
        const authors = await dataQuery({ table: 'profiles' });
        const map = new Map(authors.map((a) => [String(a.id ?? a.uid), mapProfile(a)]));
        for (const c of comments) c.author = map.get(c.userId);
      } catch { /* authors are optional */ }
      return comments;
    } catch {
      return [];
    }
  },
  addComment: async (postId: string, content: string): Promise<Comment> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    const row = await dataInsert('post_comments', {
      post_id: postId,
      user_id: me,
      content,
      created_at: new Date().toISOString(),
    });
    const comment = mapComment(row);
    try {
      const ownProfile = await api.getProfile();
      if (ownProfile) comment.author = ownProfile;
    } catch {}
    return comment;
  },
  deleteComment: (id: string) => dataDelete('post_comments', { id }),

  // ─── Stories ───
  /** Followed users' active stories, grouped by author. Mirrors Flutter StoryService. */
  getStories: async (): Promise<StoryGroup[]> => {
    const rows = await dataOperation('listFollowedStories');
    if (!rows.length) return [];

    const authors = await dataQuery({ table: 'profiles' }).catch((): Row[] => []);
    const authorMap = new Map(authors.map((a) => [String(a.id ?? a.uid), mapProfile(a)]));

    const grouped = new Map<string, StoryGroup>();
    for (const r of rows) {
      const uid = String(r.user_id ?? '');
      if (!uid) continue;
      if (!grouped.has(uid)) {
        const a = authorMap.get(uid);
        grouped.set(uid, {
          userId: uid,
          username: a?.username || a?.displayName || 'Wanderer',
          avatarUrl: a?.avatarUrl,
          stories: [],
          hasUnseen: false,
        });
      }
      grouped.get(uid)!.stories.push({
        id: String(r.id ?? ''),
        mediaUrl: String(r.media_url ?? ''),
        mediaType: String(r.media_type ?? 'image'),
        caption: str(r.caption),
        createdAt: String(r.created_at ?? ''),
      });
    }

    const groups = [...grouped.values()];
    try {
      const views = await dataOperation('listStoryViews');
      const seen = new Set(views.map((v) => String(v.story_id)));
      for (const g of groups) g.hasUnseen = g.stories.some((s) => !seen.has(s.id));
    } catch {
      for (const g of groups) g.hasUnseen = true;
    }
    return groups;
  },

  /** Create a new 24-hour ephemeral story (mirrors Flutter StoryService.createStory). */
  createStory: async (file: File | Blob, caption?: string, location?: string): Promise<Row> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    const fileName = `${Date.now()}.jpg`;
    const mediaUrl = await api.uploadMedia(file, `stories/${me}`, fileName);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const payload: Row = {
      user_id: me,
      media_url: mediaUrl,
      media_type: 'image',
      caption: caption?.trim() || null,
      location: location?.trim() || null,
      visibility: 'followers',
      is_muted: false,
      is_deleted: false,
      created_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    };

    try {
      return await dataInsert('stories', payload);
    } catch {
      return await request<Row>('POST', 'v1/stories', { body: payload });
    }
  },

  // ─── Notifications ───
  /** GET /v1/notifications returns `{ items: [...] }` (max limit 50). */
  getNotifications: async (limit = 50): Promise<AppNotification[]> => {
    const res = await request<{ items?: Row[] }>('GET', 'v1/notifications', {
      params: { limit: String(Math.min(limit, 50)) },
    });
    return (Array.isArray(res?.items) ? res.items : []).map((r) => ({
      id: String(r.id ?? ''),
      title: String(r.title ?? ''),
      body: String(r.body ?? r.message ?? ''),
      type: String(r.type ?? 'general'),
      isRead: bool(r.is_read ?? r.read_at),
      createdAt: String(r.created_at ?? ''),
      metadata: (r.metadata as Row) ?? undefined,
    }));
  },
  markNotificationRead: (id: string) => request<void>('POST', `v1/notifications/${id}/read`),
  markAllRead: () => dataOperation('markAllNotificationsRead'),

  // ─── Integrations ───
  /**
   * AI assistant. The real route is POST /v1/integrations/ai
   * with `{ prompt, context?, conversation_id? }`.
   */
  aiGenerate: async (prompt: string, context?: Row, conversationId?: string): Promise<string> => {
    const res = await request<Row>('POST', 'v1/integrations/ai', {
      body: { prompt, ...(context ? { context } : {}), ...(conversationId ? { conversation_id: conversationId } : {}) },
    });
    const text = extractAiText(res);
    if (!text) throw new ApiError(502, 'invalid_ai_response', 'The AI backend returned no text.');
    return text;
  },
  mapsIntegration: (params: Row) => request<Row>('POST', 'v1/integrations/maps', { body: params }),

  /**
   * 100% Dynamic Mochi AI Route & Budget Engine (Zero Hardcoding).
   * Calculates outbound departure transit, return journey, and daily destination living costs.
   */
  calculateDynamicBudgetTiers: async (input: {
    origin: string;
    destination: string;
    durationDays: number;
    travelerCount: number;
    vibe: string;
    pace?: string;
    transportPreference?: string;
    currency: string;
    startDate?: string;
    endDate?: string;
    arrivalTime?: string;
    departureTime?: string;
    dietaryNeeds?: string;
    squadType?: string;
    interests?: string[];
    budgetMode?: string;
  }): Promise<DynamicBudgetTiersResult | null> => {
    try {
      // Single-source dynamic budget engine (real distance + live FX + AI-first).
      // Forward the Cognito token so the route can call Mochi (AI-first path);
      // without it the route still returns the choice-aware deterministic estimate.
      const token = await getAccessToken();
      const res = await fetch('/api/budget/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        return data as DynamicBudgetTiersResult;
      }
    } catch {
      // ignore
    }
    return null;
  },

  /**
   * Swap a single activity with an alternative in the SAME neighborhood/area_focus and budget band.
   */
  swapActivity: async (input: {
    destination: string;
    areaFocus: string;
    currentActivity: AiDayActivity;
    currency: string;
    dietaryNeeds?: string;
  }): Promise<AiDayActivity | null> => {
    const prompt = `You are WanderWith AI Local Guide. The traveler wants to swap out a single activity in "${input.destination}".

CURRENT STOP TO REPLACE:
- Name: "${input.currentActivity.name}"
- Area / Neighborhood: "${input.areaFocus}"
- Time Slot: "${input.currentActivity.time_slot || 'Day'}"
- Type: "${input.currentActivity.type || 'Attraction'}"
- Dietary Requirements: "${input.dietaryNeeds || 'None'}"

REQUIREMENTS:
1. Suggest an exciting, 100% REAL alternative stop strictly in the SAME neighborhood ("${input.areaFocus}").
2. Keep the estimated cost similar and match the time slot.

JSON OUTPUT STRUCTURE (Return ONLY valid JSON for the new activity):
{
  "time_slot": "${input.currentActivity.time_slot || 'Day'}",
  "name": "Exact real alternative place name",
  "query_name": "Searchable place query with city",
  "type": "Attraction | Cafe | Nature | Viewpoint | Museum",
  "start_time": "${input.currentActivity.start_time || '10:00 AM'}",
  "duration_hours": 1.5,
  "cost": { "amount": 0.0, "currency": "${input.currency}", "source": "estimate" },
  "opening_hours": "09:00 - 18:00",
  "closed_days": [],
  "advance_booking": false,
  "travel_to_next": { "mode": "walk / taxi", "minutes": 10 },
  "how_to_reach": "Specific transit guidance",
  "ai_insight": "Why this replacement is a great alternative"
}`;

    try {
      const res = await request<Row>('POST', 'v1/integrations/ai', {
        body: { prompt, context: { response_format: 'json_object' } },
      });
      const text = extractAiText(res);
      if (!text) return null;
      const parsed = safeJsonParse<any>(text);
      if (!parsed) return null;
      const name = String(parsed.title ?? parsed.name ?? '').trim();
      return {
        name,
        title: name,
        query_name: parsed.query_name || (input.destination ? `${name}, ${input.destination}` : name),
        type: parsed.category ?? parsed.type ?? 'Attraction',
        category: parsed.category ?? parsed.type ?? 'Attraction',
        time_slot: parsed.period ?? parsed.time_slot ?? input.currentActivity.time_slot ?? 'Day',
        period: parsed.period ?? parsed.time_slot ?? input.currentActivity.time_slot ?? 'Day',
        start_time: parsed.start ?? parsed.start_time ?? input.currentActivity.start_time ?? '10:00 AM',
        start: parsed.start ?? parsed.start_time ?? input.currentActivity.start_time ?? '10:00 AM',
        duration_hours: parsed.duration_hours ?? (parsed.duration_min ? parsed.duration_min / 60 : 1.5),
        duration_min: parsed.duration_min ?? (parsed.duration_hours ? Math.round(parsed.duration_hours * 60) : 90),
        cost: parsed.cost,
        opening_hours: parsed.opening_hours || '09:00 - 18:00',
        closed_days: Array.isArray(parsed.closed_days) ? parsed.closed_days : [],
        advance_booking: Boolean(parsed.advance_booking),
        travel_to_next: parsed.travel_to_next,
        how_to_reach: parsed.how_to_reach,
        ai_insight: parsed.ai_insight || '',
      };
    } catch {
      return null;
    }
  },

  /**
   * Comprehensive AI itinerary enforcing the full 12 Output Rules from the WanderWith Itinerary Guide.
   */
  generateTripPlan: async (input: {
    destination: string;
    durationDays: number;
    groupSize: number;
    budgetMode: string;
    budgetAmount: number;
    currency: string;
    vibe: string;
    pace?: string;
    transportPreference?: string;
    dietaryNeeds?: string;
    accessibilityNeeds?: string;
    thingsToAvoid?: string;
    arrivalTime?: string;
    departureTime?: string;
    customIntent?: string;
    startDate?: string;
    endDate?: string;
    interests?: string[];
  }): Promise<AiTripPlan> => {
    const season = deriveSeason(input.destination, input.startDate);
    const seasonContext = `${season.label} (${season.tempRange}, rain likelihood: ${season.rainLikelihood}, ${season.note})`;
    const tier = input.budgetMode === 'luxury' ? 'Luxury' : input.budgetMode === 'comfort' ? 'Comfort' : 'Budget';
    const currency = input.currency || 'INR';
    const arrivalTime = input.arrivalTime || 'Afternoon';
    const departureTime = input.departureTime || 'Evening';
    const pace = input.pace || 'Balanced';
    const transport = input.transportPreference || 'Public Transit';
    const dietary = input.dietaryNeeds || 'None';
    const travelerType = input.groupSize === 1 ? 'Solo' : input.groupSize === 2 ? 'Couple' : 'Group';
    const travelerCount = input.groupSize || 1;
    const interests = input.interests?.length
      ? input.interests.join(', ')
      : 'Sightseeing, Local Cuisine, Scenic Views, Cultural Discovery';
    const avoid = [input.thingsToAvoid, input.accessibilityNeeds].filter(Boolean).join(', ') || 'None';
    const datesStr = input.startDate && input.endDate ? `${input.startDate} to ${input.endDate}` : `${input.durationDays} Days`;

    const prompt = `You are an expert LOCAL travel planner for ${input.destination}. Build a detailed,
realistic, day-by-day itinerary using ONLY the trip details below. Do not invent
constraints the traveller did not give.

TRIP DETAILS
- Destination: ${input.destination}
- Dates: ${datesStr} (${input.durationDays} days)
- Season context: ${seasonContext}
- Arrival on day 1: ${arrivalTime} | Departure on last day: ${departureTime}
- Travellers: ${travelerType}, ${travelerCount} people
- Budget tier: ${tier} (plan every cost to fit this tier, in ${currency})
- Interests: ${interests}
- Avoid: ${avoid}
- Pace: ${pace}
- Getting around: ${transport}
- Dietary: ${dietary}
${input.customIntent?.trim() ? `- Special Intent: ${input.customIntent.trim()}` : ''}

OUTPUT RULES (Enforce all 12 strictly for high-trust itineraries):
1. **Activity Count (CRITICAL)**: Curate a MINIMUM of 5 and a MAXIMUM of 8-9 engaging, geographically clustered activities per FULL day — a rich mix of iconic attractions, authentic food stops, culture, nature, markets and viewpoints. DO NOT produce sparse days with only 1-4 stops. ONLY the partial arrival day (Day 1) and the partial departure day (the last day) may scale down to 3-4 stops based on the hours actually available after ${arrivalTime} arrival / before ${departureTime} departure.
2. **Authentic Food & Dining**: Every day MUST include distinct authentic food stops in the activities list:
   - Morning (09:00): Iconic breakfast cafe / artisanal bakery with specialty pastry & coffee.
   - Lunch (13:30): Celebrated local eatery / bistro with signature regional specialties.
   - Evening (19:30): Atmospheric dinner spot, evening promenade, or lively local food market.
   All food stops MUST respect the traveller's dietary need (${dietary}).
3. **Structured Time Blocks & Realistic Timings**: Organize stops into logical time blocks: Morning (09:00), Mid-day Discovery (11:30), Lunch (13:30), Afternoon Scenic/Culture (15:30), Sunset Viewpoint (18:00), and Evening Dining (20:00). Give each stop a start time and duration.
4. **Exact Real Place Names**: Use exact, searchable official landmark and restaurant names in ${input.destination}. No generic placeholders.
5. **Actionable Insider Tips**: In "ai_insight" mention signature dishes to order, best photo spots, and dress codes.
6. **Strict Geographic Clustering (Zero Criss-Crossing)**: Confine each day to ONE compact neighborhood, district, or transit corridor (e.g. "Old Town & Riverbanks", "Arts Quarter", "Lake Promenade"). Put its name in "area_focus". Order consecutive stops linearly so walking/transit is under 5-15 mins with NO backtracking.
7. **Realistic Travel Time & Transit Mode**: For each stop set "travel_to_next" with the specific mode and realistic transit minutes to the subsequent stop (e.g. "8 min walk" or "12 min via Tram Line 4"), matching ${transport}.
8. **Honest Per-Activity Cost & Budget Adherence**: Every stop must have a realistic "cost" (amount in ${currency}; 0 for free parks/walks). Provide "daily_total". Costs must accurately reflect the ${tier} tier.
9. **Verified Opening Hours & Closed Days**: Include "opening_hours" and "closed_days". Check the weekday of each date (${datesStr}) and NEVER schedule a place on a day it is closed (e.g. major museums closed Mondays, Sunday market closures).
10. **Season & Weather Contingency**: Adapt to ${seasonContext}. Shift outdoor stops to cooler hours in peak heat or provide snow/rain gear notes. For each day, provide a "weather_backup": a verified indoor/covered alternative suited to the season.
11. **Advance Booking Warning**: Set "advance_booking": true for any high-demand museum, scenic train, or popular restaurant requiring reservations in advance.
12. **Partial Days**: Day 1 starts according to ${arrivalTime}; the last day winds down according to ${departureTime}. Do not schedule morning activities if arrival is late afternoon.

RESPONSE FORMAT
Return ONLY valid JSON (no markdown, no commentary) matching this schema exactly:

{
  "trip": {
    "destination": "${input.destination}",
    "currency": "${currency}",
    "tier": "${tier}",
    "season_context": "${seasonContext}"
  },
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "area_focus": "string",
      "partial_day": true,
      "weather_backup": "string",
      "daily_total": { "amount": 0, "currency": "${currency}" },
      "activities": [
        {
          "period": "morning|midday|lunch|afternoon|sunset|evening",
          "start": "HH:MM",
          "duration_min": 90,
          "title": "Exact place name",
          "area": "string",
          "category": "food|culture|nature|viewpoint|shopping|adventure",
          "cost": { "amount": 0, "currency": "${currency}", "source": "places|estimate" },
          "opening_hours": "string",
          "closed_days": ["Monday"],
          "advance_booking": false,
          "ai_insight": "signature dish / photo spot / dress code",
          "travel_to_next": { "mode": "walk|metro|cab|car", "minutes": 6 }
        }
      ]
    }
  ],
  "smart_checklist": [
    { "category": "Documents", "item": "..." },
    { "category": "Clothing", "item": "..." },
    { "category": "Electronics", "item": "..." },
    { "category": "Health", "item": "..." },
    { "category": "Essentials", "item": "..." }
  ],
  "disclaimer": "Approximate — confirm hours and prices before booking."
}

Also produce "smart_checklist": 8-12 concrete, trip-specific packing items grouped by
category (Documents, Clothing, Electronics, Health, Money, Essentials), tailored to the
destination, season (${seasonContext}), activities and dietary/medical needs — not generic.
If you are unsure of a real hours/price value, still fill it and set
"source": "estimate". Never omit a required field.`;

    const res = await request<Row>('POST', 'v1/integrations/ai', {
      body: { prompt, context: { response_format: 'json_object' } },
    });
    const text = extractAiText(res);
    if (!text) throw new ApiError(502, 'invalid_ai_response', 'The AI backend returned no itinerary.');
    const parsed = safeJsonParse<any>(text);
    return normalizeAiTripPlan(parsed, input.destination);
  },

  /**
   * Persist everything Flutter writes after a trip is created.
   * Flutter parity (create_trip_screen._saveAndLaunchTrip):
   *   trip_metadata upsert, trip_days + trip_plan_places inserts,
   *   checklist items, and a trips.metadata update.
   * Each write is best-effort and independent, exactly as in Flutter, so a
   * single failing table never loses the created trip.
   */
  persistTripExtras: async (tripId: string, opts: {
    metadata?: Row | null;
    plan?: AiTripPlan | null;
    tripMetadata?: Row | null;
    location?: string;
  }): Promise<{ days: number; places: number; checklist: number; errors: string[] }> => {
    const errors: string[] = [];
    let days = 0, places = 0, checklist = 0;

    if (opts.metadata) {
      const m = opts.metadata;
      const allowed: Row = { trip_id: tripId, raw_ai_response: m };
      const pass = [
        'summary', 'destination_country_code', 'best_time_to_visit', 'best_time_weather_emoji',
        'crowd_level', 'avg_temp_range', 'visa_required', 'currency_code',
        'currency_name', 'timezone', 'language', 'emergency_number',
        'local_transport_tips', 'sim_connectivity_info', 'safety_tips',
        'local_customs', 'local_food_recommendations', 'top_attractions',
      ] as const;
      // Accept alternate field names the enrichment AI may return.
      const aliases: Record<string, string> = {
        destination_country_code: 'country_code',
        currency_code: 'currency',
        local_food_recommendations: 'local_cuisine',
        emergency_number: 'emergency_numbers',
      };
      for (const key of pass) {
        const v = m[key] ?? (aliases[key] ? m[aliases[key]] : undefined);
        if (v != null) allowed[key] = typeof v === 'object' ? JSON.stringify(v) : v;
      }
      try {
        await dataUpsert('trip_metadata', allowed, 'trip_id');
      } catch (e) { errors.push(`trip_metadata: ${msg(e)}`); }
    }

    const plan = opts.plan;
    const daysList = plan?.day_plans?.length ? plan.day_plans : (plan?.days ?? []);
    if (daysList.length) {
      // 1. Clean up old days and places for this trip to prevent duplicate / stale itineraries
      try {
        await dataDelete('trip_plan_places', { trip_id: tripId });
      } catch {}
      try {
        await dataDelete('trip_days', { trip_id: tripId });
      } catch {}

      for (const [i, day] of daysList.entries()) {
        const dayId = crypto.randomUUID();
        const dayNum = Number(day.day_number ?? day.day ?? i + 1);
        const dayTitle = day.day_title || (day.area_focus ? `Day ${dayNum}: ${day.area_focus}` : `Day ${dayNum}`);
        try {
          await dataInsert('trip_days', {
            id: dayId,
            trip_id: tripId,
            day_number: dayNum,
            title: dayTitle,
            summary: day.area_focus ?? '',
          });
          days++;
        } catch (e) { errors.push(`trip_days[${i}]: ${msg(e)}`); continue; }

        for (const [j, act] of (day.activities ?? []).entries()) {
          const name = act.title ?? act.name ?? '';
          if (!name) continue;
          let lat = 0, lng = 0, address = '';
          let imageUrl: string | undefined = act.photo_url ?? act.image_url ?? undefined;
          if (isInvalidPhotoUrl(imageUrl)) imageUrl = undefined;

          try {
            const locContext = opts.location ? `, ${opts.location}` : '';
            const query = act.query_name ? `${act.query_name}${locContext}` : `${name}${locContext}`;
            const place = await api.searchPlace(query);
            if (place) {
              lat = place.latitude ?? 0;
              lng = place.longitude ?? 0;
              address = place.description || place.formattedAddress || '';
              if (!imageUrl && place.photoUrl && !isInvalidPhotoUrl(place.photoUrl)) {
                imageUrl = place.photoUrl;
              }
            }
          } catch { /* ignore */ }

          if (!imageUrl || isInvalidPhotoUrl(imageUrl)) {
            imageUrl = await fetchLivePlacePhoto(name, opts.location, api.landmarkPhoto);
          }

          const transitInfo = act.how_to_reach || (act.travel_to_next ? `${act.travel_to_next.minutes ?? 10} min via ${act.travel_to_next.mode ?? 'transit'}` : '');

          try {
            await dataInsert('trip_plan_places', {
              id: crypto.randomUUID(),
              trip_id: tripId,
              day_id: dayId,
              trip_day_id: dayId,
              name,
              type: act.category ?? act.type ?? 'Attraction',
              time_slot: act.period ?? act.time_slot ?? 'Day',
              arrival_time: act.start ?? act.start_time ?? '09:00 AM',
              latitude: lat,
              longitude: lng,
              image_url: imageUrl || undefined,
              address,
              ai_insight: act.ai_insight ?? '',
              how_to_reach: transitInfo,
              order_index: j,
            });
            places++;
          } catch (e) { errors.push(`trip_plan_places[${i}.${j}]: ${msg(e)}`); }
        }
      }
    }

    // Flutter routes the smart checklist through ChecklistService.addItem,
    // which writes checklist_items (not trip_checklist) and stamps
    // is_auto_generated. user_id is bound server-side from the Cognito subject.
    for (const item of plan?.smart_checklist ?? []) {
      const text = item.item;
      if (!text) continue;
      try {
        await dataInsert('checklist_items', {
          trip_id: tripId,
          item_text: text,
          category: item.category ?? 'General',
          is_checked: false,
          is_auto_generated: false,
        });
        checklist++;
      } catch (e) { errors.push(`checklist_items: ${msg(e)}`); }
    }

    if (opts.tripMetadata) {
      // Flutter parity (create_trip_screen:610-623) writes the JSON blob.
      try {
        await dataUpdate('trips', { metadata: opts.tripMetadata }, { id: tripId });
      } catch (e) { errors.push(`trips.metadata: ${msg(e)}`); }

      // The trips table also exposes these as real columns, which is what the
      // dashboard reads. Writing only the JSON blob left them NULL, so the
      // currency silently fell back to the USD column default.
      const columns: Row = {};
      const m = opts.tripMetadata;
      if (m.trip_type) columns.trip_type = m.trip_type;
      if (m.traveler_count) columns.traveler_count = m.traveler_count;
      if (m.budget_mode) columns.budget_mode = m.budget_mode;
      if (m.visibility_scope) columns.visibility_scope = m.visibility_scope;
      if (m.estimated_cost) columns.estimated_cost = m.estimated_cost;
      if (m.budget_currency) columns.budget_currency = m.budget_currency;
      if (m.cover_image_url) columns.cover_image_url = m.cover_image_url;
      columns.is_date_decided = m.is_date_decided ?? true;
      // Every trip needs a shareable invite code; without one the only way to
      // join is by pasting a raw UUID.
      columns.join_code = generateJoinCode();
      if (Object.keys(columns).length) {
        try {
          await dataUpdate('trips', columns, { id: tripId });
        } catch (e) { errors.push(`trips.columns: ${msg(e)}`); }
      }
    }

    return { days, places, checklist, errors };
  },


  /**
   * Destination autocomplete.
   * Direct Google Places Autocomplete (New) with instant sub-100ms response.
   */
  placesAutocomplete: async (query: string): Promise<PlaceSuggestion[]> => {
    const clean = query.trim();
    if (clean.length < 2) return [];

    const apiKey = env.googleMapsApiKey;
    if (apiKey) {
      try {
        const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
          },
          body: JSON.stringify({ input: clean }),
        });
        if (res.ok) {
          const data = await res.json();
          const suggestions = data.suggestions;
          if (Array.isArray(suggestions)) {
            const results: PlaceSuggestion[] = [];
            for (const s of suggestions) {
              const pred = s?.placePrediction;
              if (pred) {
                const placeId = String(pred.placeId || pred.place || '');
                const text = pred.text?.text || '';
                const structFormat = pred.structuredFormat || {};
                const mainText = structFormat.mainText?.text || text;
                const secondaryText = structFormat.secondaryText?.text || '';
                results.push({
                  placeId,
                  description: text || (mainText + (secondaryText ? `, ${secondaryText}` : '')),
                  mainText: mainText || text,
                });
              }
            }
            if (results.length > 0) return results;
          }
        }
      } catch (err) {
        console.warn('Direct Google Places autocomplete error:', err);
      }
    }

    // Fallback to Backend Proxy
    try {
      const res = await request<{ items?: Row[] }>('POST', 'v1/integrations/maps', {
        body: { operation: 'search', query: clean },
      });
      const items = Array.isArray(res?.items) ? res.items : [];
      return items.map((p) => {
        const display = p.displayName as { text?: string } | undefined;
        return {
          placeId: String(p.id ?? ''),
          description: String(p.formattedAddress ?? display?.text ?? ''),
          mainText: String(display?.text ?? p.formattedAddress ?? ''),
          latitude: (p.location as { latitude?: number } | undefined)?.latitude,
          longitude: (p.location as { longitude?: number } | undefined)?.longitude,
        };
      }).filter((p) => p.description);
    } catch {
      return [];
    }
  },

  /**
   * Look up a single place with exact coordinates, formatted address, and landmark photo.
   * Used to resolve coordinates/address for itinerary activities and map routing.
   */
  searchPlace: async (query: string): Promise<PlaceSuggestion | null> => {
    const clean = query.trim();
    if (!clean) return null;

    // Bias every lookup to the trip city (parsed from the query) so a generic
    // place name resolves to the right city, and reject far-away mismatches.
    const cityHint = cityHintFromQuery(clean);
    const center = cityHint ? await geocodeCityCenter(cityHint) : null;
    const tooFar = (lat?: number, lng?: number): boolean =>
      !!center && typeof lat === 'number' && typeof lng === 'number' &&
      kmBetween(center.lat, center.lng, lat, lng) > PLACE_REJECT_KM;

    // 1. Try Backend Google Maps integration (server-side proxy with server API key)
    try {
      const res = await request<{ items?: any[] }>('POST', 'v1/integrations/maps', {
        body: { operation: 'search', query: clean },
      });
      const items = res?.items;
      if (Array.isArray(items) && items.length > 0) {
        const p = items.find((c) => !tooFar(c.location?.latitude ?? c.latitude, c.location?.longitude ?? c.longitude)) ?? (center ? undefined : items[0]);
        if (p) {
          const lat = p.location?.latitude ?? p.latitude;
          const lng = p.location?.longitude ?? p.longitude;
          if (typeof lat === 'number' && typeof lng === 'number' && (lat !== 0 || lng !== 0) && !tooFar(lat, lng)) {
            return {
              placeId: p.id || p.place_id || '',
              description: p.formattedAddress || p.displayName?.text || p.name || clean,
              mainText: p.displayName?.text || p.name || clean.split(',')[0].trim(),
              latitude: lat,
              longitude: lng,
              formattedAddress: p.formattedAddress || p.address,
              photoUrl: p.photo_url || p.image_url || undefined,
            };
          }
        }
      }
    } catch { /* ignore */ }

    // 2. Try Nominatim (OpenStreetMap) with full query
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(clean)}&format=json&limit=5&addressdetails=1`;
      const nomRes = await fetch(nomUrl, { headers: { 'User-Agent': 'WanderWith-Travel-App/1.0' } });
      if (nomRes.ok) {
        const list = await nomRes.json();
        if (Array.isArray(list) && list.length > 0) {
          const valid = list.find((item: any) => {
            const lat = parseFloat(item.lat);
            const lon = parseFloat(item.lon);
            return !isNaN(lat) && !isNaN(lon) && !tooFar(lat, lon);
          });
          if (valid) {
            return {
              placeId: String(valid.place_id || ''),
              description: valid.display_name || clean,
              mainText: clean.split(',')[0].trim(),
              latitude: parseFloat(valid.lat),
              longitude: parseFloat(valid.lon),
              formattedAddress: valid.display_name,
            };
          }
        }
      }
    } catch { /* ignore */ }

    // 3. Try Nominatim with simplified place name + city
    if (cityHint) {
      const shortName = clean.split(',')[0].replace(/^[0-9]+\.\s*/, '').trim();
      try {
        const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${shortName}, ${cityHint}`)}&format=json&limit=5`;
        const nomRes = await fetch(nomUrl, { headers: { 'User-Agent': 'WanderWith-Travel-App/1.0' } });
        if (nomRes.ok) {
          const list = await nomRes.json();
          if (Array.isArray(list) && list.length > 0) {
            const valid = list.find((item: any) => {
              const lat = parseFloat(item.lat);
              const lon = parseFloat(item.lon);
              return !isNaN(lat) && !isNaN(lon) && !tooFar(lat, lon);
            });
            if (valid) {
              return {
                placeId: String(valid.place_id || ''),
                description: valid.display_name || clean,
                mainText: shortName,
                latitude: parseFloat(valid.lat),
                longitude: parseFloat(valid.lon),
                formattedAddress: valid.display_name,
              };
            }
          }
        }
      } catch { /* ignore */ }
    }

    // 4. Direct Google Geocoding API if key configured
    const apiKey = env.googleMapsApiKey;
    if (apiKey) {
      try {
        const geoRes = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(clean)}&key=${apiKey}`
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (geoData.status === 'OK' && geoData.results?.[0]) {
            const r = geoData.results[0];
            const gLat = r.geometry?.location?.lat;
            const gLng = r.geometry?.location?.lng;
            if (typeof gLat === 'number' && typeof gLng === 'number' && !tooFar(gLat, gLng)) {
              return {
                placeId: r.place_id || '',
                description: r.formatted_address || clean,
                mainText: clean.split(',')[0].trim(),
                latitude: gLat,
                longitude: gLng,
                formattedAddress: r.formatted_address,
              };
            }
          }
        }
      } catch { /* ignore */ }
    }

    // 5. Fallback anchor when building cannot be geocoded: jitter slightly (~300m - 700m)
    // around city center so pins don't overlap into a single dot
    if (center) {
      const hash = clean.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const angle = (hash % 360) * (Math.PI / 180);
      const radiusKm = 0.4 + ((hash % 10) * 0.05); // 400m - 850m
      const latOffset = (radiusKm / 111) * Math.cos(angle);
      const lngOffset = (radiusKm / (111 * Math.cos((center.lat * Math.PI) / 180))) * Math.sin(angle);
      return {
        placeId: '',
        description: cityHint,
        mainText: clean.split(',')[0].trim(),
        latitude: center.lat + latOffset,
        longitude: center.lng + lngOffset,
        formattedAddress: cityHint,
      };
    }

    return null;
  },

  /**
   * First usable landmark photo from Google Places (New), direct with sub-100ms response.
   */
  landmarkPhoto: async (query: string): Promise<string | null> => {
    const clean = query.trim();
    if (!clean) return null;

    const apiKey = env.googleMapsApiKey;
    if (apiKey) {
      try {
        const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'places.id,places.displayName,places.photos',
          },
          body: JSON.stringify({
            textQuery: clean,
            maxResultCount: 5,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const places = data.places;
          const photos: string[] = [];
          if (Array.isArray(places)) {
            for (const place of places) {
              if (Array.isArray(place?.photos)) {
                for (const p of place.photos) {
                  if (p?.name) {
                    const url = `https://places.googleapis.com/v1/${p.name}/media?maxHeightPx=1000&maxWidthPx=1600&key=${apiKey}`;
                    if (!photos.includes(url)) photos.push(url);
                  }
                }
              }
            }
          }
          if (photos.length > 0) {
            cachePhotos(clean, photos);
            return photos[0];
          }
        }
      } catch (err) {
        console.warn('Direct Google Places landmark photo error:', err);
      }
    }

    // Fallback to Backend Proxy
    try {
      const res = await request<{ items?: Row[] }>('POST', 'v1/integrations/maps', {
        body: { operation: 'search', query: clean },
      });
      const photos: string[] = [];
      for (const p of res?.items ?? []) {
        if (Array.isArray(p.photo_urls)) {
          for (const u of p.photo_urls) {
            if (typeof u === 'string' && u && !photos.includes(u)) photos.push(u);
          }
        }
        const url = p.image_url ?? p.photo_url ?? p.photoUrl;
        if (typeof url === 'string' && url && !photos.includes(url)) photos.push(url);
      }
      if (photos.length > 0) {
        cachePhotos(clean, photos);
        return photos[0];
      }
    } catch { /* Swallow lookup failure */ }
    return null;
  },

  spotifyIntegration: (params: Row) => request<Row>('POST', 'v1/integrations/spotify', { body: params }),

  /**
   * Presigned upload. The backend returns an S3 POST policy:
   * `{ objectKey, upload: { url, fields } }`. `size` is required — the policy
   * embeds a content-length-range, so the value must match the real file size.
   */
  presignUpload: (params: { folder: string; file_name: string; content_type: string; size: number }) =>
    request<{ objectKey?: string; upload?: { url: string; fields?: Record<string, string> } }>(
      'POST', 'v1/uploads/presign', { body: params as unknown as Row },
    ),

  /**
   * Upload media and return its object key.
   *
   * Assembles the S3 POST policy form (fields first, file last — S3 requires
   * that order) and relays it through /api/upload, because the bucket has no
   * CORS rule for the web origin.
   */
  uploadMedia: async (file: File | Blob, folder: string, fileName: string): Promise<string> => {
    const contentType = file.type || 'application/octet-stream';
    const pre = await api.presignUpload({
      folder, file_name: fileName, content_type: contentType, size: file.size,
    });
    if (!pre?.upload?.url || !pre.objectKey) {
      throw new ApiError(502, 'presign_failed', 'The backend did not return an upload URL.');
    }

    const form = new FormData();
    for (const [k, v] of Object.entries(pre.upload.fields ?? {})) form.append(k, v);
    form.append('file', file, fileName); // must be the LAST field for S3 POST policies

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'x-upload-url': pre.upload.url },
      body: form,
    });
    if (!res.ok) {
      let detail = '';
      try { detail = ((await res.json()) as { detail?: string }).detail ?? ''; } catch { /* ignore */ }
      throw new ApiError(res.status, 'upload_failed', `Uploading the media failed. ${detail}`.trim());
    }
    return pre.objectKey;
  },

  // ─── Search / Explore ───
  /** There is no /v1/search route — search is composed from table queries. */
  search: async (query: string): Promise<SearchResults> => {
    const q = query.trim();
    const [profiles, posts, trips] = await Promise.all([
      dataQuery({ table: 'profiles', limit: 50 }).catch((): Row[] => []),
      dataQuery({ table: 'posts', limit: 50, orderBy: 'created_at desc' }).catch((): Row[] => []),
      dataQuery({ table: 'trips', limit: 50, where: { visibility: 'public' } }).catch((): Row[] => []),
    ]);
    const needle = q.toLowerCase();
    const match = (...vals: unknown[]) =>
      !needle || vals.some((v) => String(v ?? '').toLowerCase().includes(needle));

    return {
      users: profiles.filter((p) => match(p.username, p.display_name, p.agency_name, p.city)).map(mapProfile),
      posts: posts.filter((p) => match(p.caption, p.location)).map((p) => mapPost(p)),
      trips: trips.filter((t) => match(t.name, t.location)) as unknown as Trip[],
    };
  },

  /**
   * Privacy settings. Flutter parity: AuthService.updatePrivacySettings writes
   * these exact 11 columns to `profiles` via the generic data-update endpoint
   * (NOT PATCH /v1/profile, whose whitelist omits most of them).
   */
  updatePrivacySettings: async (updates: PrivacySettings): Promise<void> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    const data: Row = {};
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined && v !== null) data[k] = v;
    }
    if (!Object.keys(data).length) return;
    await dataUpdate('profiles', data, { id: me });
  },

  /**
   * Permanent account deletion.
   * Flutter parity (AuthService.deleteAccount): log a security alert, delete the
   * `profiles` row — PostgreSQL FK cascade removes posts, comments, likes,
   * stories, notifications, follows and memberships.
   */
  deleteAccount: async (): Promise<void> => {
    const me = await getCurrentUserId();
    if (!me) throw new ApiError(401, 'no_user', 'Authentication required.');
    try {
      await dataInsert('security_alerts', {
        user_id: me,
        title: 'Account Deleted',
        message: 'Account deletion was executed. All user records have been removed.',
        alert_type: 'account_deletion',
        created_at: new Date().toISOString(),
      });
    } catch { /* best-effort; deletion must still proceed */ }
    await dataDelete('profiles', { id: me });
  },

  /**
   * Suggested agencies.
   * Flutter parity: PostService.getSuggestedAgencies — query role='agency'
   * with limit+5, exclude ONLY the current user, then take(limit).
   * Note Flutter does NOT exclude already-followed agencies.
   */
  getSuggestedAgencies: async (limit = 5): Promise<UserProfile[]> => {
    const me = await getCurrentUserId();
    const rows = await dataQuery({ table: 'profiles', where: { role: 'agency' }, limit: limit + 5 });
    return rows
      .map(mapProfile)
      .filter((p) => !me || p.uid !== me)
      .slice(0, limit);
  },

  /**
   * Trending hashtags.
   * Flutter parity: PostService.getTrendingHashtags — read up to 100 posts,
   * tally the `hashtags` arrays, return the top 10 by count.
   */
  getTrendingHashtags: async (): Promise<Array<{ tag: string; count: number }>> => {
    try {
      const rows = await dataQuery({ table: 'posts', limit: 100 });
      const counts = new Map<string, number>();
      for (const r of visiblePostRows(rows)) {
        for (const tag of (Array.isArray(r.hashtags) ? r.hashtags : [])) {
          const t = String(tag).toLowerCase();
          if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
        }
      }
      return [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count }));
    } catch {
      return [];
    }
  },

  /** Discover feed. Flutter parity: getDiscoverFeed — listDiscoverPosts + enrichment. */
  getDiscoverFeed: async (limit = 20): Promise<Post[]> => {
    try {
      const rows = await dataOperation('listDiscoverPosts', { limit });
      return enrichPosts(visiblePostRows(rows));
    } catch {
      return [];
    }
  },

  /**
   * Suggested / Discover Trips.
   * Flutter parity: PostService.getSuggestedTrips — query public trips (excluding own trips).
   */
  getSuggestedTrips: async (limit = 10): Promise<Trip[]> => {
    try {
      const me = await getCurrentUserId();
      const rows = await dataQuery({
        table: 'trips',
        where: { visibility: 'public' },
        orderBy: 'created_at DESC',
        limit: limit + 20,
      });
      return rows
        .map(mapTrip)
        .filter((t) => !me || (t.createdBy !== me && !t.memberIds.includes(me)))
        .slice(0, limit);
    } catch {
      return [];
    }
  },

  /**
   * Search Posts by Hashtag.
   * Flutter parity: PostService.searchPostsByHashtag.
   */
  searchPostsByHashtag: async (hashtag: string, limit = 20): Promise<Post[]> => {
    try {
      const tag = hashtag.replace(/^#/, '').toLowerCase().trim();
      const rows = await dataQuery({ table: 'posts', limit: 100 });
      const matching = rows.filter((r) => {
        const tags = (Array.isArray(r.hashtags) ? r.hashtags : [])
          .map((t) => String(t).replace(/^#/, '').toLowerCase());
        const caption = String(r.caption ?? '').toLowerCase();
        return tags.includes(tag) || caption.includes(`#${tag}`);
      }).slice(0, limit);
      return enrichPosts(visiblePostRows(matching));
    } catch {
      return [];
    }
  },

  /**
   * Search profiles.
   * Flutter parity: PostService.searchUsers — query profiles (limit 100),
   * filter client-side on username/displayName, exclude the current user.
   * The backend already restricts which profiles are returned.
   */
  searchUsers: async (query: string): Promise<UserProfile[]> => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const me = await getCurrentUserId();
    const rows = await dataQuery({ table: 'profiles', select: '*', limit: 100 });
    return rows
      .map(mapProfile)
      .filter((u) => u.uid !== me)
      .filter((u) =>
        (u.username ?? '').toLowerCase().includes(q) ||
        (u.displayName ?? '').toLowerCase().includes(q));
  },

  // ─── Agency packages ───
  /**
   * Agency packages are NOT a separate table.
   * Flutter parity: CreateAgencyPackageScreen calls tripService.createTrip and
   * the agency profile tab renders getUserTrips(agencyUid) as package cards.
   * A "package" is therefore a public trip owned by the agency, tagged with
   * `metadata.is_commercial_package`.
   */
  getAgencyPackages: async (): Promise<AgencyPackage[]> => {
    // getTrips() only returns the REST projection, which omits metadata, so
    // read the rows directly — otherwise every package looks non-commercial.
    const me = await getCurrentUserId();
    const rows = await dataQuery({
      table: 'trips',
      select: '*',
      orderBy: 'created_at DESC',
      limit: 100,
    });
    return rows
      .map(mapTrip)
      .filter((t) => t.createdBy === me || t.adminIds.includes(me ?? ''))
      .map(tripToPackage)
      .filter((p) => p.isCommercial);
  },

  /**
   * Create a package = create a public trip, then persist every commercial
   * attribute through the generic data surface.
   *
   * POST /v1/trips only accepts name/location/dates/visibility, so pricing,
   * batches, inclusions and the brochure have to be written in a second call
   * or they are silently dropped.
   */
  createPackage: async (data: {
    title: string;
    route: string;
    startDate?: string;
    endDate?: string;
    price?: number;
    currency?: string;
    category?: string;
    difficulty?: string;
    durationDays?: number;
    advanceDepositPct?: number;
    coverImageUrl?: string;
    inclusions?: string[];
    exclusions?: string[];
    batches?: Array<{ id?: string; name?: string; startDate: string; endDate: string; seats: number }>;
    brochure?: Record<string, unknown> | null;
    agencyName?: string | null;
  }): Promise<AgencyPackage> => {
    const payload: CreateTripPayload = {
      name: data.title,
      location: data.route,
      visibility: 'public',
    };
    if (data.startDate) payload.start_date = data.startDate;
    if (data.endDate) payload.end_date = data.endDate;

    const trip = await request<Trip>('POST', 'v1/trips', { body: payload as unknown as Row });
    const tripId = trip.id;
    const userId = await getCurrentUserId();

    const batches = (data.batches ?? [])
      .filter((b) => b.startDate)
      .map((b, i) => ({
        id: b.id ?? `batch_${i + 1}`,
        name: b.name ?? `Batch ${i + 1}`,
        start_date: b.startDate,
        end_date: b.endDate || b.startDate,
        total_seats: b.seats,
        available_seats: b.seats,
      }));

    const totalSeats = batches.reduce((sum, b) => sum + (b.total_seats || 0), 0);
    const price = data.price ?? 0;

    const metadata: Row = {
      is_commercial_package: true,
      agency_id: userId,
      agency_name: data.agencyName ?? null,
      package_category: data.category,
      difficulty_level: data.difficulty,
      duration_days: data.durationDays,
      price_per_person: price,
      estimated_cost: price,
      advance_deposit_pct: data.advanceDepositPct ?? 30,
      batches,
      inclusions: data.inclusions ?? [],
      exclusions: data.exclusions ?? [],
      ai_brochure: data.brochure ?? null,
      about: (data.brochure?.tour_overview as string | undefined) ?? null,
      trip_type: data.category,
      traveler_count: totalSeats,
      budget_mode: 'per_person',
      visibility_scope: 'public',
    };

    const columns: Row = {
      metadata,
      is_date_decided: true,
      budget_currency: data.currency ?? 'INR',
      estimated_cost: price,
      trip_type: data.category,
      traveler_count: totalSeats,
      budget_mode: 'per_person',
      visibility_scope: 'public',
      join_code: generateJoinCode(),
    };
    if (data.coverImageUrl) columns.cover_image_url = data.coverImageUrl;

    try {
      await dataUpdate('trips', columns, { id: tripId });
    } catch {
      // The trip exists; a failed enrichment must not lose it.
    }

    const row = await api.getTripRow(tripId);
    return tripToPackage(row ? mapTrip(row) : trip);
  },

  getPackage: async (id: string): Promise<AgencyPackage | null> => {
    try {
      // Read the row (not the REST projection) so metadata survives.
      const row = await api.getTripRow(id);
      if (row) return tripToPackage(mapTrip(row));
      const trip = await request<Trip>('GET', `v1/trips/${id}`);
      return trip ? tripToPackage(trip) : null;
    } catch {
      return null;
    }
  },
  deletePackage: (id: string) => request<void>('DELETE', `v1/trips/${id}`),

  // ─── Generic escape hatches ───
  dataQuery,
  dataOperation,
  dataInsert,
  dataUpdate,
  dataDelete,
  dataUpsert,
};

// ─── Type Definitions (mirrors Flutter models) ───

export interface UserProfile {
  uid: string;
  username?: string;
  email?: string;
  displayName?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  bio?: string;
  role: 'traveler' | 'agency';
  city?: string;
  country?: string;
  interests: string[];
  isPrivate: boolean;
  followersCount: number;
  followingCount: number;
  tripsCount: number;
  onboardingCompleted: boolean;
  // Agency fields
  agencyName?: string;
  isVerified?: boolean;
  specializations?: string[];
}

export interface Trip {
  id: string;
  name: string;
  location: string;
  startDate?: string;
  endDate?: string;
  isDateDecided: boolean;
  createdBy: string;
  memberIds: string[];
  adminIds: string[];
  budgetCurrency: string;
  coverImageUrl?: string;
  visibility: 'public' | 'private';
  joinCode?: string;
  metadata?: Record<string, unknown>;
  status?: string;
  estimatedCost?: number;
}

export interface TripDay {
  id: string;
  tripId: string;
  dayNumber: number;
  date?: string;
  summary?: string;
  places: TripPlace[];
}

export interface TripPlace {
  id: string;
  name: string;
  type?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  arrivalTime?: string;
  description?: string;
  rating?: number;
  aiInsight?: string;
  estimatedCost?: number;
}

export interface ChatMessage {
  id: string;
  tripId: string;
  senderId: string;
  senderName?: string;
  type: string;
  content: string;
  replyToId?: string;
  isPinned: boolean;
  createdAt: string;
  reactions?: Array<{ userId: string; reaction: string }>;
}

export interface TripExpense {
  id: string;
  tripId: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  paidBy: string;
  splitType: string;
  createdAt: string;
  receiptUrl?: string;
  notes?: string;
}

export interface TripPoll {
  id: string;
  tripId: string;
  question: string;
  createdBy: string;
  endsAt?: string;
  isAnonymous: boolean;
  allowMultiple: boolean;
  isPinned: boolean;
  createdAt: string;
  options: Array<{ id: string; optionText: string }>;
  votes: Array<{ optionId: string; userId: string }>;
}

export interface GalleryPhoto {
  id: string;
  tripId: string;
  imageUrl: string;
  caption?: string;
  uploadedBy: string;
  createdAt: string;
}

export interface TripLink {
  id: string;
  tripId: string;
  title: string;
  url: string;
  category?: string;
  previewImage?: string;
  addedBy: string;
  isPinned: boolean;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  tripId: string;
  itemText: string;
  isChecked: boolean;
  category: string;
  assignedTo?: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  imageUrl?: string;
  imageUrls?: string[];
  caption?: string;
  location?: string;
  visibility: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isSaved: boolean;
  author?: UserProfile;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
  author?: UserProfile;
}

export interface StoryGroup {
  userId: string;
  username: string;
  avatarUrl?: string;
  stories: Array<{
    id: string;
    mediaUrl: string;
    mediaType: string;
    caption?: string;
    createdAt: string;
  }>;
  hasUnseen: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface SearchResults {
  users: UserProfile[];
  trips: Trip[];
  posts: Post[];
}

export interface AgencyPackage {
  id: string;
  title: string;
  route?: string;
  category?: string;
  difficulty?: string;
  duration?: string;
  price?: number;
  currency?: string;
  coverImageUrl?: string;
  advanceDepositPct?: number;
  inclusions?: string[];
  exclusions?: string[];
  brochure?: Record<string, unknown>;
  batches?: Array<{
    id?: string;
    name?: string;
    startDate: string;
    endDate: string;
    seats: number;
    booked: number;
  }>;
  isPublic: boolean;
  /** True only for published commercial tours (metadata.is_commercial_package). */
  isCommercial?: boolean;
  createdAt: string;
}

/**
 * POST /v1/trips accepts ONLY these snake_case fields.
 * Any additional field makes the API reject the request with
 * 400 "The request contains unsupported fields."
 */
export interface CreateTripPayload {
  name: string;
  location: string;
  visibility: 'public' | 'private';
  start_date?: string;
  end_date?: string;
}

export interface TripMetadata {
  summary?: string;
  best_time_to_visit?: string;
  best_time_weather_emoji?: string;
  crowd_level?: string;
  avg_temp_range?: string;
  visa_required?: string;
  currency_code?: string;
  currency_name?: string;
  timezone?: string;
  language?: string;
  emergency_number?: string;
  local_transport_tips?: string;
  sim_connectivity_info?: string;
  safety_tips?: string;
  local_customs?: string;
  local_food_recommendations?: string | string[];
  top_attractions?: string[];
  weather_data?: Record<string, unknown>;
  raw_ai_response?: Record<string, unknown>;
  pinned_announcement?: string | null;
}

export interface TripInternationalInfo {
  visa_summary?: string;
  power_plug_type?: string;
  currency_advice?: string;
  sim_and_connectivity?: string;
  emergency_numbers?: string;
  safety_advisory?: string;
  embassy_contact?: string;
  key_phrases?: Array<{ phrase: string; translation: string }>;
}

export interface JoinRequest {
  id: string;
  trip_id: string;
  user_id: string;
  full_name?: string;
  email?: string;
  phone?: string;
  status?: string;
  created_at: string;
}

export interface ChatReaction {
  id: string;
  tripId: string;
  messageId: string;
  userId: string;
  reaction: string;
  createdAt: string;
}
