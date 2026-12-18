import { RouterLink } from '@angular/router';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../shared/services/user.service';
import { AuthService } from '../../shared/services/auth.service';
import { NutrientInputs } from '../../shared/components/nutrient-inputs/nutrient-inputs';
@Component({ imports: [RouterLink, ReactiveFormsModule, NutrientInputs], templateUrl: './profile.html' })
export class Profile {
  users = inject(UserService);
  auth = inject(AuthService);
  private g = this.users.user()!.goals;
  form = inject(FormBuilder).nonNullable.group({
    kcal: [this.g.kcal, Validators.required],
    protein: [this.g.protein, Validators.required],
    fat: [this.g.fat, Validators.required],
    carbs: [this.g.carbs, Validators.required],
  });
  async save() {
    if (this.form.invalid) return;
    if (await this.users.update('PUT', 'users/goals', this.form.getRawValue()))
      this.users.notify('Цели сохранены');
  }
}
