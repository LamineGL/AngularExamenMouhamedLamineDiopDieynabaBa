import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  currentUser: any = null;
  isMenuCollapsed = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Récupérer l'utilisateur actuel au chargement
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    if (this.authService.isAuthenticated()) {
      this.currentUser = this.authService.getCurrentUser();
      console.log('Utilisateur actuel dans navbar:', this.currentUser);
    }
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isEmployee(): boolean {
    return this.authService.isEmployee();
  }

  isClient(): boolean {
    return this.authService.isClient();
  }

  getUserName(): string {
    if (!this.currentUser) return 'Utilisateur';

    // Essayer différents champs pour le nom
    return this.currentUser.name ||
           this.currentUser.nom ||
           this.currentUser.prenom ||
           this.currentUser.email?.split('@')[0] ||
           'Utilisateur';
  }

  getUserRole(): string {
    const role = this.authService.getUserRole();
    return role || 'Utilisateur';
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

  toggleMenu(): void {
    this.isMenuCollapsed = !this.isMenuCollapsed;
  }

  // Méthode pour rafraîchir l'utilisateur si nécessaire
  refreshUser(): void {
    this.loadCurrentUser();
  }
}
