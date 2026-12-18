import { computed, inject, Injectable, signal } from '@angular/core';
import { localDate, meals } from '../interfaces/interfaces';
import { UserService } from './user.service';
import { ProductService } from './product.service';
import { portion, total } from './calculation';
@Injectable({ providedIn: 'root' })
export class RationService {
  users = inject(UserService);
  products = inject(ProductService);
  date = signal(localDate());
  preselected = signal('');
  entries = computed(() => {
    const records = this.users.user()?.entries ?? [];
    const products = this.products.index();
    return records.map((entry) => {
      const product = products.get(entry.productId)!;
      const values = portion(product, entry.weight);
      return { ...entry, product, values };
    });
  });

  today = computed(() => this.entries().filter((entry) => entry.date === this.date()));
  summary = computed(() => total(this.today().map((entry) => entry.values)));

  groups = computed(() =>
    meals.map((name, meal) => {
      const items = this.today().filter((entry) => entry.meal === meal);
      const sum = total(items.map((entry) => entry.values));
      return { name, items, sum };
    }),
  );
}
