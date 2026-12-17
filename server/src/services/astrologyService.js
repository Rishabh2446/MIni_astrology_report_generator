const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const reportCache = new Map();

export class AstrologyServiceError extends Error {
  constructor(status, code, message, diagnostic = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.diagnostic = diagnostic;
  }
}

function apiBaseUrl() {
  return process.env.FREE_ASTROLOGY_API_BASE_URL || 'https://json.freeastrologyapi.com';
}

function apiKey() {
  return process.env.FREE_ASTROLOGY_API_KEY;
}

function safeUpstreamMessage(data) {
  const message = data?.message || data?.error || data?.status || '';
  return typeof message === 'string' ? message.slice(0, 180) : '';
}

async function postAstrologyApi(path, payload) {
  if (!apiKey()) {
    throw new AstrologyServiceError(
      503,
      'ASTROLOGY_API_KEY_MISSING',
      'The astrology API key is not configured. Add FREE_ASTROLOGY_API_KEY to server/.env and restart the server.'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let response;
  let text;

  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey()
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    text = await response.text();
  } catch (error) {
    throw new AstrologyServiceError(
      503,
      error.name === 'AbortError' ? 'ASTROLOGY_API_TIMEOUT' : 'ASTROLOGY_API_UNREACHABLE',
      error.name === 'AbortError'
        ? 'The astrology service took too long to respond. Please try again.'
        : 'The astrology service could not be reached. Check your network connection and try again.',
      { endpoint: path }
    );
  } finally {
    clearTimeout(timeout);
  }

  let data = null;
  try {
    data = JSON.parse(text);
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const upstreamMessage = safeUpstreamMessage(data);
    const code = response.status === 429 ? 'ASTROLOGY_API_RATE_LIMITED' : response.status === 401 || response.status === 403 ? 'ASTROLOGY_API_KEY_INVALID' : 'ASTROLOGY_API_ERROR';
    const status = response.status === 429 ? 429 : response.status === 401 || response.status === 403 ? 503 : 502;
    const message =
      code === 'ASTROLOGY_API_RATE_LIMITED'
        ? 'The astrology service rate limit was reached. Please wait and try again.'
        : code === 'ASTROLOGY_API_KEY_INVALID'
          ? 'The configured astrology API key was rejected. Check FREE_ASTROLOGY_API_KEY in server/.env.'
          : 'The astrology service returned an error. Please try again later.';

    throw new AstrologyServiceError(status, code, message, { endpoint: path, upstreamStatus: response.status, upstreamMessage });
  }

  if (data === null) {
    throw new AstrologyServiceError(502, 'ASTROLOGY_API_INVALID_RESPONSE', 'The astrology service returned an unreadable response.', { endpoint: path });
  }

  return data;
}

function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function selectBestLocation(results, inputPlace) {
  const inputParts = normalizeText(inputPlace).split(' ').filter(Boolean);
  const inputCity = normalizeText(inputPlace.split(',')[0] || inputPlace);

  return [...results].sort((a, b) => scoreLocation(b, inputParts, inputCity) - scoreLocation(a, inputParts, inputCity))[0];
}

function scoreLocation(candidate, inputParts, inputCity) {
  const completeName = normalizeText(candidate.complete_name || '');
  const locationName = normalizeText(candidate.location_name || '');
  let score = 0;

  if (locationName === inputCity) score += 5;
  if (completeName.includes(inputCity)) score += 3;
  for (const part of inputParts) {
    if (part.length > 2 && completeName.includes(part)) score += 1;
  }

  return score;
}

function validateCoordinates(location) {
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new AstrologyServiceError(502, 'ASTROLOGY_API_INVALID_LOCATION', 'The astrology service returned invalid coordinates for this place.');
  }

  return { latitude, longitude };
}

async function resolveTimezone(location, year, month, date, hours, minutes) {
  try {
    const data = await postAstrologyApi('/timezone-with-dst', {
      timezone: location.timezone,
      year,
      month,
      day: date,
      hour: hours,
      minute: minutes
    });
    const offset = data?.timezone_with_dst?.timezone_offset_hours;

    if (data?.statusCode === 200 && Number.isFinite(offset)) {
      return {
        offset,
        offsetText: data.timezone_with_dst.timezone_offset_str,
        isDst: data.timezone_with_dst.is_dst,
        source: 'timezone-api',
        warning: null
      };
    }

    throw new Error('Unexpected timezone response');
  } catch (error) {
    if (Number.isFinite(Number(location.timezone_offset))) {
      return {
        offset: Number(location.timezone_offset),
        offsetText: null,
        isDst: null,
        source: 'geo-fallback',
        warning: 'Precise historical timezone lookup was unavailable, so the location fallback offset was used.'
      };
    }

    throw new AstrologyServiceError(502, 'TIMEZONE_LOOKUP_FAILED', 'Unable to determine the birth-place timezone.');
  }
}

function booleanRetro(value) {
  return String(value).toLowerCase() === 'true';
}

function normalizePlanets(output) {
  const preferredOrder = ['Ascendant', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

  return Object.entries(output)
    .map(([key, planet]) => ({
      key,
      planet: planet.localized_name || key,
      zodiacSign: planet.zodiac_sign_name || 'Unknown',
      zodiacSignLord: planet.zodiac_sign_lord || null,
      degreeWithinSign: Number.isFinite(Number(planet.normDegree)) ? Number(planet.normDegree) : null,
      degreeText:
        Number.isFinite(Number(planet.degrees)) && Number.isFinite(Number(planet.minutes))
          ? `${planet.degrees}° ${planet.minutes}'`
          : null,
      house: Number.isFinite(Number(planet.house_number)) ? Number(planet.house_number) : null,
      nakshatra: planet.nakshatra_name || null,
      nakshatraPada: Number.isFinite(Number(planet.nakshatra_pada)) ? Number(planet.nakshatra_pada) : null,
      nakshatraLord: planet.nakshatra_vimsottari_lord || null,
      retrograde: booleanRetro(planet.isRetro)
    }))
    .sort((a, b) => {
      const aIndex = preferredOrder.indexOf(a.key);
      const bIndex = preferredOrder.indexOf(b.key);
      return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex) || a.planet.localeCompare(b.planet);
    });
}

function buildSummary(planets) {
  const ascendant = planets.find((planet) => planet.key === 'Ascendant');
  const sun = planets.find((planet) => planet.key === 'Sun');
  const moon = planets.find((planet) => planet.key === 'Moon');

  return {
    ascendantSign: ascendant?.zodiacSign || 'Unavailable',
    sunSign: sun?.zodiacSign || 'Unavailable',
    moonSign: moon?.zodiacSign || 'Unavailable',
    moonNakshatra: moon?.nakshatra || 'Unavailable'
  };
}

function splitBirthDetails(birthDetails) {
  const [year, month, date] = birthDetails.dateOfBirth.split('-').map(Number);
  const [hours, minutes] = birthDetails.timeOfBirth.split(':').map(Number);
  return { year, month, date, hours, minutes };
}

function cacheKey(userId, birthDetails) {
  return `${userId}:${birthDetails.fullName}:${birthDetails.dateOfBirth}:${birthDetails.timeOfBirth}:${birthDetails.placeOfBirth}`;
}

export async function generateAstrologyReport(userId, birthDetails) {
  const key = cacheKey(userId, birthDetails);
  const cached = reportCache.get(key);

  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.report, cached: true };
  }

  const { year, month, date, hours, minutes } = splitBirthDetails(birthDetails);
  const cityOnlyQuery = birthDetails.placeOfBirth.split(',')[0].trim();
  const geoQueries = [...new Set([cityOnlyQuery, birthDetails.placeOfBirth].filter(Boolean))];
  let geoResults = null;

  for (const query of geoQueries) {
    const result = await postAstrologyApi('/geo-details', { location: query });
    if (Array.isArray(result) && result.length > 0) {
      geoResults = result;
      break;
    }
  }

  if (!geoResults) {
    throw new AstrologyServiceError(
      422,
      'BIRTH_PLACE_NOT_FOUND',
      'We could not find coordinates for that place of birth. Try a nearby city in the format “City, Country”.'
    );
  }

  const selectedLocation = selectBestLocation(geoResults, birthDetails.placeOfBirth);
  const { latitude, longitude } = validateCoordinates(selectedLocation);
  const timezone = await resolveTimezone(selectedLocation, year, month, date, hours, minutes);
  const apiPayload = {
    year,
    month,
    date,
    hours,
    minutes,
    seconds: 0,
    latitude,
    longitude,
    timezone: timezone.offset,
    config: {
      observation_point: 'topocentric',
      ayanamsha: 'lahiri',
      language: 'en'
    }
  };
  const planetsResponse = await postAstrologyApi('/planets/extended', apiPayload);

  if (planetsResponse?.statusCode !== 200 || !planetsResponse.output || typeof planetsResponse.output !== 'object' || Array.isArray(planetsResponse.output)) {
    throw new AstrologyServiceError(502, 'ASTROLOGY_API_UNEXPECTED_RESPONSE', 'The astrology service returned an unexpected report format.');
  }

  const planets = normalizePlanets(planetsResponse.output);
  const report = {
    generatedAt: new Date().toISOString(),
    cached: false,
    input: {
      fullName: birthDetails.fullName,
      dateOfBirth: birthDetails.dateOfBirth,
      timeOfBirth: birthDetails.timeOfBirth,
      placeOfBirth: birthDetails.placeOfBirth
    },
    location: {
      resolvedName: selectedLocation.complete_name || selectedLocation.location_name || birthDetails.placeOfBirth,
      latitude,
      longitude,
      timezone: selectedLocation.timezone || 'Unknown',
      timezoneOffsetHours: timezone.offset,
      timezoneOffsetText: timezone.offsetText,
      isDst: timezone.isDst,
      timezoneSource: timezone.source,
      timezoneWarning: timezone.warning
    },
    summary: buildSummary(planets),
    planets
  };

  if (reportCache.size > 100) {
    reportCache.clear();
  }
  reportCache.set(key, { report, expiresAt: Date.now() + CACHE_TTL_MS });

  return report;
}
