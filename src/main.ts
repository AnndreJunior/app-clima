import "./style.css";
import type { SearchResult } from "./types";
import { fetchCurrentWeather, geocodeCity } from "./services/openMeteo";

export async function searchWeather(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const normalizedQuery = query.trim();

  if (normalizedQuery === "") {
    return { ok: false, reason: "not_found" };
  }

  const location = await geocodeCity(normalizedQuery, signal);

  if (!location.ok) {
    return location;
  }

  const weather = await fetchCurrentWeather(
    location.data.latitude,
    location.data.longitude,
    location.data.timezone,
    signal,
  );

  if (!weather.ok) {
    return weather;
  }

  return { ok: true, city: location.data, weather: weather.data };
}
