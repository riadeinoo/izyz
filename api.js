const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

// Fallback coordinates for quick/offline reliability on the datalist cities
const CITY_COORDS = {
  rabat: { name: "Rabat", latitude: 34.0209, longitude: -6.8416 },
  youssoufia: { name: "Youssoufia", latitude: 32.2463, longitude: -8.5295 },
  nador: { name: "Nador", latitude: 35.1681, longitude: -2.9335 },
  safi: { name: "Safi", latitude: 32.2994, longitude: -9.2372 },
  casablanca: { name: "Casablanca", latitude: 33.5731, longitude: -7.5898 },
  agadir: { name: "Agadir", latitude: 30.4278, longitude: -9.5981 },
  marrakech: { name: "Marrakech", latitude: 31.6295, longitude: -7.9811 },
  meknès: { name: "Meknès", latitude: 33.8935, longitude: -5.5473 },
  meknes: { name: "Meknès", latitude: 33.8935, longitude: -5.5473 },
};

/**
 * Resolves a city name into { name, latitude, longitude }.
 */
export async function resolveCityCoordinates(cityInput) {
  const cleaned = cityInput.trim();
  if (!cleaned) {
    throw new Error("Veuillez saisir le nom d'une ville.");
  }

  const key = cleaned.toLowerCase();
  if (CITY_COORDS[key]) {
    return CITY_COORDS[key];
  }

  const geoParams = new URLSearchParams({
    name: cleaned,
    count: "1",
    language: "fr",
    format: "json",
  });

  const response = await fetch(`${GEOCODING_URL}?${geoParams.toString()}`);
  if (!response.ok) {
    throw new Error(`Erreur de géocodage (${response.status})`);
  }

  const data = await response.json();
  const match = data.results?.[0];
  if (!match) {
    throw new Error(`Ville introuvable : "${cleaned}".`);
  }

  return {
    name: match.name,
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

/**
 * Fetches current temperature, wind speed, and precipitation for a city.
 */
export async function getCityWeather(cityInput) {
  const location = await resolveCityCoordinates(cityInput);

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: ["temperature_2m", "wind_speed_10m", "precipitation"].join(","),
    timezone: "auto",
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Erreur météo (${response.status})`);
  }

  const data = await response.json();
  const current = data.current ?? {};
  const units = data.current_units ?? {};

  return {
    city: location.name,
    temperature: current.temperature_2m ?? null,
    wind: current.wind_speed_10m ?? null,
    rain: current.precipitation ?? null,
    tempUnit: units.temperature_2m ?? "°C",
    windUnit: units.wind_speed_10m ?? "km/h",
    rainUnit: units.precipitation ?? "mm",
  };
}