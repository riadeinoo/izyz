export function countReferences(plants) {
  return plants.filter((plant) => plant.quantity > 0).length;
}

export function totalQuantity(plants) {
  return plants.reduce((sum, plant) => sum + plant.quantity, 0);
}

export function totalValue(plants) {
  return plants.reduce((sum, plant) => sum + plant.quantity * plant.price, 0);
}

export function computeKpis(plants) {
  return {
    references: countReferences(plants),
    quantity: totalQuantity(plants),
    value: totalValue(plants),
  };
}