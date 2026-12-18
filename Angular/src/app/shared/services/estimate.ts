import type { Nutrients } from '../interfaces/interfaces';

export const presets = [
  {
    id: 'loss',
    name: 'Похудение',
    caption: 'Умеренный дефицит',
    icon: 'trending-down',
    factor: 0.9,
    protein: 0.23,
    youthProtein: 0.18,
    youthCaption: 'Без дефицита',
  },
  {
    id: 'balance',
    name: 'Баланс',
    caption: 'Поддержание веса',
    icon: 'scale',
    factor: 1,
    protein: 0.2,
    youthProtein: 0.15,
    youthCaption: 'С учётом роста',
  },
  {
    id: 'gain',
    name: 'Набор массы',
    caption: 'Небольшой профицит',
    icon: 'dumbbell',
    factor: 1.07,
    protein: 0.22,
    youthProtein: 0.2,
    youthCaption: 'Без профицита',
  },
] as const;
export type Preset = (typeof presets)[number]['id'];
export const levels = ['Минимальная', 'Невысокая', 'Высокая', 'Очень высокая'];
export interface Parameters {
  sex: 'female' | 'male' | '';
  age: number | null;
  months?: number | null;
  height: number | null;
  weight: number | null;
  activity: number;
}
export interface Estimate {
  maintenance: number;
  goals: Nutrients;
  delta: number;
}


const coefficients = {
  female: [
    [584.9, -7.01, 5.72, 11.71],
    [575.77, -7.01, 6.6, 12.14],
    [710.25, -7.01, 6.54, 12.34],
    [511.83, -7.01, 9.07, 12.56],
  ],
  male: [
    [753.07, -10.83, 6.5, 14.1],
    [581.47, -10.83, 8.3, 14.94],
    [1004.82, -10.83, 6.52, 15.91],
    [-517.88, -10.83, 15.61, 19.11],
  ],
};


const youth = {
  female: [
    [55.59, -22.25, 8.43, 17.07],
    [-297.54, -22.25, 12.77, 14.73],
    [-189.55, -22.25, 11.74, 18.34],
    [-709.59, -22.25, 18.22, 14.25],
  ],
  male: [
    [-447.51, 3.68, 13.01, 13.15],
    [19.12, 3.68, 8.62, 20.28],
    [-388.19, 3.68, 12.66, 20.46],
    [-671.75, 3.68, 15.38, 23.25],
  ],
};

export function limits(age: number | null) {
  if (age !== null && age < 3) return { minHeight: 55, maxHeight: 120, minWeight: 5, maxWeight: 30 };
  if (age !== null && age < 6) return { minHeight: 75, maxHeight: 145, minWeight: 8, maxWeight: 45 };
  if (age !== null && age < 19) return { minHeight: 75, maxHeight: 220, minWeight: 8, maxWeight: 220 };
  return { minHeight: 130, maxHeight: 220, minWeight: 40, maxWeight: 220 };
}

export function balanceOnly(age: number | null) {
  return age !== null && age >= 0 && age < 14;
}

export function estimate(params: Parameters, mode: Preset): Estimate | string {
  const { age, height, weight, activity, sex, months = 0 } = params;
  if (age === 0) return 'До года составьте план кормлений вручную.';
  if (age !== null && (!Number.isInteger(age) || age < 0 || age > 125))
    return 'Укажите возраст в полных годах от 0 до 125.';
  if (age === null || height === null || weight === null || !sex)
    return 'Укажите пол, возраст, рост и вес, чтобы увидеть расчёт.';
  const child = age < 19;
  if (balanceOnly(age) && mode !== 'balance') return 'До 14 лет доступен режим «Баланс» с учётом роста.';
  const { minHeight, maxHeight, minWeight, maxWeight } = limits(age);
  if (!Number.isFinite(height) || height < minHeight || height > maxHeight)
    return `Укажите рост от ${minHeight} до ${maxHeight} см.`;
  if (!Number.isFinite(weight) || weight < minWeight || weight > maxWeight)
    return `Укажите вес от ${minWeight} до ${maxWeight} кг.`;
  if (age >= 3 && (!Number.isInteger(activity) || activity < 0 || activity > 3))
    return 'Выберите уровень активности.';
  if (!child) {
    const bmi = weight / (height / 100) ** 2;
    if (bmi < 18.5 || bmi >= 40)
      return 'При таком соотношении роста и веса лучше подобрать цели со специалистом. Готовые значения можно ввести вручную.';
    if (mode === 'loss' && bmi < 20)
      return 'При таком соотношении роста и веса автоматический дефицит отключён. Попробуйте «Баланс».';
  }
  let energy: number;
  if (age < 3) {
    if (months === null || !Number.isInteger(months) || months < 0 || months > 11)
      return 'Укажите от 0 до 11 месяцев после последнего дня рождения.';
    const years = age + months / 12;
    energy =
      sex === 'male'
        ? -716.45 - years + 17.82 * height + 15.06 * weight + 20
        : -69.15 + 80 * years + 2.65 * height + 54.15 * weight + 15;
  } else {
    const [base, y, h, w] = (child ? youth : coefficients)[sex][activity];
    energy = base + y * age + h * height + w * weight;
    if (child) {
      const growth = sex === 'male' ? [20, 15, 25, 20] : [15, 15, 30, 20];
      energy += growth[age < 4 ? 0 : age < 9 ? 1 : age < 14 ? 2 : 3];
    }
  }
  const maintenance = Math.round(energy);
  const preset = presets.find((p) => p.id === mode)!;

  const kcal = child ? maintenance : Math.round(maintenance * preset.factor);
  const lower = age < 3 ? 650 : child ? 900 : mode === 'balance' ? 1100 : 1500;
  if (!child && mode === 'loss' && kcal < lower && maintenance >= 1100)
    return 'Для режима «Похудение» расчёт ниже диапазона меню. Выберите «Баланс».';
  if (kcal < lower || kcal > 4200)
    return `Расчёт вне диапазона меню (${lower}–4200 ккал). Проверьте данные или задайте цели со специалистом.`;
  const protein = Math.round((kcal * (child ? preset.youthProtein : preset.protein)) / 4);
  const fat = Math.round((kcal * (age < 4 ? 0.35 : 0.3)) / 9);
  const carbs = Math.round((kcal - 4 * protein - 9 * fat) / 4);
  return { maintenance, goals: { kcal, protein, fat, carbs }, delta: kcal - maintenance };
}
