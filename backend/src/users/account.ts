import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { Account } from '../shared/database/models';

export const adminEmail = 'admin@nutribalance.local';

export function setPassword(user: Account, password: string) {
  user.salt = randomBytes(16).toString('hex');
  user.hash = scryptSync(password, user.salt, 64).toString('hex');
}

export function matches(user: Account, password: string) {
  return timingSafeEqual(scryptSync(password, user.salt, 64), Buffer.from(user.hash, 'hex'));
}

export function newUser(name: string, email: string): Account {
  return {
    id: randomUUID(),
    role: 'user',
    name,
    email,
    hash: '',
    salt: '',
    entries: [],
    products: [],
    goals: { kcal: 2200, protein: 120, fat: 80, carbs: 250 },
  };
}


export function demoUser(date: string) {
  const user = newUser('Александра', '');
  user.demo = true;
  const sample: [number, string, number][] = [
    [0, 'oat', 250],
    [0, 'banana', 120],
    [0, 'egg', 100],
    [1, 'chicken', 180],
    [1, 'rice', 180],
    [1, 'avocado', 80],
    [3, 'yogurt', 180],
    [3, 'berry', 100],
  ];
  for (const days of [0, 1, 3]) {
    const day = new Date(Date.parse(date) - days * 86400000).toISOString().slice(0, 10);
    for (const [meal, productId, weight] of sample.slice(0, 8 - days)) {
      user.entries.push({ id: randomUUID(), date: day, meal, productId, weight });
    }
  }
  return user;
}
