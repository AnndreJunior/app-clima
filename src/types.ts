export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "not_found" | "network" };

export interface CityLocation {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  countryCode: string;
}

export interface WeatherUnits {
  temperature: string;
  humidity: string;
  windSpeed: string;
  windDirection: string;
  precipitationProbability: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitationProbability: number;
  weatherCode: number;
  time: string;
  units: WeatherUnits;
}

export type SearchResult =
  | { ok: true; city: CityLocation; weather: CurrentWeather }
  | { ok: false; reason: "not_found" | "network" };

export type AppState =
  | { status: "empty" }
  | { status: "loading"; query: string }
  | {
      status: "success";
      query: string;
      city: CityLocation;
      weather: CurrentWeather;
    }
  | { status: "not_found"; query: string }
  | { status: "error"; query: string };
