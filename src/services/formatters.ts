const TEMPERATURE_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

const PERCENTAGE_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

const WIND_SPEED_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

const DATE_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const CARDINAL_DIRECTIONS = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

const COUNTRY_CODES_WITHOUT_FLAG = new Set([
  "AN", // Netherlands Antilles (obsolete)
  "CS", // Serbia and Montenegro (obsolete)
  "DD", // East Germany (obsolete)
  "EU", // European Union (not a country)
  "EZ", // Eurozone (no local flag asset)
  "FX", // Metropolitan France (obsolete)
  "PC", // Pacific Community (not a country)
  "SU", // Soviet Union (obsolete)
  "TP", // East Timor (obsolete)
  "UK", // United Kingdom uses GB
  "UN", // United Nations (not a country)
  "XX", // Unknown (no local flag asset)
  "YU", // Yugoslavia (obsolete)
  "ZR", // Zaire (obsolete)
]);

export interface DayPeriod {
  label: "Dia" | "Noite";
  emoji: "☀️" | "🌙";
}

function resolveUnit(unit: string | undefined, fallback: string): string {
  if (typeof unit === "string" && unit.trim() !== "") {
    return unit.trim();
  }

  return fallback;
}

function resolveNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function formatLocalDateParts(year: number, month: number, day: number): string {
  const date = new Date(Date.UTC(year, month - 1, day));

  const isSameDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isSameDate) {
    return "";
  }

  return DATE_FORMATTER.format(date);
}

export function formatTemperature(value: number, unit?: string): string {
  return `${TEMPERATURE_FORMATTER.format(resolveNumber(value))} ${resolveUnit(unit, "°C")}`;
}

export function formatPercentage(value: number, unit?: string): string {
  return `${PERCENTAGE_FORMATTER.format(resolveNumber(value))}${resolveUnit(unit, "%")}`;
}

export function formatWindSpeed(value: number, unit?: string): string {
  return `${WIND_SPEED_FORMATTER.format(resolveNumber(value))} ${resolveUnit(unit, "km/h")}`;
}

export function formatWindDirection(degrees: number, unit?: string): string {
  const normalized = resolveNumber(degrees) % 360;
  const rounded = Math.round(normalized) % 360;
  const index = Math.round(normalized / 45) % CARDINAL_DIRECTIONS.length;
  const direction = CARDINAL_DIRECTIONS[index] ?? "N";

  return `${rounded}${resolveUnit(unit, "°")} ${direction}`;
}

export function formatLocalDate(time?: string): string {
  const match =
    typeof time === "string" ? LOCAL_DATE_PATTERN.exec(time) : null;

  if (match) {
    const formatted = formatLocalDateParts(
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
    );

    if (formatted !== "") {
      return formatted;
    }
  }

  const now = new Date();
  return formatLocalDateParts(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
  );
}

export function formatDayPeriod(isDay: number | boolean): DayPeriod {
  const daytime = isDay === 1 || isDay === true;

  return daytime
    ? { label: "Dia", emoji: "☀️" }
    : { label: "Noite", emoji: "🌙" };
}

export function getCountryFlagPath(countryCode?: string): string {
  const normalizedCode =
    typeof countryCode === "string" ? countryCode.trim().toUpperCase() : "";

  if (
    !COUNTRY_CODE_PATTERN.test(normalizedCode) ||
    COUNTRY_CODES_WITHOUT_FLAG.has(normalizedCode)
  ) {
    return "";
  }

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return `${basePath}/flags/${normalizedCode.toLowerCase()}.svg`;
}
