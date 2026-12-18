import { Component, computed, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { portion } from '../../shared/services/calculation';
import { UserService } from '../../shared/services/user.service';
import { RationService } from '../../shared/services/ration.service';
import { Product, fmt, meals, fields } from '../../shared/interfaces/interfaces';
import { Icon } from '../../shared/components/icon/icon';
@Component({
  selector: 'block-product',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './block-product.html',
  styleUrl: './block-product.css',
})
export class BlockProduct {
  ration = inject(RationService);
  private users = inject(UserService);
  fmt = fmt;
  fields = fields;
  meals = meals;
  @ViewChild('search') search!: ElementRef<HTMLInputElement>;
  chosen = signal<Product | undefined>(this.ration.products.index().get(this.ration.preselected()));
  form = inject(FormBuilder).nonNullable.group({
    text: [this.chosen()?.name || ''],
    weight: [
      100,
      [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)],
    ],
    meal: [0],
  });
  query = toSignal(this.form.controls.text.valueChanges, {
    initialValue: this.form.controls.text.value,
  });
  weight = toSignal(this.form.controls.weight.valueChanges, { initialValue: 100 });
  matches = computed(() => this.ration.products.search(this.query()));
  preview = computed(() => {
    const product = this.chosen();
    const weight = this.weight();
    if (!product || this.form.controls.weight.invalid) return null;
    return portion(product, weight);
  });
  constructor() {
    this.ration.preselected.set('');
  }
  focus(meal: number) {
    this.form.controls.meal.setValue(meal);
    this.search.nativeElement.focus();
    this.search.nativeElement.select();
    this.search.nativeElement.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  pick(product?: Product) {
    this.chosen.set(product);
    this.form.controls.text.setValue(product?.name || '');
  }

  async save() {
    const product = this.chosen();
    if (!product || this.form.invalid) return;

    const { weight, meal } = this.form.getRawValue();
    const entry = { productId: product.id, weight, meal, date: this.ration.date() };
    this.pick();
    const saved = await this.users.update('POST', 'rations', entry);
    if (!saved) {
      if (!this.query()) this.pick(product);
      return;
    }
    if (!this.query()) this.form.controls.weight.setValue(100);
    this.users.notify('Продукт добавлен в рацион');
  }
}
