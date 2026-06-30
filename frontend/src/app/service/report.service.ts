import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/reports';

export interface IReport {
  id: number;
  item_id: number;
  item_title?: string;
  item_status?: string;
  reporter_id: number;
  reporter_username?: string;
  reason: string;
  status: 'pending' | 'resolved_active' | 'resolved_removed';
  moderator_id?: number;
  moderator_note?: string;
  created_at: string;
  resolved_at?: string;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  create(itemId: number, reason: string) {
    return firstValueFrom(
      this.http.post(`${API_URL}`, { item_id: itemId, reason }, { headers: this.headers() })
    );
  }

  listPending(): Promise<IReport[]> {
    return firstValueFrom(this.http.get<IReport[]>(API_URL, { headers: this.headers() }));
  }

  resolve(id: number, decision: 'resolved_active' | 'resolved_removed', note?: string) {
    return firstValueFrom(
      this.http.patch(`${API_URL}/${id}/resolve`, { decision, note }, { headers: this.headers() })
    );
  }
}
