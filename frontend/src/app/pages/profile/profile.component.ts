import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { ItemService } from '../../service/item.service';
import { ValuationService, IValuation } from '../../service/valuation.service';
import { IItem } from '../../interface/iitem.interface';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private auth = inject(AuthService);
  private items = inject(ItemService);
  private valuations = inject(ValuationService);

  myItems = signal<IItem[]>([]);
  myValuations = signal<IValuation[]>([]);
  ratingAvg = signal<string>('—');
  loading = signal(true);

  get user() { return this.auth.currentUser(); }

  ngOnInit(): void { this.load(); }

  async load(): Promise<void> {
    const u = this.user;
    if (!u?.id) return;
    this.loading.set(true);
    try {
      const [itemsPage, valBundle] = await Promise.all([
        this.items.getAll({ category_id: undefined as any }),
        this.valuations.listForUser(u.id),
      ]);
      this.myItems.set((itemsPage.results as any[]).filter((i: any) => i.user_id === u.id));
      this.myValuations.set(valBundle.results);
      this.ratingAvg.set(valBundle.summary.average);
    } catch (err) {
      console.error('Error al cargar perfil:', err);
    } finally {
      this.loading.set(false);
    }
  }
}
