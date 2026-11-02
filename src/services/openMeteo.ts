import type {
  ApiResult,
  CityLocation,
  CurrentWeather,
  WeatherUnits,
} from "../types";

const GEOCODING_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_ENDPOINT = "https://api.open-meteo.com/v1/forecast";
const REQUEST_TIMEOUT_MS = 10_000;

const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "is_day",
  "relative_humidity_2m",
  "wind_speed_10m",
  "wind_direction_10m",
  "precipitation_probability",
  "weather_code",
].join(",");

const DEFAULT_UNITS: WeatherUnits = {
  temperature: "°C",
  humidity: "%",
  windSpeed: "km/h",
  windDirection: "°",
  precipitationProbability: "%",
};

const LOCAL_TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function resolveUnit(
  source: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const unit = source[key];
  return isNonEmptyString(unit) ? unit : fallback;
}

async function requestJson(
  url: URL,
  signal?: AbortSignal,
): Promise<ApiResult<unknown>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const abortRequest = () => controller.abort();

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", abortRequest, { once: true });
    }
  }

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      return { ok: false, reason: "network" };
    }

    return { ok: true, data: await response.json() };
  } catch {
    return { ok: false, reason: "network" };
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortRequest);
  }
}

export async function geocodeCity(
  name?: string,
  signal?: AbortSignal,
): Promise<ApiResult<CityLocation>> {
  const query = typeof name === "string" ? name.trim() : "";

  if (query === "") {
    return { ok: false, reason: "not_found" };
  }

  const url = new URL(GEOCODING_ENDPOINT);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "pt");
  url.searchParams.set("format", "json");

  const response = await requestJson(url, signal);

  if (!response.ok) {
    return response;
  }

  const payload = response.data;

  if (
    !isRecord(payload) ||
    !Array.isArray(payload.results) ||
    payload.results.length === 0
  ) {
    return { ok: false, reason: "not_found" };
  }

  const firstResult: unknown = payload.results[0];

  if (!isRecord(firstResult)) {
    return { ok: false, reason: "not_found" };
  }

  const cityName = firstResult.name;
  const latitude = firstResult.latitude;
  const longitude = firstResult.longitude;
  const timezone = firstResult.timezone;
  const countryCode = firstResult.country_code;

  if (
    !isNonEmptyString(cityName) ||
    !isFiniteNumber(latitude) ||
    !isFiniteNumber(longitude) ||
    !isNonEmptyString(timezone) ||
    !isNonEmptyString(countryCode)
  ) {
    return { ok: false, reason: "not_found" };
  }

  return {
    ok: true,
    data: {
      name: cityName,
      latitude,
      longitude,
      timezone,
      countryCode,
    },
  };
}

export async function fetchCurrentWeather(
  latitude?: number,
  longitude?: number,
  timezone?: string,
  signal?: AbortSignal,
): Promise<ApiResult<CurrentWeather>> {
  const locationTimezone =
    typeof timezone === "string" ? timezone.trim() : "";

  if (
    !isFiniteNumber(latitude) ||
    !isFiniteNumber(longitude) ||
    locationTimezone === ""
  ) {
    return { ok: false, reason: "not_found" };
  }

  const url = new URL(FORECAST_ENDPOINT);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("timezone", locationTimezone);
  url.searchParams.set("current", CURRENT_FIELDS);

  const response = await requestJson(url, signal);

  if (!response.ok) {
    return response;
  }

  const payload = response.data;

  if (!isRecord(payload) || !isRecord(payload.current)) {
    return { ok: false, reason: "not_found" };
  }

  const current = payload.current;
  const temperature = current.temperature_2m;
  const apparentTemperature = current.apparent_temperature;
  const isDay = current.is_day;
  const humidity = current.relative_humidity_2m;
  const windSpeed = current.wind_speed_10m;
  const windDirection = current.wind_direction_10m;
  const precipitationProbability = current.precipitation_probability;
  const weatherCode = current.weather_code;
  const time = current.time;

  if (
    !isFiniteNumber(temperature) ||
    !isFiniteNumber(apparentTemperature) ||
    !isFiniteNumber(isDay) ||
    !isFiniteNumber(humidity) ||
    !isFiniteNumber(windSpeed) ||
    !isFiniteNumber(windDirection) ||
    !isFiniteNumber(precipitationProbability) ||
    !isFiniteNumber(weatherCode)
  ) {
    return { ok: false, reason: "not_found" };
  }

  const currentUnits = isRecord(payload.current_units)
    ? payload.current_units
    : {};

  const units: WeatherUnits = {
    temperature: resolveUnit(
      currentUnits,
      "temperature_2m",
      DEFAULT_UNITS.temperature,
    ),
    humidity: resolveUnit(
      currentUnits,
      "relative_humidity_2m",
      DEFAULT_UNITS.humidity,
    ),
    windSpeed: resolveUnit(
      currentUnits,
      "wind_speed_10m",
      DEFAULT_UNITS.windSpeed,
    ),
    windDirection: resolveUnit(
      currentUnits,
      "wind_direction_10m",
      DEFAULT_UNITS.windDirection,
    ),
    precipitationProbability: resolveUnit(
      currentUnits,
      "precipitation_probability",
      DEFAULT_UNITS.precipitationProbability,
    ),
  };

  return {
    ok: true,
    data: {
      temperature,
      apparentTemperature,
      isDay: isDay === 1,
      humidity,
      windSpeed,
      windDirection,
      precipitationProbability,
      weatherCode,
      time:
        typeof time === "string" && LOCAL_TIME_PATTERN.test(time) ? time : "",
      units,
    },
  };
}
