import { computed, inject, Injectable } from '@angular/core';
import { UserService } from './user.service';
@Injectable({ providedIn: 'root' })
export class ProductService {
  private users = inject(UserService);
  products = computed(() => this.users.user()?.products || []);
  index = computed(() => new Map(this.products().map((p) => [p.id, p])));
  search(text: string) {
    const query = text.trim().toLowerCase().replaceAll('ё', 'е');
    return this.products().filter((p) => p.name.toLowerCase().replaceAll('ё', 'е').includes(query));
  }
}
