import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRoles = route.data['roles'] as string[];

    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    if (!requiredRoles || this.authService.hasRole(requiredRoles)) {
      return true;
    }

    // Rediriger selon le rôle
    if (this.authService.isClient()) {
      this.router.navigate(['/client/dashboard']);
    } else if (this.authService.isEmployee()) {
      this.router.navigate(['/employee/dashboard']);
    } else if (this.authService.isAdmin()) {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/']);
    }

    return false;
  }
}
