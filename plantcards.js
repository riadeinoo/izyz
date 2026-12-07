function formatDh(amount) {
  return amount.toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " DH";
}

export function createPlantCard(plant, template) {
  const card = template.content.cloneNode(true);

  card.querySelector(".plant-card").dataset.plantId = plant.id;

  const image = card.querySelector(".plant-card__image");
  image.src = plant.image || "https://via.placeholder.com/300x200?text=Pas+d'image";
  image.alt = plant.name;

  card.querySelector(".plant-card__name").textContent = plant.name;
  card.querySelector(".plant-card__scientific").textContent = plant.scientificName || "";
  card.querySelector(".plant-card__category").textContent = plant.category;
  card.querySelector(".plant-card__exposure").textContent = "Exposition : " + plant.exposition;
  card.querySelector(".plant-card__quantity").textContent = "Quantité : " + plant.quantity;
  card.querySelector(".plant-card__price").textContent = formatDh(plant.price);
  card.querySelector(".badge--critical").hidden = plant.quantity > 5;

  return card;
}

export function initPlantCardActions(grid, plants, onEdit, onDelete) {
  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".plant-card");
    if (!card) return;

    const plant = plants.find((item) => item.id === card.dataset.plantId);
    if (!plant) return;

    if (event.target.closest(".btn-edit")) onEdit(plant);
    if (event.target.closest(".btn-delete")) onDelete(plant);
  });
}
