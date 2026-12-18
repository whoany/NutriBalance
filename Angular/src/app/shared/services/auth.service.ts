import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from './user.service';
import { localDate, User } from '../interfaces/interfaces';
import { RationService } from './ration.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  users = inject(UserService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private ration = inject(RationService);

  async login(data: unknown) {
    const user = await this.users.result(this.http.post<User>('/api/users/login', data));
    if (user) this.openAccount(user);
  }

  async register(data: unknown) {
    const user = await this.users.result(this.http.post<User>('/api/users/register', data));
    if (user) this.openAccount(user);
  }

  async demo() {
    const user = await this.users.result(this.http.post<User>('/api/users/demo', { date: localDate() }));
    if (user) this.openAccount(user);
  }

  private openAccount(user: User) {
    this.users.user.set(user);
    this.users.parameters = undefined;
    this.users.notice.set('');
    this.ration.date.set(localDate());
    this.ration.selectedProduct = undefined;
    const page = user.role === 'admin' ? '/admin' : '/';
    void this.router.navigateByUrl(page);
  }

  async logout() {
    const result = await this.users.result(this.http.post('/api/users/logout', null));
    if (!result) return;
    this.users.user.set(null);
    this.users.parameters = undefined;
    this.users.notice.set('');
    await this.router.navigateByUrl('/auth/login');
  }
}
