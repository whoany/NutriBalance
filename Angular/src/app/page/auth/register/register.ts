import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '../../../shared/components/icon/icon';
import { AuthService } from '../../../shared/services/auth.service';
@Component({
  imports: [RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './register.html',
  styleUrl: '../auth-styles.css',
})
export class Register {
  auth = inject(AuthService);
  show = signal(false);
  form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(40)]],
    confirm: ['', Validators.required],
    email: ['', [Validators.required, Validators.email, Validators.pattern(/.+@.+\..+/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });
  constructor() {
    this.auth.users.error.set('');
  }
  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    if (this.form.controls.password.value !== this.form.controls.confirm.value) return;
    void this.auth.submit('register', this.form.getRawValue());
  }
}
