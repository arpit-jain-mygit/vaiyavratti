// Hand-written: lets the Aushadhi admin screen open only for the roles that may use it.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { savedRole } from './auth-store';

// Roles that may open the Aushadhi admin screen. Platform admin has full access.
const ALLOWED_ROLES = ['aushadhi_admin', 'platform_admin'];

// Sends anyone else to the home screen
export const aushadhiRoleGuard: CanActivateFn = () => {
  return ALLOWED_ROLES.includes(savedRole()) ? true : inject(Router).createUrlTree(['/home']);
};
