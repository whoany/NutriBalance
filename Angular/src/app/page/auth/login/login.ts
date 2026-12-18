import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '../../../shared/components/icon/icon';
import { AuthService } from '../../../shared/services/auth.service';
@Component({
  imports: [RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './login.html',
  styleUrl: '../auth-styles.css',
})
export class Login {
  auth = inject(AuthService);
  show = signal(false);
  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.pattern(/.+@.+\..+/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });
  constructor() {
    this.auth.users.error.set('');
  }
  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    void this.auth.submit('login', this.form.getRawValue());
  }
}
