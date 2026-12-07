import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';

export interface Student {
  _id?: string; numero: string; nom: string; prenom: string;
  email: string; filiere: string; niveau: string;
}
export interface Stats { total: number; byFiliere: { _id: string; count: number }[]; }

@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/students`;
  list(search = '') { return this.http.get<Student[]>(this.base, { params: search ? { search } : {} }); }
  stats() { return this.http.get<Stats>(`${this.base}/stats`); }
  create(student: Student) { return this.http.post<Student>(this.base, student); }
  update(id: string, student: Student) { return this.http.put<Student>(`${this.base}/${id}`, student); }
  delete(id: string) { return this.http.delete<{message:string}>(`${this.base}/${id}`); }
}
