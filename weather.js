import { getCityWeather } from "./api.js";
function getAdvice({ temperature, wind, rain }) {
  if (rain > 2) {
    return "Pluie marquée : limitez l'arrosage manuel et protégez les jeunes semis.";
  }
  if (wind > 30) {
    return "Vent soutenu : vérifiez le tuteurage des plants et l'abri des jeunes pousses.";
  }
  if (temperature >= 30) {
    return "Chaleur élevée : privilégiez l'arrosage tôt le matin ou en fin de journée.";
  }
  return "Conditions favorables pour l'entretien courant et l'arrosage de la pépinière.";
}

function displayValue(value, unit) {
  return value === null ? "–" : `${value} ${unit}`;
}

async function handleWeatherSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const cityInput = form.elements.city;
  const loader = document.querySelector("#weather-loader");
  const error = document.querySelector("#weather-error");
  const result = document.querySelector("#weather-result");

  error.hidden = true;
  error.textContent = "";
  result.hidden = true;
  loader.hidden = false;

  try {
    const weather = await getCityWeather(cityInput.value);
    document.querySelector("#weather-city").textContent = weather.country
  ? `${weather.city}, ${weather.country}`
  : weather.city;
    document.querySelector("#weather-temp").textContent =
      displayValue(weather.temperature, weather.tempUnit);
    document.querySelector("#weather-wind").textContent =
      displayValue(weather.wind, weather.windUnit);
    document.querySelector("#weather-rain").textContent =
      displayValue(weather.rain, weather.rainUnit);
    document.querySelector("#weather-advice").textContent = getAdvice(weather);
    result.hidden = false;
  } catch (cause) {
    error.textContent = cause.message;
    error.hidden = false;
  } finally {
    loader.hidden = true;
  }
}

export function initWeather() {
  document
    .querySelector("#weather-form")
    .addEventListener("submit", handleWeatherSubmit);
}
