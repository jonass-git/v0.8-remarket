import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FavoriteService, IFavoriteItem } from '../../service/favorite.service';
import { ItemCardComponent } from '../../components/item-card/item-card.component';
import { IItem } from '../../interface/iitem.interface';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink, ItemCardComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  private favService = inject(FavoriteService);

  items = signal<IItem[]>([]);
  loading = signal(true);

  ngOnInit(): void { this.refresh(); }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const list = await this.favService.list();
      this.items.set(list.map(f => this.toIItem(f)));
    } catch (err) {
      console.error('Error al cargar favoritos:', err);
    } finally {
      this.loading.set(false);
    }
  }

  private toIItem(f: IFavoriteItem): IItem {
    return {
      id: f.id,
      title: f.title,
      price: Number(f.price),
      item_condition: f.item_condition as any,
      status: f.status as any,
      location: f.location,
      category_name: f.category_name,
      created_at: new Date(f.favorited_at),
      photos: f.cover_photo ? [f.cover_photo] : [],
    };
  }
}
