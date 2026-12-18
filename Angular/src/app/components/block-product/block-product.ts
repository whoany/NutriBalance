import { ProductService } from '../../shared/services/product.service';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { portion } from '../../shared/services/calculation';
import { UserService } from '../../shared/services/user.service';
import { RationService } from '../../shared/services/ration.service';
import { Product, fmt } from '../../shared/interfaces/interfaces';
import { Icon } from '../../shared/components/icon/icon';
@Component({
  selector: 'block-product',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './block-product.html',
  styleUrl: './block-product.css',
})
export class BlockProduct {
  ration = inject(RationService);
  catalog = inject(ProductService);
  private users = inject(UserService);
  chosen?: Product;

  formatNumber(value: number) {
    return fmt(value);
  }
  form = inject(FormBuilder).nonNullable.group({
    text: [''],
    weight: [
      100,
      [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)],
    ],
    meal: [0],
  });

  constructor() {
    if (this.ration.selectedProduct) {
      this.pick(this.ration.selectedProduct);
      this.ration.selectedProduct = undefined;
    }
  }

  get query() {
    return this.form.controls.text.value;
  }

  preview() {
    const product = this.chosen;
    if (!product || !this.form.valid) return null;
    return portion(product, this.form.controls.weight.value);
  }

  focus(meal: number) {
    if (this.form.disabled) return;
    this.form.controls.meal.setValue(meal);
    const search = document.getElementById('product-search');
    if (!(search instanceof HTMLInputElement)) return;
    search.focus();
    search.select();
    search.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  pick(product?: Product) {
    this.chosen = product;
    this.form.controls.text.setValue(product?.name || '');
  }

  async addProduct() {
    const product = this.chosen;
    if (!product || !this.form.valid) return;

    const entry = {
      productId: product.id,
      weight: this.form.controls.weight.value,
      meal: this.form.controls.meal.value,
      date: this.ration.date(),
    };

    this.form.disable();
    const saved = await this.users.addEntry(entry);
    this.form.enable();

    if (saved) {
      this.pick();
      this.form.controls.weight.reset();
      this.users.notify('Продукт добавлен в рацион');
    }
  }
}
