import {
  formatDayPeriod,
  formatLocalDate,
  formatPercentage,
  formatTemperature,
  formatWindDirection,
  formatWindSpeed,
  getCountryFlagPath,
} from "../services/formatters";
import { getWeatherCondition } from "../services/weatherCode";
import type { AppState, CityLocation, CurrentWeather } from "../types";

export interface SuccessFields {
  flag: HTMLElement;
  temperature: HTMLElement;
  city: HTMLElement;
  date: HTMLElement;
  dayEmoji: HTMLElement;
  dayLabel: HTMLElement;
  conditionEmoji: HTMLElement;
  conditionLabel: HTMLElement;
  humidity: HTMLElement;
  apparentTemperature: HTMLElement;
  precipitation: HTMLElement;
  windSpeed: HTMLElement;
  windDirection: HTMLElement;
}

export interface AppElements {
  form: HTMLFormElement;
  input: HTMLInputElement;
  button: HTMLButtonElement;
  feedback: HTMLParagraphElement;
  card: HTMLElement;
  status: HTMLParagraphElement;
  retryButton: HTMLButtonElement;
  states: {
    empty: HTMLElement;
    loading: HTMLElement;
    notFound: HTMLElement;
    error: HTMLElement;
    success: HTMLElement;
  };
  fields: SuccessFields;
}

function queryElement<T extends Element>(
  root: ParentNode,
  selector: string,
): T {
  const element = root.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }

  return element;
}

function queryField(root: ParentNode, field: string): HTMLElement {
  return queryElement<HTMLElement>(root, `[data-field="${field}"]`);
}

export function getAppElements(root: HTMLElement): AppElements {
  return {
    form: queryElement<HTMLFormElement>(root, "#search-form"),
    input: queryElement<HTMLInputElement>(root, "#city-input"),
    button: queryElement<HTMLButtonElement>(root, "#search-button"),
    feedback: queryElement<HTMLParagraphElement>(root, "#search-feedback"),
    card: queryElement<HTMLElement>(root, "#state-card"),
    status: queryElement<HTMLParagraphElement>(root, "#state-status"),
    retryButton: queryElement<HTMLButtonElement>(root, "#retry-button"),
    states: {
      empty: queryElement<HTMLElement>(root, "#state-empty"),
      loading: queryElement<HTMLElement>(root, "#state-loading"),
      notFound: queryElement<HTMLElement>(root, "#state-not-found"),
      error: queryElement<HTMLElement>(root, "#state-error"),
      success: queryElement<HTMLElement>(root, "#state-success"),
    },
    fields: {
      flag: queryField(root, "flag"),
      temperature: queryField(root, "temperature"),
      city: queryField(root, "city"),
      date: queryField(root, "date"),
      dayEmoji: queryField(root, "day-emoji"),
      dayLabel: queryField(root, "day-label"),
      conditionEmoji: queryField(root, "condition-emoji"),
      conditionLabel: queryField(root, "condition-label"),
      humidity: queryField(root, "humidity"),
      apparentTemperature: queryField(root, "apparent-temperature"),
      precipitation: queryField(root, "precipitation"),
      windSpeed: queryField(root, "wind-speed"),
      windDirection: queryField(root, "wind-direction"),
    },
  };
}

function setControlsDisabled(elements: AppElements, disabled: boolean): void {
  elements.input.disabled = disabled;
  elements.button.disabled = disabled;
}

function announce(elements: AppElements, message: string): void {
  elements.status.textContent = message;
}

function hideStates(elements: AppElements): void {
  elements.states.empty.hidden = true;
  elements.states.loading.hidden = true;
  elements.states.notFound.hidden = true;
  elements.states.error.hidden = true;
  elements.states.success.hidden = true;
}

function renderCountryFlag(container: HTMLElement, path: string): void {
  container.replaceChildren();
  container.hidden = path === "";

  if (path === "") {
    return;
  }

  const image = document.createElement("img");
  image.className = "weather__flag-image";
  image.alt = "";
  image.hidden = true;
  image.addEventListener(
    "load",
    () => {
      if (image.parentElement === container) {
        image.hidden = false;
      }
    },
    { once: true },
  );
  image.addEventListener(
    "error",
    () => {
      if (image.parentElement === container) {
        container.hidden = true;
      }
    },
    { once: true },
  );

  container.append(image);
  image.src = path;
}

function fillSuccessState(
  elements: AppElements,
  city: CityLocation,
  weather: CurrentWeather,
): void {
  const { fields } = elements;
  const dayPeriod = formatDayPeriod(weather.isDay);
  const condition = getWeatherCondition(weather.weatherCode, weather.isDay);

  renderCountryFlag(fields.flag, getCountryFlagPath(city.countryCode));
  fields.temperature.textContent = formatTemperature(
    weather.temperature,
    weather.units.temperature,
  );
  fields.city.textContent = `${city.name} / ${city.countryCode}`;
  fields.date.textContent = formatLocalDate(weather.time);
  fields.dayEmoji.textContent = dayPeriod.emoji;
  fields.dayLabel.textContent = dayPeriod.label;
  fields.conditionEmoji.textContent = condition.emoji;
  fields.conditionLabel.textContent = condition.description;
  fields.humidity.textContent = formatPercentage(
    weather.humidity,
    weather.units.humidity,
  );
  fields.apparentTemperature.textContent = formatTemperature(
    weather.apparentTemperature,
    weather.units.temperature,
  );
  fields.precipitation.textContent = formatPercentage(
    weather.precipitationProbability,
    weather.units.precipitationProbability,
  );
  fields.windSpeed.textContent = formatWindSpeed(
    weather.windSpeed,
    weather.units.windSpeed,
  );
  fields.windDirection.textContent = formatWindDirection(
    weather.windDirection,
    weather.units.windDirection,
  );
}

function describeSuccess(city: CityLocation, weather: CurrentWeather): string {
  const condition = getWeatherCondition(weather.weatherCode, weather.isDay);
  const temperature = formatTemperature(
    weather.temperature,
    weather.units.temperature,
  );

  return `Clima em ${city.name}, ${city.countryCode}: ${temperature}, ${condition.description}.`;
}

export function renderState(elements: AppElements, state: AppState): void {
  elements.card.removeAttribute("aria-busy");
  elements.feedback.textContent = "";
  setControlsDisabled(elements, false);
  hideStates(elements);

  switch (state.status) {
    case "empty":
      elements.states.empty.hidden = false;
      announce(elements, "");
      break;

    case "loading":
      elements.input.value = state.query;
      setControlsDisabled(elements, true);
      elements.card.setAttribute("aria-busy", "true");
      elements.states.loading.hidden = false;
      announce(elements, "Buscando clima...");
      break;

    case "success":
      elements.input.value = state.query;
      fillSuccessState(elements, state.city, state.weather);
      elements.states.success.hidden = false;
      announce(elements, describeSuccess(state.city, state.weather));
      break;

    case "not_found":
      elements.input.value = state.query;
      elements.states.notFound.hidden = false;
      announce(
        elements,
        "Cidade não encontrada. Revise o nome e tente novamente.",
      );
      break;

    case "error":
      elements.input.value = state.query;
      elements.states.error.hidden = false;
      announce(
        elements,
        "Não foi possível consultar o clima. Verifique sua conexão e tente novamente.",
      );
      break;
  }
}

export function showEmptyQueryMessage(elements: AppElements): void {
  elements.feedback.textContent = "Digite o nome de uma cidade";
}
