import { Routes } from '@angular/router';
import { AuthGuard, AdminGuard, PasswordGuard } from './shared/services/auth.guard';
import { Auth } from './page/auth/auth';
import { Login } from './page/auth/login/login';
import { Register } from './page/auth/register/register';
import { Dashboard } from './page/dashboard/dashboard';
import { ErrorPage } from './page/error/error';
export const routes: Routes = [
  {
    path: 'auth',
    component: Auth,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login },
      { path: 'register', component: Register },
    ],
  },
  {
    path: '',
    component: Dashboard,
    canActivate: [AuthGuard],
    canActivateChild: [PasswordGuard],
    children: [
      { path: '', loadComponent: () => import('./page/ration/ration').then((m) => m.Ration) },
      {
        path: 'products',
        loadComponent: () => import('./page/products/products').then((m) => m.Products),
      },
      { path: 'planner', loadComponent: () => import('./page/planner/planner').then((m) => m.Planner) },
      {
        path: 'admin',
        canActivate: [AdminGuard],
        loadComponent: () => import('./page/admin/admin').then((m) => m.Admin),
      },
      { path: 'profile', loadComponent: () => import('./page/profile/profile').then((m) => m.Profile) },
    ],
  },
  { path: '**', component: ErrorPage },
];
