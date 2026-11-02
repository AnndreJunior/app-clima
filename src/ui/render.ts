import {
  formatDayPeriod,
  formatLocalDate,
  formatPercentage,
  formatTemperature,
  formatWindDirection,
  formatWindSpeed,
} from "../services/formatters";
import { getWeatherCondition } from "../services/weatherCode";
import type { AppState, CityLocation, CurrentWeather } from "../types";

export interface RenderHandlers {
  onRetry: () => void;
}

export interface AppElements {
  form: HTMLFormElement;
  input: HTMLInputElement;
  button: HTMLButtonElement;
  feedback: HTMLParagraphElement;
  card: HTMLElement;
  status: HTMLParagraphElement;
}

function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function createEmoji(emoji: string, className = "emoji"): HTMLSpanElement {
  const element = createElement("span", className, emoji);
  element.setAttribute("aria-hidden", "true");
  return element;
}

function createTextLine(className: string, emoji: string, text: string): HTMLParagraphElement {
  const line = createElement("p", className);
  line.append(createEmoji(emoji), document.createTextNode(` ${text}`));
  return line;
}

function setControlsDisabled(elements: AppElements, disabled: boolean): void {
  elements.input.disabled = disabled;
  elements.button.disabled = disabled;
}

function announce(elements: AppElements, message: string): void {
  elements.status.textContent = message;
}

export function createAppShell(root: HTMLElement): AppElements {
  const app = createElement("div", "app");

  const header = createElement("header", "app-header");
  const heading = createElement("h1", "visually-hidden", "App Clima");

  const form = createElement("form", "search-form");
  form.noValidate = true;
  form.setAttribute("role", "search");

  const label = createElement("label", "visually-hidden", "Nome da cidade");
  label.htmlFor = "city-input";

  const searchIcon = createEmoji("🔍", "search-form__icon");

  const input = createElement("input", "search-form__input");
  input.id = "city-input";
  input.name = "city";
  input.type = "search";
  input.placeholder = "Buscar cidade...";
  input.autocomplete = "off";
  input.setAttribute("aria-describedby", "search-feedback");

  const button = createElement("button", "search-form__button");
  button.type = "submit";
  button.setAttribute("aria-label", "Buscar cidade");
  button.append(createEmoji("→"));

  form.append(label, searchIcon, input, button);

  const feedback = createElement("p", "search-feedback");
  feedback.id = "search-feedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");

  header.append(heading, form, feedback);

  const main = createElement("main", "app-main");
  const card = createElement("section", "card");
  card.id = "state-card";
  main.append(card);

  const status = createElement("p", "visually-hidden");
  status.id = "state-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  const footer = createElement("footer", "app-footer");
  footer.append(document.createTextNode("Dados: "));

  const sourceLink = createElement("a", "app-footer__link", "Open-Meteo");
  sourceLink.href = "https://open-meteo.com/";
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";
  footer.append(sourceLink);

  app.append(header, main, status, footer);
  root.replaceChildren(app);

  return { form, input, button, feedback, card, status };
}

function renderEmptyState(): HTMLElement {
  const container = createElement("div", "state state--empty");

  container.append(
    createEmoji("🌤️", "state__emoji"),
    createElement(
      "h2",
      "state__title",
      "Consulte o clima de qualquer cidade",
    ),
    createElement(
      "p",
      "state__text",
      "Digite o nome de uma cidade no campo acima para ver as condições climáticas atuais.",
    ),
  );

  return container;
}

function renderLoadingState(): HTMLElement {
  const container = createElement("div", "state state--loading");

  const spinner = createElement("span", "spinner");
  spinner.setAttribute("aria-hidden", "true");

  container.append(
    spinner,
    createElement("p", "state__text", "Buscando clima..."),
  );

  return container;
}

function renderNotFoundState(): HTMLElement {
  const container = createElement("div", "state state--not-found");

  container.append(
    createEmoji("🔍", "state__emoji"),
    createElement("h2", "state__title", "Cidade não encontrada"),
    createElement(
      "p",
      "state__text",
      "Revise o nome da cidade e tente novamente.",
    ),
  );

  return container;
}

function renderErrorState(handlers: RenderHandlers): HTMLElement {
  const container = createElement("div", "state state--error");

  const retryButton = createElement("button", "retry-button", "Tentar novamente");
  retryButton.type = "button";
  retryButton.addEventListener("click", handlers.onRetry);

  container.append(
    createEmoji("⚠️", "state__emoji"),
    createElement(
      "h2",
      "state__title",
      "Não foi possível consultar o clima",
    ),
    createElement(
      "p",
      "state__text",
      "Verifique sua conexão e tente novamente.",
    ),
    retryButton,
  );

  return container;
}

function createMetric(label: string, value: string | HTMLElement): HTMLElement {
  const metric = createElement("article", "metric");
  const labelElement = createElement("h3", "metric__label", label);
  const valueElement = createElement("p", "metric__value");

  if (typeof value === "string") {
    valueElement.textContent = value;
  } else {
    valueElement.append(value);
  }

  metric.append(labelElement, valueElement);
  return metric;
}

function createWindValue(weather: CurrentWeather): HTMLElement {
  const value = createElement("span", "metric__wind");
  value.append(
    createElement(
      "span",
      "metric__wind-speed",
      formatWindSpeed(weather.windSpeed, weather.units.windSpeed),
    ),
    createElement(
      "span",
      "metric__wind-direction",
      formatWindDirection(weather.windDirection, weather.units.windDirection),
    ),
  );

  return value;
}

function renderSuccessState(
  city: CityLocation,
  weather: CurrentWeather,
): HTMLElement {
  const container = createElement("div", "weather");

  const sidebar = createElement("aside", "weather__sidebar");
  sidebar.setAttribute("aria-label", "Resumo do clima");

  const dayPeriod = formatDayPeriod(weather.isDay);
  const condition = getWeatherCondition(weather.weatherCode, weather.isDay);

  sidebar.append(
    createElement(
      "p",
      "weather__temperature",
      formatTemperature(weather.temperature, weather.units.temperature),
    ),
    createElement(
      "p",
      "weather__city",
      `${city.name} / ${city.countryCode}`,
    ),
    createElement("p", "weather__date", formatLocalDate(weather.time)),
    createTextLine("weather__day-period", dayPeriod.emoji, dayPeriod.label),
    createTextLine("weather__condition", condition.emoji, condition.description),
  );

  const details = createElement("section", "weather__details");
  details.setAttribute("aria-label", "Detalhes do clima");

  details.append(
    createMetric(
      "Umidade relativa",
      formatPercentage(weather.humidity, weather.units.humidity),
    ),
    createMetric(
      "Temperatura aparente",
      formatTemperature(
        weather.apparentTemperature,
        weather.units.temperature,
      ),
    ),
    createMetric(
      "Probabilidade de precipitação",
      formatPercentage(
        weather.precipitationProbability,
        weather.units.precipitationProbability,
      ),
    ),
    createMetric("Vento", createWindValue(weather)),
  );

  container.append(sidebar, details);
  return container;
}

function describeSuccess(city: CityLocation, weather: CurrentWeather): string {
  const condition = getWeatherCondition(weather.weatherCode, weather.isDay);
  const temperature = formatTemperature(
    weather.temperature,
    weather.units.temperature,
  );

  return `Clima em ${city.name}, ${city.countryCode}: ${temperature}, ${condition.description}.`;
}

export function renderState(
  elements: AppElements,
  state: AppState,
  handlers: RenderHandlers,
): void {
  elements.card.removeAttribute("aria-busy");
  elements.feedback.textContent = "";
  setControlsDisabled(elements, false);

  switch (state.status) {
    case "empty":
      elements.card.replaceChildren(renderEmptyState());
      announce(elements, "");
      break;

    case "loading":
      elements.input.value = state.query;
      setControlsDisabled(elements, true);
      elements.card.setAttribute("aria-busy", "true");
      elements.card.replaceChildren(renderLoadingState());
      announce(elements, "Buscando clima...");
      break;

    case "success":
      elements.input.value = state.query;
      elements.card.replaceChildren(
        renderSuccessState(state.city, state.weather),
      );
      announce(elements, describeSuccess(state.city, state.weather));
      break;

    case "not_found":
      elements.input.value = state.query;
      elements.card.replaceChildren(renderNotFoundState());
      announce(
        elements,
        "Cidade não encontrada. Revise o nome e tente novamente.",
      );
      break;

    case "error":
      elements.input.value = state.query;
      elements.card.replaceChildren(renderErrorState(handlers));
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
