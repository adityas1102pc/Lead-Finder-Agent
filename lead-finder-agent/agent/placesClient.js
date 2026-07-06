// agent/placesClient.js

/**
 * ============================================================================
 * Google Places Client (Production Ready)
 * ============================================================================
 *
 * Features
 * --------
 * ✔ Text Search
 * ✔ Nearby Search
 * ✔ Place Details
 * ✔ Retry with Exponential Backoff
 * ✔ Timeout
 * ✔ Response Cache
 * ✔ Duplicate Removal
 * ✔ Normalize Responses
 * ============================================================================
 */

const BASE_URL = "https://places.googleapis.com/v1";

const TEXT_SEARCH_URL = `${BASE_URL}/places:searchText`;
const NEARBY_SEARCH_URL = `${BASE_URL}/places:searchNearby`;

const REQUEST_TIMEOUT = 10000;
const MAX_RETRIES = 3;
const CACHE_TTL = 1000 * 60 * 10; // 10 minutes

/**
 * ============================================================================
 * In-Memory Cache
 * ============================================================================
 */

const cache = new Map();

/**
 * ============================================================================
 * Google Field Mask
 * ============================================================================
 */

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.shortFormattedAddress",
  "places.location",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.businessStatus",
  "places.primaryType",
  "places.primaryTypeDisplayName",
  "places.types",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.regularOpeningHours",
  "places.currentOpeningHours",
  "places.utcOffsetMinutes"
].join(",");

/**
 * ============================================================================
 * Utilities
 * ============================================================================
 */

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getApiKey() {
  const key = process.env.GOOGLE_PLACES_API_KEY;

  if (!key || key === "your_api_key_here") {
    const err = new Error(
      "Missing GOOGLE_PLACES_API_KEY inside .env"
    );

    err.code = "NO_API_KEY";

    throw err;
  }

  return key;
}

function buildHeaders() {
  return {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": getApiKey(),
    "X-Goog-FieldMask": FIELD_MASK
  };
}

function getCacheKey(type, body) {
  return JSON.stringify({
    type,
    body
  });
}

function getCached(key) {
  const item = cache.get(key);

  if (!item) return null;

  if (Date.now() > item.expire) {
    cache.delete(key);
    return null;
  }

  return item.data;
}

function setCache(key, data) {
  cache.set(key, {
    data,
    expire: Date.now() + CACHE_TTL
  });
}

function clearCache() {
  cache.clear();
}

function cacheSize() {
  return cache.size;
}

/**
 * ============================================================================
 * Network Layer
 * ============================================================================
 */

async function fetchWithRetry(url, options = {}, retry = 0) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (
      [429, 500, 502, 503, 504].includes(response.status) &&
      retry < MAX_RETRIES
    ) {
      const delay = Math.pow(2, retry) * 1000;

      console.log(
        `Retry ${retry + 1}/${MAX_RETRIES} after ${delay} ms`
      );

      await sleep(delay);

      return fetchWithRetry(url, options, retry + 1);
    }

    if (!response.ok) {
      const body = await response.text().catch(() => "");

      const err = new Error(
        `Google Places API Error (${response.status})\n${body}`
      );

      err.status = response.status;
      err.code = "GOOGLE_API_ERROR";

      throw err;
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeout);

    if (
      error.name === "AbortError" &&
      retry < MAX_RETRIES
    ) {
      const delay = Math.pow(2, retry) * 1000;

      await sleep(delay);

      return fetchWithRetry(url, options, retry + 1);
    }

    throw error;
  }
}/**
 * ============================================================================
 * Text Search
 * ============================================================================
 */

async function searchPlaces(query, maxResults = 20) {
  if (!query || typeof query !== "string") {
    throw new Error("Search query is required.");
  }

  maxResults = Math.min(Math.max(maxResults, 1), 20);

  const body = {
    textQuery: query,
    maxResultCount: maxResults,
  };

  const cacheKey = getCacheKey("text-search", body);
  const cached = getCached(cacheKey);

  if (cached) {
    console.log("Serving Google Places from cache...");
    return cached;
  }

  const data = await fetchWithRetry(TEXT_SEARCH_URL, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });

  const places = data.places || [];

  setCache(cacheKey, places);

  return places;
}

/**
 * ============================================================================
 * Nearby Search
 * ============================================================================
 */

async function nearbySearch({
  latitude,
  longitude,
  radius = 5000,
  maxResults = 20,
  includedTypes = [],
}) {
  if (latitude == null || longitude == null) {
    throw new Error("Latitude and Longitude are required.");
  }

  radius = Math.min(Math.max(radius, 1), 50000);
  maxResults = Math.min(Math.max(maxResults, 1), 20);

  const body = {
    includedTypes,
    maxResultCount: maxResults,
    locationRestriction: {
      circle: {
        center: {
          latitude,
          longitude,
        },
        radius,
      },
    },
  };

  const cacheKey = getCacheKey("nearby-search", body);
  const cached = getCached(cacheKey);

  if (cached) {
    console.log("Serving Nearby Search from cache...");
    return cached;
  }

  const data = await fetchWithRetry(NEARBY_SEARCH_URL, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });

  const places = data.places || [];

  setCache(cacheKey, places);

  return places;
}

/**
 * ============================================================================
 * Place Details
 * ============================================================================
 */

async function getPlaceDetails(placeId) {
  if (!placeId) {
    throw new Error("Place ID is required.");
  }

  const cacheKey = getCacheKey("place-details", { placeId });
  const cached = getCached(cacheKey);

  if (cached) {
    return cached;
  }

  const url = `${BASE_URL}/places/${placeId}`;

  const data = await fetchWithRetry(url, {
    method: "GET",
    headers: {
      "X-Goog-Api-Key": getApiKey(),
      "X-Goog-FieldMask": FIELD_MASK.replaceAll("places.", ""),
    },
  });

  setCache(cacheKey, data);

  return data;
}

/**
 * ============================================================================
 * Remove Duplicate Places
 * ============================================================================
 */

function removeDuplicates(places = []) {
  const seen = new Set();

  return places.filter((place) => {
    const id = place.id || place.placeId;

    if (!id || seen.has(id)) {
      return false;
    }

    seen.add(id);
    return true;
  });
}

/**
 * ============================================================================
 * Normalize Single Place
 * ============================================================================
 */

function normalizePlace(place = {}) {
  return {
    placeId: place.id || "",

    name:
      place.displayName?.text ||
      "Unknown Business",

    category:
      place.primaryTypeDisplayName?.text ||
      place.primaryType ||
      "Business",

    address:
      place.formattedAddress ||
      place.shortFormattedAddress ||
      "",

    latitude:
      place.location?.latitude ?? null,

    longitude:
      place.location?.longitude ?? null,

    phone:
      place.internationalPhoneNumber ||
      place.nationalPhoneNumber ||
      "",

    website:
      place.websiteUri || null,

    googleMaps:
      place.googleMapsUri || null,

    rating:
      typeof place.rating === "number"
        ? place.rating
        : null,

    reviewCount:
      place.userRatingCount || 0,

    priceLevel:
      place.priceLevel || null,

    businessStatus:
      place.businessStatus || null,

    openingHours:
      place.currentOpeningHours ||
      place.regularOpeningHours ||
      null,

    types:
      place.types || [],
  };
}

/**
 * ============================================================================
 * Normalize Multiple Places
 * ============================================================================
 */

function normalizePlaces(places = []) {
  return removeDuplicates(places).map(normalizePlace);
}

/**
 * ============================================================================
 * Exports
 * ============================================================================
 */

module.exports = {
  searchPlaces,
  nearbySearch,
  getPlaceDetails,
  normalizePlace,
  normalizePlaces,
  removeDuplicates,
  clearCache,
  cacheSize,
};