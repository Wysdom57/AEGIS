/**
 * AEGIS Tactical Geolocation & City Resolution Service
 * Uses HTML5 Geolocation API + OpenStreetMap Nominatim reverse geocoding
 * to automatically detect and cache the user's current city for tasks and calendar events.
 */

const GEOLOCATION_CACHE_KEY = 'aegis_user_current_city_cache';
const GEOLOCATION_TIMESTAMP_KEY = 'aegis_user_city_timestamp';
const CACHE_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

export interface GeoCityResult {
  city: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  fromCache?: boolean;
}

/**
 * Attempts to retrieve the user's current city using Geolocation API
 */
export async function getCurrentUserCity(): Promise<string | undefined> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.geolocation) {
    return getCachedCity();
  }

  // Check cache first to avoid unnecessary prompts / rate limits
  const cached = getCachedCity();
  if (cached) {
    return cached;
  }

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve(getCachedCity());
    }, 6000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(timeout);
        try {
          const { latitude, longitude } = position.coords;
          const city = await fetchCityFromCoords(latitude, longitude);
          if (city) {
            saveCityToCache(city);
            resolve(city);
          } else {
            resolve(getCachedCity() || `${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E`);
          }
        } catch (error) {
          console.warn('AEGIS Geolocation reverse geocoding error:', error);
          resolve(getCachedCity());
        }
      },
      (error) => {
        clearTimeout(timeout);
        console.warn('AEGIS Geolocation access denied or unavailable:', error.message);
        resolve(getCachedCity());
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 1000 * 60 * 30, // 30 minutes position cache
      }
    );
  });
}

/**
 * Automatically sets the location field for a new task or calendar event
 * if the provided location string is empty or undefined.
 */
export async function autoSetLocationIfEmpty(
  currentLocation?: string
): Promise<string | undefined> {
  if (currentLocation && currentLocation.trim().length > 0) {
    return currentLocation.trim();
  }
  const city = await getCurrentUserCity();
  return city || undefined;
}

/**
 * Gets cached city string from localStorage if valid
 */
export function getCachedCity(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const cachedCity = localStorage.getItem(GEOLOCATION_CACHE_KEY);
    const timeStr = localStorage.getItem(GEOLOCATION_TIMESTAMP_KEY);
    if (!cachedCity || !timeStr) return undefined;

    const timestamp = parseInt(timeStr, 10);
    if (Date.now() - timestamp < CACHE_TTL_MS) {
      return cachedCity;
    }
  } catch (e) {
    // ignore storage errors
  }
  return undefined;
}

/**
 * Saves resolved city to localStorage cache
 */
export function saveCityToCache(city: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GEOLOCATION_CACHE_KEY, city);
    localStorage.setItem(GEOLOCATION_TIMESTAMP_KEY, Date.now().toString());
  } catch (e) {
    // ignore
  }
}

/**
 * Reverse geocodes coordinates to a clean city/region string via Nominatim
 */
async function fetchCityFromCoords(lat: number, lon: number): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&zoom=10&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'AEGIS-AI-Assistant/1.0',
        },
      }
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    const address = data.address;
    if (!address) return undefined;

    const cityName =
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      address.state_district ||
      address.state;
    const countryName = address.country_code ? address.country_code.toUpperCase() : address.country;

    if (cityName && countryName) {
      return `${cityName}, ${countryName}`;
    } else if (cityName) {
      return cityName;
    }
  } catch (error) {
    console.warn('AEGIS reverse geocoding request failed:', error);
  }
  return undefined;
}
