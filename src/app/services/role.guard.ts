import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { User } from '../models/user.model';

/**
 * Builds a route guard that only allows logged-in users whose role is in `roles`.
 * Unauthenticated users are sent to /login (with a returnUrl); logged-in users
 * with the wrong role are sent to the home page.
 */
export function roleGuard(roles: User['role'][]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const user = auth.currentUser();
    if (!user) {
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    }
    if (!roles.includes(user.role)) {
      return router.createUrlTree(['/']);
    }
    return true;
  };
}
