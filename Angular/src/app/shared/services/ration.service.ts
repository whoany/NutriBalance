import { computed, inject, Injectable, signal } from '@angular/core';
import { localDate, meals } from '../interfaces/interfaces';
import { UserService } from './user.service';
import { ProductService } from './product.service';
import { NutritionService } from './nutrition.service';
@Injectable({ providedIn: 'root' })
export class RationService {
  users = inject(UserService);
  products = inject(ProductService);
  nutrition = inject(NutritionService);
  date = signal(localDate());
  preselected = signal('');
  entries = computed(() =>
    (this.users.user()?.entries || []).map((e) => {
      const product = this.products.index().get(e.productId)!;
      return { ...e, product, values: this.nutrition.portion(product, e.weight) };
    }),
  );
  today = computed(() => this.entries().filter((e) => e.date === this.date()));
  summary = computed(() => this.nutrition.total(this.today().map((e) => e.values)));
  groups = computed(() =>
    meals.map((name, i) => {
      const items = this.today().filter((e) => e.meal === i);
      return { name, items, sum: this.nutrition.total(items.map((e) => e.values)) };
    }),
  );
}
