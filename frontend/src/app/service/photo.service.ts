import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PhotoService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  add(itemId: number, urls: string[]) {
    return firstValueFrom(
      this.http.post<{ message: string; added: number; rejected: number }>(
        `http://localhost:3000/api/items/${itemId}/photos`,
        { urls },
        { headers: this.headers() }
      )
    );
  }

  remove(itemId: number, photoId: number) {
    return firstValueFrom(
      this.http.delete(
        `http://localhost:3000/api/items/${itemId}/photos/${photoId}`,
        { headers: this.headers() }
      )
    );
  }
}
