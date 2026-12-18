import { computed, inject, Injectable, signal } from '@angular/core';
import { localDate, meals, Product } from '../interfaces/interfaces';
import { UserService } from './user.service';
import { ProductService } from './product.service';
import { portion, total } from './calculation';

@Injectable({ providedIn: 'root' })
export class RationService {
  private users = inject(UserService);
  private catalog = inject(ProductService);
  date = signal(localDate());
  selectedProduct?: Product;

  entriesFor(date: string) {
    const entries = this.users.user()?.entries ?? [];
    const products = this.catalog.index();
    const items = [];

    for (const entry of entries) {
      if (entry.date !== date) continue;
      const product = products.get(entry.productId);
      if (!product) continue;

      const values = portion(product, entry.weight);
      items.push({ ...entry, product, values });
    }
    return items;
  }

  day = computed(() => this.entriesFor(this.date()));
  summary = computed(() => total(this.day()));

  groups = computed(() => {
    const groups = [];
    for (let meal = 0; meal < meals.length; meal++) {
      const items = this.day().filter((entry) => entry.meal === meal);
      groups.push({ name: meals[meal], items, sum: total(items) });
    }
    return groups;
  });
}
