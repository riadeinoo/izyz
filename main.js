import { calcs } from "./calculs.js";
import { initInventory } from "./inventory.js";

let plants = [];

async function loadPlants() {
  const response = await fetch("plants.json");

  if (!response.ok) {
    throw new Error(`Chargement impossible (HTTP ${response.status})`);
  }
  
  const data = await response.json();
  return data.plants;
}

const formatDh = (amount) =>
  `${amount.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} DH`;

function renderKpis(kpis) {
  document.querySelector("#kpi-references").textContent = kpis.references;
  document.querySelector("#kpi-quantity").textContent = kpis.quantity;
  document.querySelector("#kpi-value").textContent = formatDh(kpis.value);
}

function setStatus(message, isError = false) {
  const status = document.querySelector("#status");
  status.textContent = message;
  status.hidden = message === "";
  status.classList.toggle("status--error", isError);
}

function render() {
  renderKpis(calcs(plants));
}

async function init() {
  setStatus("Chargement de l'inventaire…");
  try {
    plants = await loadPlants();
    setStatus("");
    render();
    initInventory(plants);
  } catch (error) {
    setStatus(`Erreur : ${error.message}`, true);
  }
}
init();

import { getCityWeather } from "./api.js";

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherLoader = document.getElementById("weather-loader");
const weatherError = document.getElementById("weather-error");
const weatherResult = document.getElementById("weather-result");

const weatherCity = document.getElementById("weather-city");
const weatherTemp = document.getElementById("weather-temp");
const weatherWind = document.getElementById("weather-wind");
const weatherRain = document.getElementById("weather-rain");
const weatherAdvice = document.getElementById("weather-advice");

function getNurseryAdvice({ temperature, wind, rain }) {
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

async function handleWeatherSubmit(event) {
  event.preventDefault();

  weatherError.hidden = true;
  weatherError.textContent = "";
  weatherResult.hidden = true;
  weatherLoader.hidden = false;

  try {
    const weather = await getCityWeather(cityInput.value);

    weatherCity.textContent = weather.city;
    weatherTemp.textContent =
      weather.temperature !== null ? `${weather.temperature} ${weather.tempUnit}` : "–";
    weatherWind.textContent =
      weather.wind !== null ? `${weather.wind} ${weather.windUnit}` : "–";
    weatherRain.textContent =
      weather.rain !== null ? `${weather.rain} ${weather.rainUnit}` : "–";
    weatherAdvice.textContent = getNurseryAdvice(weather);

    weatherResult.hidden = false;
  } catch (error) {
    weatherError.textContent = error.message;
    weatherError.hidden = false;
  } finally {
    weatherLoader.hidden = true;
  }
}

weatherForm?.addEventListener("submit", handleWeatherSubmit);