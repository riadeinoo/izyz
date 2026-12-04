export function calcs(plants) {
  return plants.reduce(
    (totals, plant) => {
      if (plant.quantity > 0) totals.references += 1;
      totals.quantity += plant.quantity;
      totals.value += plant.quantity * plant.price;
      return totals;
    },
    { references: 0, quantity: 0, value: 0 },
  );
}
