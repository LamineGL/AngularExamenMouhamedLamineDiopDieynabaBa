// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Observable } from 'rxjs';
// import { User } from '../models/client.model';
// import { environment } from '../environments/environment';
// import { AuthService } from './auth.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class UserService {
//   //private readonly API_URL = 'http://127.0.0.1:8000/api';
//   private API_URL = environment.apiUrl;

//   constructor(
//     private http: HttpClient,
//     private authService: AuthService
//   ) {}

//   private getHeaders(): HttpHeaders {
//     const token = this.authService.getToken();
//     return new HttpHeaders().set('Authorization', `Bearer ${token}`);
//   }

//   getAll(): Observable<User[]> {
//     return this.http.get<User[]>(`${this.API_URL}/getAll`, { headers: this.getHeaders() });
//   }

//   getById(id: number): Observable<User> {
//     return this.http.get<User>(`${this.API_URL}/users/${id}`, { headers: this.getHeaders() });
//   }

//   create(user: Partial<User>): Observable<User> {
//     return this.http.post<User>(`${this.API_URL}/register`, user, { headers: this.getHeaders() });
//   }

//   update(id: number, user: Partial<User>): Observable<User> {
//     return this.http.put<User>(`${this.API_URL}/users/${id}`, user, { headers: this.getHeaders() });
//   }

//   delete(id: number): Observable<void> {
//     return this.http.delete<void>(`${this.API_URL}/delete/${id}`, { headers: this.getHeaders() });
//   }
// }


import { Injectable } from '@angular/core';
import axios from 'axios';
import { AuthService } from './auth.service';

export interface User {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role?: {
    id: number;
    nom: string;
  };
  client?: {
    id: number;
    user_id: number;
    nom: string;
    prenom: string;
    adresse?: string;
    telephone?: string;
  };
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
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

  async getAll(): Promise<User[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/getAll`, {
        headers: this.getHeaders()
      });
      console.log('UserService.getAll - Réponse:', response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error('UserService.getAll - Erreur:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<User> {
    try {
      const response = await axios.get(`${this.baseUrl}/users/${id}`, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('UserService.getById - Erreur:', error);
      throw error;
    }
  }

  async create(user: Partial<User>): Promise<User> {
    try {
      const response = await axios.post(`${this.baseUrl}/register`, user, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('UserService.create - Erreur:', error);
      throw error;
    }
  }

  async update(id: number, user: Partial<User>): Promise<User> {
    try {
      const response = await axios.put(`${this.baseUrl}/users/${id}`, user, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('UserService.update - Erreur:', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await axios.delete(`${this.baseUrl}/delete/${id}`, {
        headers: this.getHeaders()
      });
      return true;
    } catch (error) {
      console.error('UserService.delete - Erreur:', error);
      throw error;
    }
  }
}
