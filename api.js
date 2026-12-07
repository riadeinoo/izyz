const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

async function fetchJson(url, errorMessage) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(errorMessage + " (" + response.status + ")");
  }
  return response.json();
}

async function findCity(city) {
  const name = city.trim();
  if (name === "") throw new Error("Veuillez saisir le nom d'une ville.");

  const params = new URLSearchParams({ name, count: 1, language: "fr" });
  const data = await fetchJson(GEOCODING_URL + "?" + params, "Erreur de géocodage");
  if (!data.results) throw new Error('Ville introuvable : "' + name + '".');

  const searchh = data.results[0];
  const country = searchh.country;

  return { ...searchh, country };
}


export async function getCityWeather(cityInput) {
  const location = await findCity(cityInput);

  const params = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: "temperature_2m,wind_speed_10m,precipitation",
  });
  const data = await fetchJson(FORECAST_URL + "?" + params, "Erreur météo");

  return {
    city: location.name,
    temperature: data.current.temperature_2m,
    wind: data.current.wind_speed_10m,
    rain: data.current.precipitation,
    tempUnit: data.current_units.temperature_2m,
    windUnit: data.current_units.wind_speed_10m,
    rainUnit: data.current_units.precipitation,
  };
}