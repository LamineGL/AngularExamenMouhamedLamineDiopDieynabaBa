import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pack } from '../models/pack.model';

@Injectable({
  providedIn: 'root'
})
export class PackService {
  private readonly API_URL = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Pack[]> {
    return this.http.get<Pack[]>(`${this.API_URL}/pack`);
  }

  getById(id: number): Observable<Pack> {
    return this.http.get<Pack>(`${this.API_URL}/pack/${id}`);
  }

  create(pack: any): Observable<Pack> {
    return this.http.post<Pack>(`${this.API_URL}/pack`, pack);
  }

  update(id: number, pack: any): Observable<Pack> {
    return this.http.put<Pack>(`${this.API_URL}/pack/${id}`, pack);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/pack/${id}`);
  }
}
