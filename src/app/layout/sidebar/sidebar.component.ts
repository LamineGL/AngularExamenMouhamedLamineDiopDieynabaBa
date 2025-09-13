import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
    currentUser: any = null;

  constructor(private authService: AuthService,  private router: Router) {}

  ngOnInit(): void {}

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isEmployee(): boolean {
    return this.authService.isEmployee();
  }

  isClient(): boolean {
    return this.authService.isClient();
  }

  async logout(): Promise<void> {
    try {
      console.log('Début de la déconnexion...');

      // Confirmer la déconnexion
      const confirmed = confirm('Êtes-vous sûr de vouloir vous déconnecter ?');
      if (!confirmed) {
        return;
      }

      // Appeler le service de déconnexion
      await this.authService.logout();

      console.log('Déconnexion réussie');

      // Nettoyer les données locales
      this.currentUser = null;

      // Rediriger vers la page de connexion
      await this.router.navigate(['/auth/login']);

      console.log('Redirection vers login effectuée');

    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);

      // Même en cas d'erreur, nettoyer localement et rediriger
      this.currentUser = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      await this.router.navigate(['/auth/login']);
    }
  }
}
