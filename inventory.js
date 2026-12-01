const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");

const formatDh = (amount) =>
  `${amount.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} DH`;

function comparePlants(first, second, sortBy) {
  switch (sortBy) {
    case "name-desc":
      return second.name.localeCompare(first.name, "fr");
    case "price-asc":
      return first.price - second.price;
    case "price-desc":
      return second.price - first.price;
    case "quantity-asc":
      return first.quantity - second.quantity;
    case "quantity-desc":
      return second.quantity - first.quantity;
    case "name-asc":
    default:
      return first.name.localeCompare(second.name, "fr");
  }
}

function createPlantCard(plant, template) {
  const card = template.content.cloneNode(true);
  const image = card.querySelector(".plant-card__image");
  image.src = plant.image || "";
  image.alt = plant.name;
  card.querySelector(".plant-card__name").textContent = plant.name;
  card.querySelector(".plant-card__scientific").textContent =
    plant.scientificName || "";
  card.querySelector(".plant-card__category").textContent = plant.category;
  card.querySelector(".plant-card__exposure").textContent =
    `Exposition : ${plant.exposition}`;
  card.querySelector(".plant-card__quantity").textContent =
    `Quantité : ${plant.quantity}`;
  card.querySelector(".plant-card__price").textContent = formatDh(plant.price);
  card.querySelector(".badge--critical").hidden = plant.quantity > 5;
  return card;
}

export function initInventory(plants) {
  const searchInput = document.querySelector("#search-input");
  const categoryFilter = document.querySelector("#category-filter");
  const sortSelect = document.querySelector("#sort-select");
  const grid = document.querySelector("#plant-grid");
  const emptyState = document.querySelector("#empty-state");
  const template = document.querySelector("#plant-card-template");

  function render() {
    const query = normalize(searchInput.value.trim());
    const category = categoryFilter.value;
    const sortBy = sortSelect.value;
    const visiblePlants = plants
      .filter((plant) => {
        const searchableText = normalize(
          `${plant.name} ${plant.scientificName || ""}`,
        );
        return (
          searchableText.includes(query) &&
          (!category || plant.category === category)
        );
      })
      .sort((first, second) => comparePlants(first, second, sortBy));

    grid.replaceChildren(
      ...visiblePlants.map((plant) => createPlantCard(plant, template)),
    );
    emptyState.hidden = visiblePlants.length > 0;
  }

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  sortSelect.addEventListener("change", render);
  render();
}
