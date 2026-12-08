// Hand-written: sends visitors who have not verified an email to the login screen.
import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { isSignedIn } from './auth-store';

// Lets a page open only when this browser has verified an email; otherwise goes to /login
export const signedInGuard: CanActivateChildFn = () => {
  return isSignedIn() ? true : inject(Router).createUrlTree(['/login']);
};
