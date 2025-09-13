import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categorie } from '../models/categorie.model';
import { environment } from '../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CategorieService {
  private API_URL = environment.apiUrl;

constructor(
  private http: HttpClient,
  private authService: AuthService  // AJOUTEZ CECI
) {}

// AJOUTEZ cette méthode privée :
private getHeaders(): HttpHeaders {
  const token = this.authService.getToken();
  return new HttpHeaders({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });
}

// MODIFIEZ toutes vos méthodes existantes :
getAll(): Observable<Categorie[]> {
  return this.http.get<Categorie[]>(`${this.API_URL}/categories`, { headers: this.getHeaders() });
}

getById(id: number): Observable<Categorie> {
  return this.http.get<Categorie>(`${this.API_URL}/categories/${id}`, { headers: this.getHeaders() });
}

create(categorie: any): Observable<Categorie> {
  return this.http.post<Categorie>(`${this.API_URL}/categories`, categorie, { headers: this.getHeaders() });
}

update(id: number, categorie: any): Observable<Categorie> {
  return this.http.put<Categorie>(`${this.API_URL}/categories/${id}`, categorie, { headers: this.getHeaders() });
}

delete(id: number): Observable<any> {
  return this.http.delete(`${this.API_URL}/categories/${id}`, { headers: this.getHeaders() });
}

}
