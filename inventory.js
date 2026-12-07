function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatDh(amount) {
  return amount.toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " DH";
}

function comparePlants(a, b, sortBy) {
  if (sortBy === "name-desc") return b.name.localeCompare(a.name, "fr");
  if (sortBy === "price-asc") return a.price - b.price;
  if (sortBy === "price-desc") return b.price - a.price;
  if (sortBy === "quantity-asc") return a.quantity - b.quantity;
  if (sortBy === "quantity-desc") return b.quantity - a.quantity;
  return a.name.localeCompare(b.name, "fr")
}

function createPlantCard(plant, template) {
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

export function initInventory(plants, onChange) {
  const searchInput = document.querySelector("#search-input");
  const categoryFilter = document.querySelector("#category-filter");
  const sortSelect = document.querySelector("#sort-select");
  const grid = document.querySelector("#plant-grid");
  const emptyState = document.querySelector("#empty-state");
  const template = document.querySelector("#plant-card-template");

  const addButton = document.querySelector("#add-plant-btn");
  const cancelButton = document.querySelector("#cancel-btn");
  const dialog = document.querySelector("#plant-dialog");
  const form = document.querySelector("#plant-form");
  const formTitle = document.querySelector("#form-title");
  const plantIdInput = document.querySelector("#plant-id");

  const fields = {
    name: document.querySelector("#plant-name"),
    scientificName: document.querySelector("#plant-scientific"),
    category: document.querySelector("#plant-category"),
    exposition: document.querySelector("#plant-exposure"),
    quantity: document.querySelector("#plant-quantity"),
    price: document.querySelector("#plant-price"),
    image: document.querySelector("#plant-image"),
  };
  const errors = {
    name: document.querySelector("#plant-name-error"),
    scientificName: document.querySelector("#plant-scientific-error"),
    category: document.querySelector("#plant-category-error"),
    exposition: document.querySelector("#plant-exposure-error"),
    quantity: document.querySelector("#plant-quantity-error"),
    price: document.querySelector("#plant-price-error"),
    image: document.querySelector("#plant-image-error"),
  };

  function clearErrors() {
    for (const name in fields) {
      fields[name].removeAttribute("aria-invalid");
      errors[name].textContent = "";
    }
  }

  function setError(name, message) {
    fields[name].setAttribute("aria-invalid", "true");
    errors[name].textContent = message;
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    const name = fields.name.value.trim();
    if (name.length < 2 || name.length > 50) {
      setError("name", "Le nom doit contenir entre 2 et 50 caractères.");
      valid = false;
    }
    const scientificName = fields.scientificName.value.trim();
    if (scientificName !== "" && (scientificName.length < 2 || scientificName.length > 80)) {
      setError("scientificName", "Le nom scientifique doit contenir entre 2 et 80 caractères.");
      valid = false;
    }

    if (fields.category.value === "") {
      setError("category", "Sélectionnez une catégorie.");
      valid = false;
    }

    if (fields.exposition.value === "") {
      setError("exposition", "Sélectionnez une exposition.");
      valid = false;
    }

    const quantity = Number(fields.quantity.value);
    if (fields.quantity.value.trim() === "" || !Number.isInteger(quantity) || quantity < 0) {
      setError("quantity", "Saisissez une quantité entière positive.");
      valid = false;
    }
    const price = Number(fields.price.value.replace(",", "."));
    if (fields.price.value.trim() === "" || isNaN(price) || price < 0) {
      setError("price", "Saisissez un prix valide.");
      valid = false;
    }

    const image = fields.image.value.trim();
    if (image !== "") {
      try {
        new URL(image);
      } catch {
        setError("image", "Saisissez une URL d'image valide.");
        valid = false;
      }
    }

    return valid;
  }
  function openAddDialog() {
    form.reset();
    plantIdInput.value = "";
    clearErrors();
    formTitle.textContent = "Ajouter une plante";
    dialog.showModal();
  }

  function openEditDialog(plant) {
    plantIdInput.value = plant.id;
    fields.name.value = plant.name;
    fields.scientificName.value = plant.scientificName || "";
    fields.category.value = plant.category;
    fields.exposition.value = plant.exposition || "";
    fields.quantity.value = plant.quantity;
    fields.price.value = plant.price;
    fields.image.value = plant.image || "";
    clearErrors();
    formTitle.textContent = "Modifier la plante";
    dialog.showModal();
  }
  function savePlant(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const data = {
      name: fields.name.value.trim(),
      scientificName: fields.scientificName.value.trim(),
      category: fields.category.value,
      exposition: fields.exposition.value,
      quantity: Number(fields.quantity.value),
      price: Number(fields.price.value.replace(",", ".")),
      image: fields.image.value.trim(),
    };

    const id = plantIdInput.value;
    if (id !== "") {
      const plant = plants.find((p) => p.id === id);
      if (plant) Object.assign(plant, data);
    } else {
      plants.push({ id: "plt-" + Date.now(), ...data });
    }

    dialog.close();
    render();
    onChange();
  }

  function deletePlant(plant) {
    if (!window.confirm('Supprimer "' + plant.name + '" de l\'inventaire ?')) return;

    const index = plants.indexOf(plant);
    plants.splice(index, 1);
    render();
    onChange();
  }

  function render() {
    const query = normalize(searchInput.value.trim());
    const category = categoryFilter.value;
    const sortBy = sortSelect.value;
    const visiblePlants = plants.filter((plant) => {
      const text = normalize(plant.name + " " + (plant.scientificName || ""));
      const matchesSearch = text.includes(query);
      const matchesCategory = category === "" || plant.category === category;
      return matchesSearch && matchesCategory;
    });
    visiblePlants.sort((a, b) => comparePlants(a, b, sortBy));

    const cards = visiblePlants.map((plant) => createPlantCard(plant, template));
    grid.replaceChildren(...cards);
    emptyState.hidden = visiblePlants.length > 0;
  }

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  sortSelect.addEventListener("change", render);

  addButton.addEventListener("click", openAddDialog);
  cancelButton.addEventListener("click", () => dialog.close());
  form.addEventListener("submit", savePlant);

  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".plant-card");
    if (!card) return;

    const plant = plants.find((p) => p.id === card.dataset.plantId);
    if (!plant) return;

    if (event.target.closest(".btn-edit")) openEditDialog(plant);
    if (event.target.closest(".btn-delete")) deletePlant(plant);
  });
  render();
}