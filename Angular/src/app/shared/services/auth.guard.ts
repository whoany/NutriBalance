import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { UserService } from './user.service';
export const AuthGuard: CanActivateFn = async () => {
  const users = inject(UserService);
  const router = inject(Router);
  if (users.user() || (await users.update('users/me'))) return true;
  return router.createUrlTree(['/auth/login']);
};

export const AdminGuard: CanActivateFn = () => {
  const users = inject(UserService);
  return users.user()?.role === 'admin' || inject(Router).createUrlTree(['/']);
};

export const PasswordGuard: CanActivateFn = (route) => {
  const user = inject(UserService).user();
  return (
    !user?.temporaryPassword ||
    route.routeConfig?.path === 'admin' ||
    inject(Router).createUrlTree(['/admin'])
  );
};
