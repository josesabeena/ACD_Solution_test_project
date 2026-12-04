import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  deleteOrder(id: number) {
    throw new Error('Method not implemented.');
  }

  private headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) { }

  // Common GET request
  get<T>(url: string, params: any): Observable<T> {
    return this.http.get<T>(url, {
      headers: this.headers,
      params: params
    });
  }

  // Common POST request
  post<T>(url: string, data: any): Observable<T> {
    return this.http.post<T>(url, data, {
      headers: this.headers
    });
  }


  // Common PUT request
  put<T>(url: string, data: any): Observable<T> {
    return this.http.put<T>(url, data, {
      headers: this.headers
    });
  }

  // Common PATCH request
  patch<T>(url: string, data: any): Observable<T> {
    return this.http.patch<T>(url, data, {
      headers: this.headers
    });
  }

  // Common DELETE request
  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(url, {
      headers: this.headers
    });
  }


}
