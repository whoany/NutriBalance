import { BadRequestException } from '@nestjs/common';
export interface Nutrients {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export type Preset = 'loss' | 'balance' | 'gain';
export interface Goals extends Nutrients {
  preset?: Preset;
}

export interface Product extends Nutrients {
  id: string;
  name: string;
}

export interface Entry {
  id: string;
  date: string;
  meal: number;
  productId: string;
  weight: number;
}

export interface Account {
  id: string;
  email: string;
  name: string;
  hash: string;
  salt: string;
  goals: Nutrients;
  preset?: Preset;
  products: Product[];
  entries: Entry[];
  demo?: boolean;
  role?: 'user' | 'admin';
  blocked?: boolean;
  temporaryPassword?: boolean;
}

export function check(valid: unknown, message = 'Проверьте введённые данные'): asserts valid {
  if (!valid) throw new BadRequestException(message);
}

export function validDate(day: string) {
  return (
    typeof day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    !Number.isNaN(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}

export function updateGoals(user: Account, goals: Nutrients, preset?: Preset) {
  check(
    goals && (preset === undefined || ['loss', 'balance', 'gain'].includes(preset)),
    'Неизвестный режим целей',
  );
  user.goals = nutrients(goals, true);
  user.preset = preset;
}

export function nutrients(body: Nutrients, goals = false): Nutrients {
  const { kcal, protein, fat, carbs } = body;
  const min = goals ? 0.1 : 0;
  const maxEnergy = goals ? 20000 : 1000;
  const maxGrams = goals ? 5000 : 100;

  for (const value of [kcal, protein, fat, carbs]) {
    check(
      Number.isFinite(value) && value >= min && Number.isInteger(value * 10),
      'Укажите значения с точностью до десятых',
    );
  }

  check(
    kcal <= maxEnergy && protein <= maxGrams && fat <= maxGrams && carbs <= maxGrams,
    'Значения превышают допустимый предел',
  );


  if (!goals) {
    check(
      protein + fat + carbs <= 100.000001,
      'Сумма белков, жиров и углеводов не может превышать 100 г',
    );
  }
  return { kcal, protein, fat, carbs };
}
