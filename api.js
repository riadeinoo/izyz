const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function resolveCityCoordinates(cityInput) {
  const cleaned = cityInput.trim();
  if (!cleaned) {
    throw new Error("Veuillez saisir le nom d'une ville.");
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