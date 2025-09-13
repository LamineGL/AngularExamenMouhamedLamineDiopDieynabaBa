// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { BehaviorSubject, Observable, tap } from 'rxjs';
// import { Router } from '@angular/router';
// import { User } from '../models/client.model';
// import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
// import { environment } from '../environments/environment';
// //import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthService {
//   //private readonly API_URL = 'http://127.0.0.1:8000/api';
//   private API_URL = environment.apiUrl;

//   private currentUserSubject = new BehaviorSubject<User | null>(null);
//   public currentUser$ = this.currentUserSubject.asObservable();

//   constructor(
//     private http: HttpClient,
//     private router: Router
//   ) {
//     // Vérifier si un token existe au démarrage
//     const token = this.getToken();
//     if (token) {
//       this.getUserProfile().subscribe({
//         next: (user) => this.currentUserSubject.next(user),
//         error: () => this.logout()
//       });
//     }
//   }

//   // register(data: RegisterRequest): Observable<AuthResponse> {
//   //   return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, data)
//   //     .pipe(
//   //       tap(response => {
//   //         this.saveToken(response.token);
//   //         this.currentUserSubject.next(response.user);
//   //       })
//   //     );
//   // }

//   login(credentials: LoginRequest): Observable<AuthResponse> {
//     return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
//       .pipe(
//         tap(response => {
//           this.saveToken(response.token);
//           this.currentUserSubject.next(response.user);
//         })
//       );
//   }

//   logout(): Observable<any> {
//     return this.http.post(`${this.API_URL}/auth/logout`, {})
//       .pipe(
//         tap(() => {
//           this.removeToken();
//           this.currentUserSubject.next(null);
//           this.router.navigate(['/auth/login']);
//         })
//       );
//   }

  // getUserProfile(): Observable<User> {
  //   return this.http.get<User>(`${this.API_URL}/auth/user`);
  // }

//   private saveToken(token: string): void {
//     localStorage.setItem('auth_token', token);
//   }

//   getToken(): string | null {
//     return localStorage.getItem('auth_token');
//   }

//   private removeToken(): void {
//     localStorage.removeItem('auth_token');
//   }

//   isAuthenticated(): boolean {
//     const token = this.getToken();
//     if (!token) return false;

//     try {
//       const payload = JSON.parse(atob(token.split('.')[1]));
//       return payload.exp > Date.now() / 1000;
//     } catch {
//       return !!token;
//     }
//   }

//   getCurrentUser(): User | null {
//     return this.currentUserSubject.value;
//   }

//   isAdmin(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 1;
//   }

//   isEmployee(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 2;
//   }

//   isClient(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 3;
//   }

//   hasRole(roles: string[]): boolean {
//     const user = this.getCurrentUser();
//     if (!user?.role) return false;
//     return roles.includes(user.role.nom);
//   }

//   getAuthHeaders(): { [key: string]: string } {
//     const token = this.getToken();
//     return token ? { 'Authorization': `Bearer ${token}` } : {};
//   }
// }


import { Injectable } from '@angular/core';
import axios from 'axios';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';

export interface User {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: string;
  password: string;
  password_confirmation?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8000/api';
  private API_URL = environment.apiUrl;

  constructor(private http : HttpClient) { }

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Récupérer le token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Stocker le token
  storeToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Récupérer l'utilisateur actuel
  getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Récupérer le rôle - CORRIGÉ
  getUserRole(): string | null {
    const user = this.getCurrentUser();
    console.log('Utilisateur récupéré pour le rôle:', user);

    if (!user) {
      console.log('Aucun utilisateur trouvé');
      return null;
    }

    // Vérifier différents champs possibles pour le rôle
    let role = null;

    if (user.role?.nom) {
      role = user.role.nom;
    } else if (user.role) {
      role = user.role;
    } else if (user.name) {
      role = user.name;
    } else if (user.role_name) {
      role = user.role_name;
    }

    console.log('Rôle extrait:', role);
    return role;
  }

  // Vérifier les rôles - CORRIGÉ
  hasRole(roles: string[]): boolean {
    const userRole = this.getUserRole();
    console.log('Vérification rôle utilisateur:', userRole, 'contre rôles attendus:', roles);

    if (!userRole) return false;
    return roles.includes(userRole);
  }

  // Connexion - CORRIGÉ pour gérer access_token
  async login(credentials: LoginCredentials) {
    try {
      const response = await axios.post(`${this.baseUrl}/auth/login`, credentials);

      console.log('Réponse complète de connexion:', response.data);

      // Gérer différents formats de réponse
      const data = response.data;
      let token = null;
      let user = null;

      // Essayer différents noms de champs pour le token
      if (data.access_token) {
        token = data.access_token;
      } else if (data.token) {
        token = data.token;
      }

      // Récupérer l'utilisateur
      if (data.user) {
        user = data.user;
      }

      console.log('Token extrait:', token);
      console.log('Utilisateur extrait:', user);

      // Sauvegarder si on a les deux
      if (token && user) {
        this.storeToken(token);
        localStorage.setItem('user', JSON.stringify(user));
        console.log('Utilisateur et token sauvegardés avec succès');
      } else {
        console.error('Token ou utilisateur manquant dans la réponse');
        throw new Error('Réponse de connexion incomplète');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      throw error;
    }
  }

  // Inscription
  async register(user: User) {
    try {
      const response = await axios.post(`${this.baseUrl}/register`, user);

      // Même logique pour l'inscription
      const data = response.data;
      let token = null;
      let userData = null;

      if (data.access_token) {
        token = data.access_token;
      } else if (data.token) {
        token = data.token;
      }

      if (data.user) {
        userData = data.user;
      }

      if (token && userData) {
        this.storeToken(token);
        localStorage.setItem('user', JSON.stringify(userData));
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      throw error;
    }
  }

  // Déconnexion
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        console.log('Envoi de la requête de déconnexion...');
        await axios.post(`${this.baseUrl}/auth/logout`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        console.log('Déconnexion API réussie');
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion API (continuons quand même):', error);
      // On continue même si l'API échoue
    } finally {
      // Nettoyer le localStorage dans tous les cas
      console.log('Nettoyage du localStorage...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      console.log('localStorage nettoyé');
    }
  }

  // Méthodes de vérification de rôle - MISES À JOUR
  isAdmin(): boolean {
    return this.hasRole(['Admin', 'admin', 'ADMIN', 'Administrateur']);
  }

  isEmployee(): boolean {
    return this.hasRole(['Employe', 'Employee', 'employe', 'employee', 'Employé']);
  }

  isClient(): boolean {
    return this.hasRole(['Client', 'client', 'CLIENT']);
  }

  async deleteUser(userId: number) {
    try {
      const token = this.getToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié.');
      }

      const response = await axios.delete(`${this.baseUrl}/delete/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      throw error;
    }
  }

  async getUsers() {
    try {
      const token = this.getToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié.');
      }

      const response = await axios.get(`${this.baseUrl}/getAll`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      console.log('Réponse API getUsers:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      throw error;
    }
  }

  async createUser(user: User) {
    try {
      const token = this.getToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié.');
      }

      const response = await axios.post(`${this.baseUrl}/register`, user, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw error;
    }
  }

  getUserProfile(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/auth/user`);
  }

  getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
}


// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { BehaviorSubject, Observable, tap } from 'rxjs';
// import { Router } from '@angular/router';
// import { User } from '../models/client.model';
// import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthService {
//   private readonly API_URL = 'http://127.0.0.1:8000/api';
//   private currentUserSubject = new BehaviorSubject<User | null>(null);
//   public currentUser$ = this.currentUserSubject.asObservable();

//   constructor(
//     private http: HttpClient,
//     private router: Router
//   ) {
//     const token = this.getToken();
//     if (token) {
//       this.getUserProfile().subscribe({
//         next: (user) => this.currentUserSubject.next(user),
//         error: () => this.logout()
//       });
//     }
//   }

//   register(data: RegisterRequest): Observable<AuthResponse> {
//     return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, data)
//       .pipe(
//         tap(response => {
//           this.saveToken(response.token);
//           this.currentUserSubject.next(response.user);
//         })
//       );
//   }

//   // CORRECTION: Utiliser /auth/login au lieu de /login
//   login(credentials: LoginRequest): Observable<AuthResponse> {
//     return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
//       .pipe(
//         tap(response => {
//           this.saveToken(response.token);
//           this.currentUserSubject.next(response.user);
//         })
//       );
//   }

//   logout(): Observable<any> {
//     return this.http.post(`${this.API_URL}/auth/logout`, {})
//       .pipe(
//         tap(() => {
//           this.removeToken();
//           this.currentUserSubject.next(null);
//           this.router.navigate(['/auth/login']);
//         })
//       );
//   }

//   getUserProfile(): Observable<User> {
//     return this.http.get<User>(`${this.API_URL}/auth/user`);
//   }
//   getUserRole(): string {
//   const user = this.getCurrentUser();
//   if (!user) return '';

//   // Selon votre structure de rôles
//   if (user.role_id === 1) return 'Admin';
//   if (user.role_id === 2) return 'Employé';
//   if (user.role_id === 3) return 'Client';

//   return user.role?.nom || '';
// }

//   private saveToken(token: string): void {
//     localStorage.setItem('auth_token', token);
//   }

//   getToken(): string | null {
//     return localStorage.getItem('auth_token');
//   }

//   private removeToken(): void {
//     localStorage.removeItem('auth_token');
//   }

//   isAuthenticated(): boolean {
//     const token = this.getToken();
//     if (!token) return false;

//     try {
//       const payload = JSON.parse(atob(token.split('.')[1]));
//       return payload.exp > Date.now() / 1000;
//     } catch {
//       return !!token;
//     }
//   }

//   getCurrentUser(): User | null {
//     return this.currentUserSubject.value;
//   }

//   isAdmin(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 1;
//   }

//   isEmployee(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 2;
//   }

//   isClient(): boolean {
//     const user = this.getCurrentUser();
//     return user?.role_id === 3;
//   }

//   hasRole(roles: string[]): boolean {
//     const user = this.getCurrentUser();
//     if (!user?.role) return false;
//     return roles.includes(user.role.nom);
//   }

//   getAuthHeaders(): { [key: string]: string } {
//     const token = this.getToken();
//     return token ? { 'Authorization': `Bearer ${token}` } : {};
//   }
// }
