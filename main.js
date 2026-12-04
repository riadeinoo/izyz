import { calcs } from "./calculs.js";
import { initInventory } from "./inventory.js";
import { initWeather } from "./weather.js";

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
    initInventory(plants, render);
  } catch (error) {
    setStatus(`Erreur : ${error.message}`, true);
  }
}

initWeather();
init();
