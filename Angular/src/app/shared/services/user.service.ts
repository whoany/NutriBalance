import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { User } from '../interfaces/interfaces';
import type { Parameters } from './estimate';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private router = inject(Router);
  user = signal<User | null>(null);
  parameters?: Parameters;
  error = signal('');
  notice = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  notify(message: string) {
    clearTimeout(this.timer);
    this.notice.set(message);
    this.timer = setTimeout(() => this.notice.set(''), 3000);
  }

  async request<T>(method: string, path: string, body?: unknown) {
    this.error.set('');
    try {
      const request = this.http.request<T>(method, '/api/' + path, { body });
      return await firstValueFrom(request);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.user.set(null);
        this.parameters = undefined;
        void this.router.navigateByUrl('/auth/login');
      }
      const message = error instanceof HttpErrorResponse && error.error?.message;
      this.error.set(message || 'Не удалось связаться с сервером');
      return null;
    }
  }

  async update(method: string, path: string, body?: unknown) {
    const owner = this.user()?.email;
    const profile = await this.request<User>(method, path, body);
    if (!profile || owner !== this.user()?.email) return false;
    this.user.set(profile);
    return true;
  }
}
