import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, Event } from '@angular/router';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'MLDBD_angular_boulangerie_appfront';
  showLayout = true;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Correction du typage pour les événements de navigation
    this.router.events
      .pipe(
        filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
      )
      .subscribe((event: NavigationEnd) => {
        // Routes où ne pas afficher le layout (navbar/sidebar)
        const noLayoutRoutes = ['/auth/login', '/auth/register'];
        this.showLayout = !noLayoutRoutes.includes(event.url);
      });
  }
}
