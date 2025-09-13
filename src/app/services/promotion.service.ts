// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Observable } from 'rxjs';
// import { Promotion } from '../models/promotion.model';
// import { environment } from '../environments/environment';
// import { AuthService } from './auth.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class PromotionService {
//   // private readonly API_URL = 'http://127.0.0.1:8000/api';
//   private API_URL = environment.apiUrl;

// constructor(
//     private http: HttpClient,
//     private authService: AuthService
//   ) {}

//   private getHeaders(): HttpHeaders {
//     const token = this.authService.getToken();
//     return new HttpHeaders().set('Authorization', `Bearer ${token}`);
//   }

//   getAll(): Observable<Promotion[]> {
//     return this.http.get<Promotion[]>(this.API_URL, { headers: this.getHeaders() });
//   }

//   getActive(): Observable<Promotion[]> {
//     return this.http.get<Promotion[]>(`${this.API_URL}/active`, { headers: this.getHeaders() });
//   }

//   getById(id: number): Observable<Promotion> {
//     return this.http.get<Promotion>(`${this.API_URL}/${id}`, { headers: this.getHeaders() });
//   }

//   create(promotion: Partial<Promotion>): Observable<Promotion> {
//     return this.http.post<Promotion>(this.API_URL, promotion, { headers: this.getHeaders() });
//   }

//   update(id: number, promotion: Partial<Promotion>): Observable<Promotion> {
//     return this.http.put<Promotion>(`${this.API_URL}/${id}`, promotion, { headers: this.getHeaders() });
//   }

//   delete(id: number): Observable<void> {
//     return this.http.delete<void>(`${this.API_URL}/${id}`, { headers: this.getHeaders() });
//   }
// }


import { Injectable } from '@angular/core';
import axios from 'axios';
import { AuthService } from './auth.service';

export interface Promotion {
  id: number;
  nom: string;
  description: string;
  type: 'pourcentage' | 'montant_fixe';
  valeur: number;
  date_debut: string;
  date_fin: string;
  active: boolean;
  code_promo?: string;
  conditions?: string;
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class PromotionService {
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

  async getAll(): Promise<Promotion[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/promotions`, {
        headers: this.getHeaders()
      });
      console.log('PromotionService.getAll - Réponse:', response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error('PromotionService.getAll - Erreur:', error);
      throw error;
    }
  }

  async getActive(): Promise<Promotion[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/promotions/active`, {
        headers: this.getHeaders()
      });
      console.log('PromotionService.getActive - Réponse:', response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error('PromotionService.getActive - Erreur:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Promotion> {
    try {
      const response = await axios.get(`${this.baseUrl}/promotions/${id}`, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('PromotionService.getById - Erreur:', error);
      throw error;
    }
  }

  async create(promotion: Partial<Promotion>): Promise<Promotion> {
    try {
      const response = await axios.post(`${this.baseUrl}/promotions`, promotion, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('PromotionService.create - Erreur:', error);
      throw error;
    }
  }

  async update(id: number, promotion: Partial<Promotion>): Promise<Promotion> {
    try {
      const response = await axios.put(`${this.baseUrl}/promotions/${id}`, promotion, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('PromotionService.update - Erreur:', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await axios.delete(`${this.baseUrl}/promotions/${id}`, {
        headers: this.getHeaders()
      });
      return true;
    } catch (error) {
      console.error('PromotionService.delete - Erreur:', error);
      throw error;
    }
  }
}
