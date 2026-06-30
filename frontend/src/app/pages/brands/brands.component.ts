import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../service/auth.service';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

interface IBrand { id: number; name: string; slug: string; logo_url?: string; }

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './brands.component.html',
  styleUrl: './brands.component.css',
})
export class BrandsComponent implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  brands = signal<IBrand[]>([]);
  loading = signal(true);

  ngOnInit(): void { this.refresh(); }

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      this.brands.set(await firstValueFrom(this.http.get<IBrand[]>('http://localhost:3000/api/brands')));
    } finally { this.loading.set(false); }
  }

  async create(): Promise<void> {
    const { value: formValues } = await Swal.fire({
      title: 'Nueva marca',
      html: `<input id="swal-name" class="swal2-input" placeholder="Nombre"><input id="swal-slug" class="swal2-input" placeholder="slug-sin-espacios">`,
      focusConfirm: false,
      preConfirm: () => {
        const name = (document.getElementById('swal-name') as HTMLInputElement).value.trim();
        const slug = (document.getElementById('swal-slug') as HTMLInputElement).value.trim();
        if (!name || !slug) { Swal.showValidationMessage('Nombre y slug son obligatorios'); return null; }
        return { name, slug };
      },
    });
    if (!formValues) return;
    try {
      await firstValueFrom(this.http.post('http://localhost:3000/api/brands', formValues, { headers: this.headers() }));
      this.refresh();
    } catch (err: any) {
      Swal.fire('Error', err?.error?.error || 'No se pudo crear la marca', 'error');
    }
  }

  async remove(b: IBrand): Promise<void> {
    const ok = await Swal.fire({ title: '¿Eliminar marca?', text: b.name, icon: 'warning', showCancelButton: true, confirmButtonText: 'Eliminar', confirmButtonColor: '#dc3545' });
    if (!ok.isConfirmed) return;
    try {
      await firstValueFrom(this.http.delete(`http://localhost:3000/api/brands/${b.id}`, { headers: this.headers() }));
      this.refresh();
    } catch (err: any) {
      Swal.fire('Error', err?.error?.error || 'No se pudo eliminar', 'error');
    }
  }
}
