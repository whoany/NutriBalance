import { computed, inject, Injectable } from '@angular/core';
import { UserService } from './user.service';
@Injectable({ providedIn: 'root' })
export class ProductService {
  private users = inject(UserService);
  products = computed(() => this.users.user()?.products || []);
  index = computed(() => new Map(this.products().map((p) => [p.id, p])));

  private normalize(text: string) {
    return text.trim().toLowerCase().replaceAll('ё', 'е');
  }

  search(text: string) {
    const query = this.normalize(text);
    return this.products().filter((product) => this.normalize(product.name).includes(query));
  }
}
