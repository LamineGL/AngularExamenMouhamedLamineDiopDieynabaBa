import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    // Vérifier si l'utilisateur est déjà connecté
    if (this.authService.isAuthenticated()) {
      console.log('Utilisateur déjà connecté, redirection...');
      this.redirectBasedOnRole();
    }
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  private redirectBasedOnRole(): void {
    console.log('=== DÉBUT REDIRECTION ===');

    const user = this.authService.getCurrentUser();
    const role = this.authService.getUserRole();

    console.log('Objet utilisateur complet:', user);
    console.log('Rôle extrait:', role);

    if (!role) {
      console.error('ERREUR: Aucun rôle trouvé');
      this.authService.logout();
      return;
    }

    const roleNormalized = role.toLowerCase();
    console.log('Rôle normalisé:', roleNormalized);

    if (roleNormalized.includes('admin')) {
      console.log('Redirection vers /admin');
      this.router.navigate(['/admin']);
    } else if (roleNormalized.includes('client')) {
      console.log('Redirection vers /client');
      this.router.navigate(['/client']);
    } else if (roleNormalized.includes('employe') || roleNormalized.includes('employee')) {
      console.log('Redirection vers /employe');
      this.router.navigate(['/employe']);
    } else {
      console.error('Rôle inconnu:', role);
      this.authService.logout();
    }
  }

  // ✅ MÉTHODE CORRIGÉE POUR ASYNC/AWAIT (compatible avec votre AuthService)
  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      // ✅ Récupération directe des valeurs du formulaire
      const email = this.loginForm.value.email || '';
      const password = this.loginForm.value.password || '';

      console.log('Tentative de connexion avec:', {
        email: email,
        password: '***'
      });

      // ✅ Appel ASYNC de la méthode login (pas de .subscribe())
      const response = await this.authService.login({ email, password });

      console.log('=== APRÈS CONNEXION ===');
      console.log('Réponse de connexion:', response);

      const userStored = this.authService.getCurrentUser();
      const tokenStored = this.authService.getToken();

      console.log('Utilisateur stocké après connexion:', userStored);
      console.log('Token stocké après connexion:', tokenStored ? 'Présent' : 'Absent');

      if (!userStored) {
        console.error('PROBLÈME: Utilisateur non stocké après connexion');
        this.errorMessage = 'Erreur de stockage des données utilisateur';
        return;
      }

      if (!tokenStored) {
        console.error('PROBLÈME: Token non stocké après connexion');
        this.errorMessage = 'Erreur de stockage du token';
        return;
      }

      // Redirection basée sur le rôle
      this.redirectBasedOnRole();

    } catch (error: any) {
      console.error('Erreur de connexion:', error);

      // Gestion des erreurs axios
      if (error.response?.data?.message) {
        this.errorMessage = error.response.data.message;
      } else if (error.message) {
        this.errorMessage = error.message;
      } else {
        this.errorMessage = 'Email ou mot de passe incorrect';
      }
    } finally {
      this.isLoading = false;
    }
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }
}
