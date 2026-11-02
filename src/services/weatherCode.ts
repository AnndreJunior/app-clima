export interface WeatherCondition {
  description: string;
  emoji: string;
}

const WEATHER_CONDITIONS: Readonly<Record<number, WeatherCondition>> = {
  0: { description: "Céu limpo", emoji: "☀️" },
  1: { description: "Predominantemente limpo", emoji: "🌤️" },
  2: { description: "Parcialmente nublado", emoji: "⛅" },
  3: { description: "Encoberto", emoji: "☁️" },
  45: { description: "Nevoeiro", emoji: "🌫️" },
  48: { description: "Nevoeiro com depósito de geada", emoji: "🌫️" },
  51: { description: "Garoa leve", emoji: "🌦️" },
  53: { description: "Garoa moderada", emoji: "🌦️" },
  55: { description: "Garoa densa", emoji: "🌦️" },
  56: { description: "Garoa congelante leve", emoji: "🌧️" },
  57: { description: "Garoa congelante densa", emoji: "🌧️" },
  61: { description: "Chuva leve", emoji: "🌧️" },
  63: { description: "Chuva moderada", emoji: "🌧️" },
  65: { description: "Chuva forte", emoji: "🌧️" },
  66: { description: "Chuva congelante leve", emoji: "🌧️" },
  67: { description: "Chuva congelante forte", emoji: "🌧️" },
  71: { description: "Neve leve", emoji: "🌨️" },
  73: { description: "Neve moderada", emoji: "🌨️" },
  75: { description: "Neve forte", emoji: "🌨️" },
  77: { description: "Grãos de neve", emoji: "🌨️" },
  80: { description: "Pancadas de chuva leves", emoji: "🌦️" },
  81: { description: "Pancadas de chuva moderadas", emoji: "🌦️" },
  82: { description: "Pancadas de chuva violentas", emoji: "🌦️" },
  85: { description: "Pancadas de neve leves", emoji: "🌨️" },
  86: { description: "Pancadas de neve fortes", emoji: "🌨️" },
  95: { description: "Trovoada", emoji: "⛈️" },
  96: { description: "Trovoada com granizo leve", emoji: "⛈️" },
  97: { description: "Trovoada forte", emoji: "⛈️" },
  99: { description: "Trovoada com granizo forte", emoji: "⛈️" },
};

const UNKNOWN_CONDITION: WeatherCondition = {
  description: "Condição desconhecida",
  emoji: "🌡️",
};

function isDaytime(isDay: number | boolean): boolean {
  return isDay === 1 || isDay === true;
}

export function getWeatherCondition(
  weatherCode: number,
  isDay: number | boolean,
): WeatherCondition {
  const condition = WEATHER_CONDITIONS[weatherCode];

  if (!condition) {
    return { ...UNKNOWN_CONDITION };
  }

  if (weatherCode === 0) {
    return {
      description: condition.description,
      emoji: isDaytime(isDay) ? "☀️" : "🌙",
    };
  }

  if (weatherCode === 1) {
    return {
      description: condition.description,
      emoji: isDaytime(isDay) ? "🌤️" : "🌙",
    };
  }

  return { ...condition };
}
