import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReportService, IReport } from '../../service/report.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-mod-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mod-dashboard.component.html',
  styleUrl: './mod-dashboard.component.css',
})
export class ModDashboardComponent implements OnInit {
  private reportService = inject(ReportService);

  reports = signal<IReport[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const list = await this.reportService.listPending();
      this.reports.set(list);
    } catch (err: any) {
      Swal.fire('Error', err?.error?.error || 'No se pudieron cargar los reportes.', 'error');
    } finally {
      this.loading.set(false);
    }
  }

  async resolve(report: IReport, decision: 'resolved_active' | 'resolved_removed'): Promise<void> {
    const { value: note } = await Swal.fire({
      title: decision === 'resolved_removed' ? 'Retirar artículo' : 'Mantener artículo',
      input: 'textarea',
      inputLabel: 'Nota para el vendedor (opcional)',
      inputPlaceholder: 'Explica la decisión...',
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: decision === 'resolved_removed' ? '#dc3545' : '#198754',
    });

    if (note === undefined) return;

    try {
      await this.reportService.resolve(report.id, decision, note || undefined);
      await Swal.fire('Hecho', 'Reporte resuelto.', 'success');
      this.refresh();
    } catch (err: any) {
      const msg = err?.error?.error || 'No se pudo resolver el reporte.';
      Swal.fire('Error', msg, 'error');
    }
  }
}
