import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/favorites';

export interface IFavoriteItem {
  id: number;
  title: string;
  model?: string;
  price: number;
  item_condition: string;
  status: string;
  location?: string;
  category_name: string;
  brand_name?: string;
  cover_photo?: string;
  favorited_at: string;
}

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  list(): Promise<IFavoriteItem[]> {
    return firstValueFrom(this.http.get<IFavoriteItem[]>(API_URL, { headers: this.headers() }));
  }

  add(itemId: number) {
    return firstValueFrom(
      this.http.post(API_URL, { item_id: itemId }, { headers: this.headers() })
    );
  }

  remove(itemId: number) {
    return firstValueFrom(
      this.http.delete(`${API_URL}/${itemId}`, { headers: this.headers() })
    );
  }
}
