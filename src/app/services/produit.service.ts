// import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Produit } from '../models/produit.model';
// import { map, Observable } from 'rxjs';
// import { environment } from '../environments/environment';
// import { AuthService } from './auth.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class ProduitService {
//   //private readonly API_URL = 'http://127.0.0.1:8000/api';
//   private API_URL = environment.apiUrl;

//   constructor(
//   private http: HttpClient,
//   private authService: AuthService  // AJOUTEZ CECI
// ) {}

// // AJOUTEZ cette méthode privée :
// private getHeaders(): HttpHeaders {
//   const token = this.authService.getToken();
//   return new HttpHeaders({
//     'Authorization': `Bearer ${token}`,
//     'Accept': 'application/json'
//   });
// }

// // MODIFIEZ vos méthodes existantes :
// getAll(filters?: any): Observable<Produit[]> {
//   let params = new HttpParams();
//   if (filters) {
//     Object.keys(filters).forEach(key => {
//       if (filters[key]) {
//         params = params.set(key, filters[key]);
//       }
//     });
//   }
//   return this.http.get<any>(`${this.API_URL}/produits`, {
//     params,
//     headers: this.getHeaders()
//   }).pipe(
//     map(response => response.data || response)
//   );
// }

// getById(id: number): Observable<Produit> {
//   return this.http.get<Produit>(`${this.API_URL}/produits/${id}`, { headers: this.getHeaders() });
// }

// create(produit: FormData): Observable<Produit> {
//   const token = this.authService.getToken();
//   const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
//   // Note: Ne pas définir Content-Type pour FormData, le navigateur le fait automatiquement
//   return this.http.post<Produit>(`${this.API_URL}/produits`, produit, { headers });
// }

// update(id: number, produit: FormData): Observable<Produit> {
//   const token = this.authService.getToken();
//   const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
//   return this.http.put<Produit>(`${this.API_URL}/produits/${id}`, produit, { headers });
// }

// delete(id: number): Observable<any> {
//   return this.http.delete(`${this.API_URL}/produits/${id}`, { headers: this.getHeaders() });
// }

// }


// import { Injectable } from '@angular/core';
// import axios from 'axios';
// import { AuthService } from './auth.service';

// export interface Commande {
//   id: number;
//   numero_commande: string;
//   client_id: number;
//   statut: 'en_attente' | 'confirmee' | 'en_preparation' | 'prete' | 'en_cours_livraison' | 'livree' | 'annulee';
//   montant_total: number;
//   date_commande: string;
//   date_livraison?: string;
//   adresse_livraison?: string;
//   notes?: string;
//   client?: {
//     id: number;
//     user_id: number;
//     nom: string;
//     prenom: string;
//   };
//   items?: any[];
//   created_at: string;
//   updated_at: string;
// }

import { Injectable } from '@angular/core';
import axios from 'axios';
import { AuthService } from './auth.service';

export interface Produit {
  id: number;
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  photo?: string; // Nom du fichier image
  image?: string; // Alternative au cas où l'API utilise 'image'
  categorie_id: number;
  categorie?: {
    id: number;
    nom: string;
  };
  in_stock?: boolean; // Propriété calculée côté front
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProduitService {
  private baseUrl = 'http://localhost:8000/api';

  constructor(private authService: AuthService) {}

  private getHeaders() {
    const token = this.authService.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  async getAll(): Promise<Produit[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/produits`, {
        headers: this.getHeaders()
      });
      console.log('ProduitService.getAll - Réponse:', response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error('ProduitService.getAll - Erreur:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Produit> {
    try {
      const response = await axios.get(`${this.baseUrl}/produits/${id}`, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('ProduitService.getById - Erreur:', error);
      throw error;
    }
  }

  async create(produit: Partial<Produit>): Promise<Produit> {
    try {
      const response = await axios.post(`${this.baseUrl}/produits`, produit, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('ProduitService.create - Erreur:', error);
      throw error;
    }
  }

  async update(id: number, produit: Partial<Produit>): Promise<Produit> {
    try {
      const response = await axios.put(`${this.baseUrl}/produits/${id}`, produit, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('ProduitService.update - Erreur:', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await axios.delete(`${this.baseUrl}/produits/${id}`, {
        headers: this.getHeaders()
      });
      return true;
    } catch (error) {
      console.error('ProduitService.delete - Erreur:', error);
      throw error;
    }
  }

  // Méthodes spécifiques aux produits
  async getByCategory(categoryId: number): Promise<Produit[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/produits/category/${categoryId}`, {
        headers: this.getHeaders()
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('ProduitService.getByCategory - Erreur:', error);
      throw error;
    }
  }

  async searchProduits(query: string): Promise<Produit[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/produits/search`, {
        headers: this.getHeaders(),
        params: { q: query }
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('ProduitService.searchProduits - Erreur:', error);
      throw error;
    }
  }

  async updateStock(id: number, stock: number): Promise<Produit> {
    try {
      const response = await axios.patch(`${this.baseUrl}/produits/${id}/stock`, { stock }, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('ProduitService.updateStock - Erreur:', error);
      throw error;
    }
  }

  // Méthode pour upload d'image
  async uploadImage(id: number, imageFile: File): Promise<Produit> {
    try {
      const formData = new FormData();
      formData.append('photo', imageFile);

      const headers = {
        'Authorization': `Bearer ${this.authService.getToken()}`,
        'Accept': 'application/json'
        // Ne pas définir Content-Type, laissez le navigateur le faire pour FormData
      };

      const response = await axios.post(`${this.baseUrl}/produits/${id}/upload-image`, formData, {
        headers
      });
      return response.data;
    } catch (error) {
      console.error('ProduitService.uploadImage - Erreur:', error);
      throw error;
    }
  }
}
