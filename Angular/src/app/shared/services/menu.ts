import type { Entry, Nutrients, Product } from '../interfaces/interfaces';

export interface Serving {
  product: Product;
  weight: number;
}
export interface Dish {
  name: string;
  items: Serving[];
  meal: number;
  values: Nutrients;
  existing: boolean;
}
export interface Preferences {
  vegetarian: boolean;
  noNuts: boolean;
  soft?: boolean;
  recent?: ReadonlyMap<string, number>;
}
export interface Menu {
  dishes: Dish[];
  values: Nutrients;
  warning: string;
}
interface Recipe {
  name: string;
  foods: Record<string, number>;
}
const recipes: Recipe[][] = [
  [
    { name: 'Овсянка с бананом и йогуртом', foods: { oat: 230, banana: 110, yogurt: 170, almond: 18 } },
    { name: 'Тосты с авокадо и яйцом', foods: { bread: 95, egg: 100, avocado: 70, tomato: 120 } },
    { name: 'Творог с ягодами и тостами', foods: { curd: 170, berry: 110, banana: 115, bread: 70 } },
    {
      name: 'Сэндвич с сыром и овощами',
      foods: { bread: 120, cheese: 45, tomato: 100, cucumber: 80, orange: 150 },
    },
    { name: 'Яблочная овсянка с творогом', foods: { oat: 270, milk: 120, curd: 130, apple: 160 } },
    {
      name: 'Пшённая каша с тыквой и семечками',
      foods: { millet: 220, pumpkin: 150, milk: 150, seed: 20 },
    },
    { name: 'Ржаные тосты с рикоттой и персиком', foods: { rye: 95, ricotta: 100, peach: 170 } },
    {
      name: 'Киноа с манго и малиной',
      foods: { quinoa: 180, mango: 140, raspberry: 70, yogurt: 150, seed: 15 },
    },
    { name: 'Омлет со шпинатом и фетой', foods: { egg: 100, spinach: 60, feta: 60, rye: 75 } },
    { name: 'Кускус с грушей и кефиром', foods: { couscous: 200, pear: 160, kefir: 220, walnut: 20 } },
    { name: 'Тофу с перцем и бататом', foods: { tofu: 135, pepper: 90, sweetpotato: 210, oil: 8 } },
  ],
  [
    {
      name: 'Курица с рисом и авокадо',
      foods: { chicken: 140, rice: 220, avocado: 70, tomato: 130, oil: 7 },
    },
    {
      name: 'Говядина с гречкой и салатом',
      foods: { beef: 130, buckwheat: 240, cucumber: 120, carrot: 90, oil: 8 },
    },
    {
      name: 'Паста с брокколи и сыром',
      foods: { pasta: 250, broccoli: 160, cheese: 55, tomato: 120, oil: 6 },
    },
    {
      name: 'Боул с яйцом и гречкой',
      foods: { buckwheat: 260, egg: 100, avocado: 80, cucumber: 110, yogurt: 110 },
    },
    { name: 'Лосось с рисом и овощами', foods: { salmon: 150, rice: 220, broccoli: 160, carrot: 90 } },
    {
      name: 'Индейка с булгуром и кабачком',
      foods: { turkey: 135, bulgur: 260, zucchini: 140, oil: 15, peas: 90 },
    },
    {
      name: 'Треска с бататом и горошком',
      foods: { cod: 150, sweetpotato: 245, peas: 100, avocado: 85 },
    },
    {
      name: 'Чечевица с тыквой и фетой',
      foods: { lentil: 230, pumpkin: 135, feta: 80, spinach: 50, seed: 15 },
    },
    { name: 'Нут с кускусом и перцем', foods: { chickpea: 160, couscous: 155, pepper: 105, oil: 12 } },
    { name: 'Киноа с тофу и свёклой', foods: { quinoa: 200, tofu: 140, beet: 120, seed: 14 } },
    { name: 'Фасоль с перловкой и кукурузой', foods: { bean: 165, barley: 180, corn: 85, avocado: 70 } },
  ],
  [
    { name: 'Лосось с картофелем', foods: { salmon: 140, potato: 230, broccoli: 150, oil: 6 } },
    { name: 'Куриная грудка с пастой', foods: { chicken: 115, pasta: 190, tomato: 150, oil: 10 } },
    {
      name: 'Картофель с творогом и салатом',
      foods: { potato: 260, curd: 180, tomato: 130, cucumber: 100, oil: 12 },
    },
    {
      name: 'Рис с яйцом и брокколи',
      foods: { rice: 200, egg: 100, broccoli: 140, cheese: 30, oil: 5 },
    },
    {
      name: 'Гречка с овощами и сыром',
      foods: { buckwheat: 250, broccoli: 160, carrot: 90, cheese: 50, oil: 6 },
    },
    {
      name: 'Креветки с киноа и шпинатом',
      foods: { shrimp: 125, quinoa: 210, spinach: 75, avocado: 95 },
    },
    { name: 'Индейка с пшеном и тыквой', foods: { turkey: 110, millet: 210, pumpkin: 140, oil: 13 } },
    {
      name: 'Салат с тунцом и фасолью',
      foods: { tuna: 105, bean: 145, corn: 85, pepper: 105, oil: 14 },
    },
    {
      name: 'Булгур с нутом и кабачком',
      foods: { bulgur: 200, chickpea: 150, zucchini: 140, seed: 20 },
    },
    { name: 'Запечённый батат с рикоттой', foods: { sweetpotato: 235, ricotta: 140, peas: 100 } },
    { name: 'Перловка с тофу и перцем', foods: { barley: 190, tofu: 145, pepper: 110, oil: 7 } },
  ],
  [
    { name: 'Йогурт с черникой и орехами', foods: { yogurt: 160, berry: 100, walnut: 18 } },
    { name: 'Творог с грушей и черникой', foods: { curd: 145, pear: 140, berry: 55 } },
    { name: 'Йогурт с клубникой и бананом', foods: { yogurt: 160, strawberry: 120, banana: 120 } },
    { name: 'Яблоко с миндалём и кефиром', foods: { apple: 165, almond: 22, kefir: 120 } },
    { name: 'Сырный тост с томатами', foods: { bread: 60, cheese: 30, tomato: 80 } },
    { name: 'Кефир с манго и семечками', foods: { kefir: 220, mango: 150, seed: 15 } },
    { name: 'Рикотта с персиком и сливой', foods: { ricotta: 95, peach: 125, plum: 90 } },
    { name: 'Киви с грушей и грецким орехом', foods: { kiwi: 110, pear: 130, walnut: 18 } },
    { name: 'Фруктовый салат с виноградом и йогуртом', foods: { grape: 110, orange: 115, yogurt: 170 } },
    { name: 'Тост с нутом и сладким перцем', foods: { rye: 45, chickpea: 75, pepper: 90 } },
    { name: 'Творог с малиной и киви', foods: { curd: 135, raspberry: 75, kiwi: 100 } },
  ],
];
const softRecipes: Recipe[][] = [
  [
    { name: 'Мягкая овсянка с банановым пюре', foods: { oat: 160, banana: 70, yogurt: 55, oil: 3 } },
    { name: 'Рисовая каша с яблочным пюре', foods: { rice: 90, milk: 90, puree: 65, oil: 3 } },
    {
      name: 'Разварённое пшено с тыквенным пюре',
      foods: { millet: 110, pumpkin: 85, milk: 75, oil: 4 },
    },
    {
      name: 'Мягкая гречка с протёртой грушей',
      foods: { buckwheat: 120, pear: 70, yogurt: 65, oil: 3 },
    },
    { name: 'Разварённая киноа с протёртым персиком', foods: { quinoa: 130, peach: 85, ricotta: 55 } },
    { name: 'Овсяная каша с пюре из манго', foods: { oat: 165, mango: 70, milk: 80, avocado: 40 } },
  ],
  [
    { name: 'Рис с размятой брокколи и яйцом', foods: { rice: 100, broccoli: 65, egg: 40, oil: 6 } },
    { name: 'Картофельное пюре с творогом', foods: { potato: 145, curd: 65, milk: 35, oil: 6 } },
    { name: 'Пюре из курицы с рисом', foods: { chicken: 40, rice: 95, broccoli: 65, oil: 5 } },
    {
      name: 'Пюре из индейки, батата и кабачка',
      foods: { turkey: 45, sweetpotato: 145, zucchini: 65, oil: 5 },
    },
    { name: 'Пюре из чечевицы с тыквой', foods: { lentil: 100, pumpkin: 70, potato: 70, oil: 6 } },
    { name: 'Пюре из батата, горошка и тофу', foods: { sweetpotato: 160, peas: 75, tofu: 85 } },
    {
      name: 'Разваренная гречка с кабачком и рикоттой',
      foods: { buckwheat: 160, zucchini: 75, ricotta: 85 },
    },
    { name: 'Пюре из нута с морковью и рисом', foods: { chickpea: 115, carrot: 70, rice: 95 } },
  ],
  [
    { name: 'Разваренная гречка с размятым яйцом', foods: { buckwheat: 125, egg: 40, oil: 5 } },
    { name: 'Пюре из картофеля и брокколи', foods: { potato: 145, broccoli: 55, yogurt: 60, oil: 6 } },
    { name: 'Пюре из картофеля с лососем без костей', foods: { salmon: 45, potato: 130, oil: 3 } },
    { name: 'Мягкий кускус с кабачковым пюре', foods: { couscous: 105, zucchini: 80, ricotta: 40 } },
    { name: 'Разваренная рисовая каша с тыквой', foods: { rice: 100, milk: 80, pumpkin: 65, oil: 4 } },
    { name: 'Мягкое пшено с пюре из свёклы и тофу', foods: { millet: 120, beet: 55, tofu: 70 } },
    { name: 'Пюре из фасоли с бататом и авокадо', foods: { bean: 95, sweetpotato: 120, avocado: 50 } },
  ],
  [
    { name: 'Йогурт с размятым бананом и персиком', foods: { yogurt: 90, banana: 55, peach: 40 } },
    { name: 'Протёртый творог с грушей и яблочным пюре', foods: { curd: 55, puree: 75, pear: 35 } },
    { name: 'Протёртые персик и груша с рикоттой', foods: { peach: 70, pear: 60, ricotta: 45 } },
    { name: 'Пюре из манго и авокадо с йогуртом', foods: { mango: 60, avocado: 35, yogurt: 50 } },
    { name: 'Банановое пюре с творогом и сливой', foods: { banana: 65, curd: 85, plum: 50 } },
    { name: 'Протёртая груша с овсянкой и кефиром', foods: { pear: 85, oat: 90, kefir: 75 } },
  ],
];
export const shares = [0.25, 0.33, 0.28, 0.14];
export const keys = ['kcal', 'protein', 'fat', 'carbs'] as const;
export function valuesFor(items: Serving[]): Nutrients {
  const result = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  for (const { product, weight } of items)
    for (const key of keys) result[key] += (product[key] * weight) / 100;
  return result;
}
function sum(dishes: Dish[]) {
  return valuesFor(dishes.flatMap((d) => d.items));
}
function options(meal: number, prefs: Preferences) {
  const available = prefs.soft ? softRecipes[meal] : recipes[meal];
  const meatAndFish = ['salmon', 'chicken', 'beef', 'turkey', 'cod', 'tuna', 'shrimp'];
  return available.filter((recipe) => {
    const foods = recipe.foods;
    if (prefs.noNuts && (foods['almond'] || foods['walnut'])) return false;
    if (prefs.vegetarian && meatAndFish.some((id) => foods[id])) return false;
    return true;
  });
}
export function recentProducts(entries: Pick<Entry, 'date' | 'productId'>[], date: string) {
  const end = Date.parse(date);
  const recent = new Map<string, number>();
  const visited = new Set<string>();
  for (const { date: day, productId } of entries) {
    const days = (end - Date.parse(day)) / 86400000;
    const key = day + productId;
    if (days >= 1 && days <= 3 && !visited.has(key)) {
      visited.add(key);
      recent.set(productId, (recent.get(productId) ?? 0) + 1 / days);
    }
  }
  return recent;
}

function fit(items: Serving[], target: number) {
  const delta = target - items.reduce((v, i) => v + i.product.kcal * i.weight, 0);
  if (!delta) return true;
  const adjustable = items.filter((i) => i.product.id !== 'egg').sort((a, b) => b.weight - a.weight);
  let cost = Infinity;
  let changes: [Serving, number][] = [];
  for (let a = 0; a < adjustable.length; a++) {
    for (let b = a + 1; b < adjustable.length; b++) {
      const first = adjustable[a],
        second = adjustable[b];
      const range = Math.min(42, Math.floor(first.weight * 0.3));
      for (let c = b; c < adjustable.length; c++) {
        const third = adjustable[c];
        const radius = c === b ? 0 : Math.min(9, Math.floor(third.weight * 0.3));
        for (let z = -radius; z <= radius; z++) {
          const rest = delta - z * third.product.kcal;
          for (let x = -range; x <= range; x++) {
            const y = (rest - x * first.product.kcal) / second.product.kcal;
            if (!Number.isInteger(y) || Math.abs(y) > second.weight * 0.3) continue;
            const score = (x / first.weight) ** 2 + (y / second.weight) ** 2 + (z / third.weight) ** 2;
            if (score < cost) {
              cost = score;
              changes = [
                [first, x],
                [second, y],
                [third, z],
              ];
            }
          }
        }
      }
    }
  }
  for (const [item, change] of changes) item.weight += change;
  return changes.length > 0;
}

function scale(
  r: Recipe,
  meal: number,
  target: number,
  products: Map<string, Product>,
  small: boolean,
): Dish | null {
  const items = Object.entries(r.foods).map(([id, weight]) => ({ product: products.get(id)!, weight }));
  const ratio = target / (100 * valuesFor(items).kcal);
  if (ratio < 0.25 || ratio > 2.85) return null;
  for (const item of items) {
    let step = 5;
    if (item.product.id === 'oil') step = 1;
    if (item.product.id === 'egg' && !small) step = 50;
    item.weight = Math.max(step, Math.round((item.weight * ratio) / step) * step);
  }
  if (!fit(items, target)) return null;
  return { meal, name: r.name, items, values: valuesFor(items), existing: false };
}

export function generateMenu(
  goals: Nutrients,
  products: Map<string, Product>,
  existing: Serving[][],
  prefs: Preferences,
  previous: Dish[] = [],
  locks: number[] = [],
  swap?: number,
  seen: string[][] = [],
): Menu {
  const fixed: Dish[] = [];
  const free: number[] = [];
  for (let i = 0; i < 4; i++) {
    const items = existing[i];
    if (items.length)
      fixed.push({ meal: i, existing: true, items, name: 'Уже в дневнике', values: valuesFor(items) });
    else if (previous[i] && (locks.includes(i) || (swap !== undefined && swap !== i)))
      fixed.push(previous[i]);
    else free.push(i);
  }
  const fixedValues = sum(fixed);
  const left = goals.kcal - fixedValues.kcal;
  const fraction = free.reduce((s, i) => s + shares[i], 0);
  function incomplete(warning: string): Menu {
    return { dishes: fixed, values: fixedValues, warning };
  }
  if (!free.length) return incomplete('Все приёмы пищи уже заполнены. Выберите другую дату.');
  if (left < goals.kcal * fraction * 0.48)
    return incomplete(
      'Для оставшихся блюд мало свободных калорий. Выберите другой день или добавьте порцию вручную.',
    );
  const cents = Math.round(left * 100);
  if (Math.abs(left * 100 - cents) > 1e-6)
    return incomplete(
      'С учётом записанных порций точная цель недостижима с шагом в один грамм. Измените порции или выберите другую дату.',
    );

  let remaining = cents;
  const previousIds = new Set(previous.flatMap((dish) => dish.items.map((item) => item.product.id)));
  const candidates: Candidate[][] = [];
  const small = prefs.soft || goals.kcal < 1500;
  for (const meal of free) {
    const isLast = meal === free[free.length - 1];
    const target = isLast ? remaining : Math.round((left * shares[meal]) / fraction) * 100;
    remaining -= target;

    const choices: Candidate[] = [];
    for (const recipe of options(meal, prefs)) {
      if (recipe.name === previous[meal]?.name) continue;
      if (Object.keys(recipe.foods).some((id) => !products.has(id))) continue;

      const dish = scale(recipe, meal, target, products, small);
      if (!dish) continue;

      let cost = seen[meal]?.includes(dish.name) ? 0.28 : 0;
      for (const item of dish.items) {
        const id = item.product.id;
        cost += 0.055 * (prefs.recent?.get(id) ?? 0);
        if (previousIds.has(id)) cost += 0.065;
      }
      choices.push({ dish, cost });
    }

    if (!choices.length) {
      return incomplete('Точно подобрать порции не удалось. Измените фильтры или выберите другой день.');
    }
    candidates.push(choices);
  }

  const dishes = chooseMenu(candidates, fixed, fixedValues, goals);
  const values = sum(dishes);
  if (Math.round(values.kcal * 1000) !== Math.round(goals.kcal * 1000))
    return incomplete('Нет варианта с точной калорийностью. Измените фильтры или выберите другую дату.');
  return { dishes, values, warning: '' };
}

interface Candidate {
  dish: Dish;
  cost: number;
}

function chooseMenu(candidates: Candidate[][], fixed: Dish[], fixedValues: Nutrients, goals: Nutrients) {
  const used = new Set(fixed.flatMap((d) => d.items.map((i) => i.product.id)));
  const selected: Dish[] = [];
  let bestScore = Infinity;
  let best: Dish[] = [];
  function choose(index: number, cost: number, protein: number, fat: number, carbs: number) {
    if (cost >= bestScore) return;
    if (index === candidates.length) {
      const score =
        cost +
        (protein / goals.protein - 1) ** 2 +
        (fat / goals.fat - 1) ** 2 +
        (carbs / goals.carbs - 1) ** 2;
      if (score < bestScore) {
        bestScore = score;
        best = [...fixed, ...selected];
      }
      return;
    }
    for (const option of candidates[index]) {
      const { dish } = option;
      let next = cost + option.cost;
      const added: string[] = [];
      for (const { product } of dish.items) {
        if (used.has(product.id)) next += 0.65;
        else {
          added.push(product.id);
          used.add(product.id);
        }
      }
      selected.push(dish);
      const n = dish.values;
      choose(index + 1, next, protein + n.protein, fat + n.fat, carbs + n.carbs);
      selected.pop();
      for (const id of added) used.delete(id);
    }
  }
  choose(0, 0, fixedValues.protein, fixedValues.fat, fixedValues.carbs);
  return best.sort((a, b) => a.meal - b.meal);
}
