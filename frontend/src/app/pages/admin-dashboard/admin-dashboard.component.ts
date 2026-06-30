import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../service/auth.service';
import { AdminStatsComponent } from '../../components/admin-stats/admin-stats.component';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  status: 'active' | 'blocked' | 'deleted';
  created_at: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminStatsComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  users = signal<AdminUser[]>([]);
  loading = signal(true);
  activeTab = signal<'stats' | 'users' | 'categories' | 'brands'>('stats');

  ngOnInit(): void { this.refresh(); }

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const list = await firstValueFrom(
        this.http.get<{ results: AdminUser[] } | AdminUser[]>(
          'http://localhost:3000/api/users', { headers: this.headers() }
        )
      );
      const arr = Array.isArray(list) ? list : (list.results ?? []);
      this.users.set(arr);
    } catch (err) {
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  async changeRole(u: AdminUser, role: AdminUser['role']): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(
        `http://localhost:3000/api/users/${u.id}/role`, { role }, { headers: this.headers() }
      ));
      this.refresh();
    } catch (err: any) {
      Swal.fire('Error', err?.error?.error || 'No se pudo cambiar el rol', 'error');
    }
  }

  async toggleStatus(u: AdminUser): Promise<void> {
    const next = u.status === 'blocked' ? 'active' : 'blocked';
    try {
      await firstValueFrom(this.http.patch(
        `http://localhost:3000/api/users/${u.id}/status`, { status: next }, { headers: this.headers() }
      ));
      this.refresh();
    } catch (err: any) {
      Swal.fire('Error', err?.error?.error || 'No se pudo cambiar el estado', 'error');
    }
  }
}
