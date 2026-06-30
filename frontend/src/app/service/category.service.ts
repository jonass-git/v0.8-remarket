import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/categories';

export interface ICategory { id: number; parent_id: number | null; name: string; slug: string; }

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);

  async getAll(): Promise<ICategory[]> {
    return firstValueFrom(this.http.get<ICategory[]>(API_URL));
  }

  async getTree(): Promise<any[]> {
    return firstValueFrom(this.http.get<any[]>(`${API_URL}/tree`));
  }
}
