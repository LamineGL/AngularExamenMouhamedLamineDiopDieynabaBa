import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('HTTP Error:', error);

        switch (error.status) {
          case 401:
            // Token expiré ou invalide
            this.authService.logout();
            break;
          case 403:
            // Accès refusé
            this.router.navigate(['/forbidden']);
            break;
          case 404:
            // Ressource non trouvée
            console.warn('Ressource non trouvée:', error.url);
            break;
          case 422:
            // Erreurs de validation
            console.warn('Erreurs de validation:', error.error);
            break;
          case 500:
            // Erreur serveur
            console.error('Erreur serveur:', error.error);
            break;
        }

        return throwError(() => error);
      })
    );
  }
}
