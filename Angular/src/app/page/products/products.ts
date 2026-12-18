import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RationService } from '../../shared/services/ration.service';
import { Icon } from '../../shared/components/icon/icon';
import { fmt, fields } from '../../shared/interfaces/interfaces';
import { NutrientInputs } from '../../shared/components/nutrient-inputs/nutrient-inputs';
@Component({
  imports: [Icon, ReactiveFormsModule, NutrientInputs],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  ration = inject(RationService);
  router = inject(Router);
  query = signal('');
  fmt = fmt;
  fields = fields;
  results = computed(() => this.ration.products.search(this.query()));
  form = inject(FormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
    kcal: [null, Validators.required],
    protein: [null, Validators.required],
    fat: [null, Validators.required],
    carbs: [null, Validators.required],
  });
  use(id: string) {
    this.ration.preselected.set(id);
    void this.router.navigateByUrl('/');
  }
  async save() {
    if (this.form.invalid) return;
    if (await this.ration.users.update('POST', 'products', this.form.getRawValue())) {
      this.query.set('');
      this.form.reset();
      this.ration.users.notify('Продукт добавлен в каталог');
      window.scrollTo(0, 0);
    }
  }
}
