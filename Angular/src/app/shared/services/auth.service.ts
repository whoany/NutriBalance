import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from './user.service';
import { localDate } from '../interfaces/interfaces';
import { RationService } from './ration.service';
@Injectable({ providedIn: 'root' })
export class AuthService {
  users = inject(UserService);
  private router = inject(Router);
  private ration = inject(RationService);
  async submit(action: 'login' | 'register' | 'demo' | 'logout', data: unknown = {}) {
    if (
      await this.users.update(
        'users/' + action,
        'POST',
        action === 'demo' ? { date: localDate() } : data,
      )
    ) {
      this.ration.date.set(localDate());
      this.ration.preselected.set('');
      this.users.notice.set('');
      await this.router.navigateByUrl(
        action === 'logout' ? '/auth/login' : this.users.user()?.role === 'admin' ? '/admin' : '/',
      );
    }
  }
}
