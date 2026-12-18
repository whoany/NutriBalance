import type { Nutrients } from '../interfaces/interfaces';
export function portion(p: Nutrients, weight: number): Nutrients {
  return {
    kcal: (p.kcal * weight) / 100,
    protein: (p.protein * weight) / 100,
    fat: (p.fat * weight) / 100,
    carbs: (p.carbs * weight) / 100,
  };
}
export function total(items: { values: Nutrients }[]): Nutrients {
  const result = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  for (const item of items) {
    const n = item.values;
    result.kcal += n.kcal;
    result.protein += n.protein;
    result.fat += n.fat;
    result.carbs += n.carbs;
  }
  return result;
}
export function percent(n: number, goal: number) {
  return goal > 0 ? (n * 100) / goal : 0;
}
