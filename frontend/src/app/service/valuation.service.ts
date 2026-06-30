import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/valuations';

export interface IValuation {
  id: number;
  score: number;
  comment?: string;
  created_at: string;
  item_id: number;
  item_title: string;
  reviewer_username: string;
}

export interface IValuationSummary {
  total: number;
  average: string;
}

@Injectable({ providedIn: 'root' })
export class ValuationService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  create(itemId: number, score: number, comment?: string) {
    return firstValueFrom(
      this.http.post(API_URL, { item_id: itemId, score, comment }, { headers: this.headers() })
    );
  }

  listForUser(userId: number): Promise<{ summary: IValuationSummary; results: IValuation[] }> {
    return firstValueFrom(this.http.get<{ summary: IValuationSummary; results: IValuation[] }>(
      `${API_URL}/users/${userId}`
    ));
  }
}
