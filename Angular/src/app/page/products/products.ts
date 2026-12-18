import { ProductService } from '../../shared/services/product.service';
import { UserService } from '../../shared/services/user.service';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RationService } from '../../shared/services/ration.service';
import { Icon } from '../../shared/components/icon/icon';
import { fmt, fields, Product } from '../../shared/interfaces/interfaces';
import { NutrientInputs } from '../../shared/components/nutrient-inputs/nutrient-inputs';
@Component({
  imports: [Icon, ReactiveFormsModule, NutrientInputs],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  ration = inject(RationService);
  catalog = inject(ProductService);
  users = inject(UserService);
  router = inject(Router);
  query = signal('');
  fmt = fmt;
  fields = fields;
  results = computed(() => this.catalog.search(this.query()));
  form = inject(FormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
    kcal: [null, Validators.required],
    protein: [null, Validators.required],
    fat: [null, Validators.required],
    carbs: [null, Validators.required],
  });
  use(product: Product) {
    this.ration.selectedProduct = product;
    void this.router.navigateByUrl('/');
  }
  async save() {
    if (this.form.invalid) return;
    if (await this.users.createProduct(this.form.getRawValue())) {
      this.query.set('');
      this.form.reset();
      this.users.notify('Продукт добавлен в каталог');
      window.scrollTo(0, 0);
    }
  }
}
