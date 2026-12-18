export interface Nutrients {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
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
export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  blocked: boolean;
  entries: number;
  products: number;
}
export interface User {
  role: 'user' | 'admin';
  temporaryPassword: boolean;
  name: string;
  email: string;
  demo: boolean;
  goals: Nutrients;
  preset?: 'loss' | 'balance' | 'gain';
  products: Product[];
  entries: Entry[];
}
export const meals = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
export const fields = [
  { key: 'kcal', label: 'Энергия', unit: 'ккал', icon: 'flame' },
  { key: 'protein', label: 'Белки', unit: 'г', icon: 'beef' },
  { key: 'fat', label: 'Жиры', unit: 'г', icon: 'droplet' },
  { key: 'carbs', label: 'Углеводы', unit: 'г', icon: 'wheat' },
] as const;
export function localDate(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export function displayDate(date: string) {
  return new Date(date + 'T12:00:00')
    .toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
    .replace(' г.', '');
}
export function fmt(n: number) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(n);
}
