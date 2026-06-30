import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../service/auth.service';
import { firstValueFrom } from 'rxjs';

interface AdminStats {
  users:   { active: number; blocked: number; deleted: number; total: number };
  items:   { draft: number; published: number; under_review: number; removed: number; sold: number; total: number };
  reports: { pending: number; resolved_active: number; resolved_removed: number; total: number };
  items_published_last_30_days: number;
}

@Component({
  selector: 'app-admin-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-3">
        <div class="rm-card p-3 stat-card border-start border-success border-4">
          <small class="text-muted text-uppercase fw-semibold">Usuarios activos</small>
          <h2 class="fw-extrabold text-success mb-0">{{ stats()?.users?.active ?? '—' }}</h2>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="rm-card p-3 stat-card border-start border-primary border-4">
          <small class="text-muted text-uppercase fw-semibold">Artículos publicados</small>
          <h2 class="fw-extrabold text-primary mb-0">{{ stats()?.items?.published ?? '—' }}</h2>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="rm-card p-3 stat-card border-start border-warning border-4">
          <small class="text-muted text-uppercase fw-semibold">Reportes pendientes</small>
          <h2 class="fw-extrabold text-warning mb-0">{{ stats()?.reports?.pending ?? '—' }}</h2>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="rm-card p-3 stat-card border-start border-info border-4">
          <small class="text-muted text-uppercase fw-semibold">Publicados (30d)</small>
          <h2 class="fw-extrabold text-info mb-0">{{ stats()?.items_published_last_30_days ?? '—' }}</h2>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-md-6">
        <div class="rm-card p-4">
          <h5 class="fw-bold mb-3"><i class="bi bi-people me-2 text-success"></i>Usuarios</h5>
          <ul class="list-unstyled mb-0 small">
            <li class="d-flex justify-content-between py-1"><span>Activos</span><strong>{{ stats()?.users?.active }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>Bloqueados</span><strong>{{ stats()?.users?.blocked }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>Eliminados</span><strong>{{ stats()?.users?.deleted }}</strong></li>
            <li class="d-flex justify-content-between py-1 border-top mt-2 pt-2"><span class="fw-bold">Total</span><strong>{{ stats()?.users?.total }}</strong></li>
          </ul>
        </div>
      </div>
      <div class="col-md-6">
        <div class="rm-card p-4">
          <h5 class="fw-bold mb-3"><i class="bi bi-box me-2 text-success"></i>Artículos</h5>
          <ul class="list-unstyled mb-0 small">
            <li class="d-flex justify-content-between py-1"><span>Publicados</span><strong>{{ stats()?.items?.published }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>Borrador</span><strong>{{ stats()?.items?.draft }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>En revisión</span><strong>{{ stats()?.items?.under_review }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>Vendidos</span><strong>{{ stats()?.items?.sold }}</strong></li>
            <li class="d-flex justify-content-between py-1"><span>Retirados</span><strong>{{ stats()?.items?.removed }}</strong></li>
            <li class="d-flex justify-content-between py-1 border-top mt-2 pt-2"><span class="fw-bold">Total</span><strong>{{ stats()?.items?.total }}</strong></li>
          </ul>
        </div>
      </div>
    </div>
  `,
})
export class AdminStatsComponent implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  stats = signal<AdminStats | null>(null);

  ngOnInit(): void { this.load(); }

  async load(): Promise<void> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
    const data = await firstValueFrom(
      this.http.get<AdminStats>('http://localhost:3000/api/admin/stats', { headers })
    );
    this.stats.set(data);
  }
}
