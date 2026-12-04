const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

async function fetchJson(url, errorMessage) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${errorMessage} (${response.status})`);
  }
  return response.json();
}

async function findCity(city) {
  const name = city.trim();
  if (!name) throw new Error("Veuillez saisir le nom d'une ville.");

  const params = new URLSearchParams({
    name,
    count: "1",
    language: "fr",
    format: "json",
  });

  const data = await fetchJson(`${GEOCODING_URL}?${params}`, "Erreur de géocodage");
  const match = data.results?.[0];
  if (!match) throw new Error(`Ville introuvable : "${name}".`);

  return {
    name: match.name,
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

export async function getCityWeather(cityInput) {
  const location = await findCity(cityInput);

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,wind_speed_10m,precipitation",
    timezone: "auto",
  });

  const data = await fetchJson(`${FORECAST_URL}?${params}`, "Erreur météo");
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