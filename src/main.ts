import "./style.css";
import type { AppState, SearchResult } from "./types";
import { fetchCurrentWeather, geocodeCity } from "./services/openMeteo";
import {
  createAppShell,
  renderState,
  showEmptyQueryMessage,
} from "./ui/render";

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

function toAppState(query: string, result: SearchResult): AppState {
  if (result.ok) {
    return {
      status: "success",
      query,
      city: result.city,
      weather: result.weather,
    };
  }

  return result.reason === "network"
    ? { status: "error", query }
    : { status: "not_found", query };
}

function bootstrap(): void {
  const root = document.querySelector<HTMLElement>("#app");

  if (!root) {
    return;
  }

  const elements = createAppShell(root);
  const handlers = {
    onRetry: (): void => {
      void runSearch(elements.input.value, false);
    },
  };

  let activeController: AbortController | null = null;
  let requestSequence = 0;

  async function runSearch(
    query: string,
    focusInput: boolean,
  ): Promise<void> {
    const normalizedQuery = query.trim();

    if (normalizedQuery === "") {
      renderState(elements, { status: "empty" }, handlers);
      showEmptyQueryMessage(elements);
      elements.input.focus();
      return;
    }

    activeController?.abort();

    const controller = new AbortController();
    activeController = controller;
    const requestId = ++requestSequence;

    renderState(
      elements,
      { status: "loading", query: normalizedQuery },
      handlers,
    );

    let result: SearchResult;

    try {
      result = await searchWeather(normalizedQuery, controller.signal);
    } catch {
      result = { ok: false, reason: "network" };
    }

    if (requestId !== requestSequence || controller.signal.aborted) {
      return;
    }

    if (activeController === controller) {
      activeController = null;
    }

    renderState(elements, toAppState(normalizedQuery, result), handlers);

    if (focusInput) {
      elements.input.focus();
    }
  }

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    void runSearch(elements.input.value, true);
  });

  renderState(elements, { status: "empty" }, handlers);
}

bootstrap();
