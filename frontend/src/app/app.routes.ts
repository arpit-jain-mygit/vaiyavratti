// All screens: the ported prototype routes, from the generated screen-routes.ts.
// The login route comes first: the generated list ends with a catch-all that goes home.
import { Routes } from '@angular/router';
import { screenRoutes } from './screens/screen-routes';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./auth/login.component').then((m) => m.LoginComponent) },
  ...screenRoutes,
];
