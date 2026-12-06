// All screens: the ported prototype routes, from the generated screen-routes.ts.
// The login route stays open. Every other screen needs a verified email first.
import { Routes } from '@angular/router';
import { signedInGuard } from './auth/signed-in.guard';
import { screenRoutes } from './screens/screen-routes';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./auth/login.component').then((m) => m.LoginComponent) },
  { path: '', canActivateChild: [signedInGuard], children: screenRoutes },
];
