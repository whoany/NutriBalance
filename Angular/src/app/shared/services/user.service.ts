import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import type { User, Nutrients } from '../interfaces/interfaces';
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

  addEntry(entry: { productId: string; weight: number; meal: number; date: string }) {
    const response = this.http.post<User>('/api/rations', entry);
    return this.saveProfile(response);
  }

  changeWeight(id: string, weight: number) {
    const response = this.http.put<User>('/api/rations/' + id, { weight });
    return this.saveProfile(response);
  }

  deleteEntry(id: string) {
    const response = this.http.delete<User>('/api/rations/' + id);
    return this.saveProfile(response);
  }

  addPlan(plan: object) {
    const response = this.http.post<User>('/api/rations/plan', plan);
    return this.saveProfile(response);
  }

  createProduct(product: object) {
    const response = this.http.post<User>('/api/products', product);
    return this.saveProfile(response);
  }

  saveGoals(goals: Nutrients) {
    const response = this.http.put<User>('/api/users/goals', goals);
    return this.saveProfile(response);
  }

  loadProfile() {
    const response = this.http.get<User>('/api/users/me');
    return this.saveProfile(response);
  }

  changePassword(data: object) {
    const response = this.http.put<User>('/api/users/password', data);
    return this.saveProfile(response);
  }

  private async saveProfile(response: Observable<User>) {
    const owner = this.user()?.email;
    const profile = await this.result(response);
    if (!profile || owner !== this.user()?.email) return false;
    this.user.set(profile);
    return true;
  }

  async result<T>(response: Observable<T>) {
    this.error.set('');
    try {
      return await firstValueFrom(response);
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
}
