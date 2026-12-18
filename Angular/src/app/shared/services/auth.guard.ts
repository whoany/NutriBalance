import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { UserService } from './user.service';
export const AuthGuard: CanActivateFn = async () => {
  const users = inject(UserService);
  const router = inject(Router);
  if (users.user()) return true;
  if (await users.update('GET', 'users/me')) return true;
  return router.createUrlTree(['/auth/login']);
};

export const AdminGuard: CanActivateFn = () => {
  const users = inject(UserService);
  if (users.user()?.role === 'admin') return true;
  return inject(Router).createUrlTree(['/']);
};

export const PasswordGuard: CanActivateFn = (route) => {
  const user = inject(UserService).user();
  if (!user?.temporaryPassword || route.routeConfig?.path === 'admin') return true;
  return inject(Router).createUrlTree(['/admin']);
};
