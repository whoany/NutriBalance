import type { Parameters } from './estimate';
import { signal, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HTTPService } from './http.service';
import { User } from '../interfaces/interfaces';
@Injectable({ providedIn: 'root' })
export class UserService {
  parameters?: Parameters;
  private api = inject(HTTPService);
  private router = inject(Router);
  user = signal<User | null>(null);
  busy = signal(false);
  error = signal('');
  notice = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  notify(message: string) {
    clearTimeout(this.timer);
    this.notice.set(message);
    this.timer = setTimeout(() => this.notice.set(''), 3000);
  }
  handleError(e: any) {
    if (e.status === 401) {
      this.parameters = undefined;
      this.user.set(null);
      void this.router.navigateByUrl('/auth/login');
    }
    this.error.set(e.error?.message || 'Не удалось связаться с сервером');
  }
  async update(path: string, method = 'GET', body?: unknown) {
    if (this.busy()) return false;
    this.busy.set(true);
    this.error.set('');
    try {
      const result = await this.api.request(path, method, body);
      if (['users/logout', 'users/demo', 'users/login', 'users/register'].includes(path))
        this.parameters = undefined;
      this.user.set(path === 'users/logout' ? null : result);
      return true;
    } catch (e: any) {
      this.handleError(e);
      return false;
    } finally {
      this.busy.set(false);
    }
  }
}
