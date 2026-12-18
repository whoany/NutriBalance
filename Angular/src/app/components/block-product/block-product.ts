import { Component, computed, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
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
  r = inject(RationService);
  fmt = fmt;
  fields = fields;
  meals = meals;
  @ViewChild('search') search!: ElementRef<HTMLInputElement>;
  chosen = signal<Product | undefined>(this.r.products.index().get(this.r.preselected()));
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
  matches = computed(() => this.r.products.search(this.query()));
  preview = computed(() => {
    const p = this.chosen();
    const w = this.weight();
    return p && Number.isInteger(w) && w > 0 && w <= 10000 ? this.r.nutrition.portion(p, w) : null;
  });
  constructor() {
    this.r.preselected.set('');
  }
  focus(meal: number) {
    this.form.controls.meal.setValue(meal);
    this.search.nativeElement.focus();
    this.search.nativeElement.select();
    this.search.nativeElement.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  pick(p?: Product) {
    this.chosen.set(p);
    this.form.controls.text.setValue(p?.name || '');
  }
  async save() {
    const p = this.chosen();
    if (!p || !this.preview() || this.form.invalid) return;
    const { weight, meal } = this.form.getRawValue();
    if (
      await this.r.users.update('rations', 'POST', {
        productId: p.id,
        weight,
        meal,
        date: this.r.date(),
      })
    ) {
      this.r.users.notify('Продукт добавлен в рацион');
      this.pick();
      this.form.controls.weight.setValue(100);
    }
  }
}
