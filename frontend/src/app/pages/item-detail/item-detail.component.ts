import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ItemService } from '../../service/item.service';
import { AuthService } from '../../service/auth.service';
import { ReportService } from '../../service/report.service';
import { MessageService } from '../../service/message.service';
import { ValuationService } from '../../service/valuation.service';
import { IItem } from '../../interface/iitem.interface';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './item-detail.component.html',
  styleUrls: ['./item-detail.component.css']
})
export class ItemDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private itemService = inject(ItemService);
  private reportService = inject(ReportService);
  private messageService = inject(MessageService);
  private valuationService = inject(ValuationService);
  public authService = inject(AuthService);

  item: IItem | null = null;
  activePhoto: string = '';
  isLoading: boolean = true;

  ngOnInit(): void {
    const itemId = this.route.snapshot.paramMap.get('id');
    console.log('[ItemDetail] ngOnInit — id de ruta:', itemId);
    if (itemId) {
      this.loadItem(+itemId);
    } else {
      console.warn('[ItemDetail] No se encontró id en la ruta');
      this.isLoading = false;
    }
  }

  async loadItem(id: number): Promise<void> {
    console.log('[ItemDetail] Cargando artículo id:', id);
    this.isLoading = true;
    try {
      this.item = await this.itemService.getById(id);
      console.log('[ItemDetail] Artículo recibido:', this.item);
      console.log('[ItemDetail] Fotos:', this.item.photos);
      console.log('[ItemDetail] Vendedor:', this.item.user);
      if (this.item.photos && this.item.photos.length > 0) {
        this.activePhoto = this.item.photos[0];
        console.log('[ItemDetail] Foto activa:', this.activePhoto);
      }
    } catch (error) {
      console.error('[ItemDetail] Error al cargar el artículo id', id, ':', error);
      Swal.fire({
        title: 'Error',
        text: 'No se pudo encontrar el anuncio solicitado.',
        icon: 'error',
        confirmButtonColor: '#dc3545',
      });
      this.router.navigate(['/home']);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  // Cambiar la foto principal por la seleccionada en las miniaturas
  setActivePhoto(photoUrl: string): void {
    this.activePhoto = photoUrl;
  }

  async onContact(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      Swal.fire('Inicia sesión', 'Debes iniciar sesión para contactar al vendedor.', 'info');
      this.router.navigate(['/login']);
      return;
    }
    if (!this.item) return;

    const { value: text } = await Swal.fire({
      title: `Contactar a ${this.item.user?.username || 'Vendedor'}`,
      input: 'textarea',
      inputLabel: 'Escribe tu mensaje para iniciar el chat',
      inputPlaceholder: 'Hola, estoy interesado en tu artículo...',
      showCancelButton: true,
      confirmButtonText: 'Enviar mensaje',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#198754',
      cancelButtonColor: '#6c757d'
    });

    if (!text) return;

    try {
      await this.messageService.start(this.item.id!, text);
      await Swal.fire({
        title: '¡Mensaje Enviado!',
        text: 'Tu mensaje ha sido enviado con éxito.',
        icon: 'success',
        confirmButtonColor: '#198754'
      });
    } catch (err: any) {
      const msg = err?.error?.error || 'No se pudo enviar el mensaje.';
      Swal.fire('Error', msg, 'error');
    }
  }

  async onReport(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      Swal.fire('Inicia sesión', 'Debes iniciar sesión para reportar un artículo.', 'info');
      return;
    }
    if (!this.item) return;

    const { value: reason } = await Swal.fire({
      title: 'Reportar Anuncio',
      input: 'select',
      inputOptions: {
        inappropriate: 'Contenido inapropiado / ofensivo',
        scam: 'Sospecha de fraude / estafa',
        counterfeit: 'Copia o falsificación',
        wrong_category: 'Categoría incorrecta',
        other: 'Otro motivo'
      },
      inputPlaceholder: 'Selecciona un motivo',
      showCancelButton: true,
      confirmButtonText: 'Enviar Reporte',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d'
    });

    if (!reason) return;

    try {
      await this.reportService.create(this.item.id!, reason);
      this.item.status = 'under_review';
      await Swal.fire({
        title: 'Reportado con éxito',
        text: 'El artículo pasa a revisión por el equipo de moderación.',
        icon: 'warning',
        confirmButtonColor: '#dc3545'
      });
    } catch (err: any) {
      const msg = err?.error?.error || 'No se pudo enviar el reporte.';
      Swal.fire('Error', msg, 'error');
    }
  }

  async onRate(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      Swal.fire('Inicia sesión', 'Debes iniciar sesión para valorar.', 'info');
      return;
    }
    if (!this.item) return;
    if (this.item.user_id === this.authService.currentUser()?.id) {
      Swal.fire('Info', 'No puedes valorarte a ti mismo.', 'info');
      return;
    }

    const { value: result } = await Swal.fire({
      title: `Valorar a ${this.item.user?.username || 'el vendedor'}`,
      html: `
        <div class="star-rating" id="star-rating">
          ${[1,2,3,4,5].map(n => `<i class="bi bi-star fs-2 star" data-score="${n}" style="cursor:pointer;color:#d1d5db;"></i>`).join('')}
        </div>
        <textarea id="swal-comment" class="swal2-textarea" placeholder="Comentario (opcional)"></textarea>
      `,
      showCancelButton: true,
      confirmButtonText: 'Enviar valoración',
      confirmButtonColor: '#198754',
      didOpen: () => {
        const stars = document.querySelectorAll<HTMLElement>('#star-rating .star');
        let selected = 0;
        stars.forEach((star, idx) => {
          star.addEventListener('click', () => {
            selected = idx + 1;
            stars.forEach((s, i) => {
              s.className = i < selected ? 'bi bi-star-fill fs-2 star' : 'bi bi-star fs-2 star';
              (s as HTMLElement).style.color = i < selected ? '#f59e0b' : '#d1d5db';
            });
          });
        });
        (document.getElementById('star-rating') as any).getScore = () => selected;
      },
      preConfirm: () => {
        const score = (document.getElementById('star-rating') as any).getScore();
        const comment = (document.getElementById('swal-comment') as HTMLTextAreaElement).value;
        if (!score) { Swal.showValidationMessage('Selecciona una puntuación'); return null; }
        return { score, comment };
      },
    });

    if (!result) return;
    try {
      await this.valuationService.create(this.item.id!, result.score, result.comment);
      await Swal.fire('¡Gracias!', 'Tu valoración se ha registrado.', 'success');
    } catch (err: any) {
      const msg = err?.error?.error || 'No se pudo registrar la valoración.';
      Swal.fire('Error', msg, 'error');
    }
  }

  // Helpers para traducciones de estados
  getConditionLabel(condition: string): string {
    const labels: Record<string, string> = {
      new: 'Nuevo',
      like_new: 'Como nuevo',
      good: 'Buen estado',
      fair: 'Aceptable',
      poor: 'Gastado'
    };
    return labels[condition] || condition;
  }

  getConditionClass(condition: string): string {
    const classes: Record<string, string> = {
      new: 'bg-success-subtle text-success border border-success-subtle',
      like_new: 'bg-info-subtle text-info-emphasis border border-info-subtle',
      good: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
      fair: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
      poor: 'bg-danger-subtle text-danger border border-danger-subtle'
    };
    return classes[condition] || 'bg-secondary-subtle';
  }

  // Verificar si el usuario actual es el dueño del anuncio
  isOwner(): boolean {
    const currentUser = this.authService.currentUser();
    return !!currentUser && !!this.item && this.item.user_id === currentUser.id;
  }
}
