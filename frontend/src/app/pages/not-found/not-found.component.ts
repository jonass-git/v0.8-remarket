import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container my-5">
      <div class="rm-card p-5 text-center">
        <i class="bi bi-compass" style="font-size: 5rem; color: #198754; opacity: 0.6;"></i>
        <h1 class="display-1 fw-extrabold" style="color: #0f172a;">404</h1>
        <h3 class="fw-bold mb-2">Página no encontrada</h3>
        <p class="text-muted mb-4">La ruta que buscas no existe o se ha movido.</p>
        <a routerLink="/home" class="btn btn-success px-4 py-2">
          <i class="bi bi-house-door me-1"></i> Volver al inicio
        </a>
      </div>
    </div>
  `,
})
export class NotFoundComponent {}
