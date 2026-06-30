import { Component, inject, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ItemService } from '../../service/item.service';
import { CategoryService, ICategory } from '../../service/category.service';
import { IItem } from '../../interface/iitem.interface';
import { ItemCardComponent } from '../../components/item-card/item-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ItemCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  private itemService = inject(ItemService);
  private categoryService = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  // Estado del listado y paginación
  items: IItem[] = [];
  totalItems: number = 0;
  currentPage: number = 1;
  totalPages: number = 1;
  perPage: number = 6;
  isLoading: boolean = false;

  // Filtros de búsqueda
  searchQuery: string = '';
  selectedCategory: number = 0;
  selectedCondition: string = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  categories = signal<ICategory[]>([]);

  // Condiciones de conservación
  conditions = [
    { value: 'new', label: 'Nuevo' },
    { value: 'like_new', label: 'Como nuevo' },
    { value: 'good', label: 'Buen estado' },
    { value: 'fair', label: 'Aceptable' },
    { value: 'poor', label: 'Gastado' }
  ];

  ngOnInit(): void {
    console.log('[Home] ngOnInit — carga inicial');
    this.loadItems();
    this.categoryService.getAll()
      .then(c => {
        this.categories.set(c);
        console.log('[Home] Categorías cargadas:', c.length, c.map(x => x.name));
      })
      .catch(err => console.error('[Home] Error al cargar categorías:', err));
  }

  async loadItems(page: number = 1): Promise<void> {
    const filtros = {
      search: this.searchQuery || undefined,
      category_id: this.selectedCategory !== 0 ? this.selectedCategory : undefined,
      item_condition: this.selectedCondition || undefined,
      min_price: this.minPrice !== null ? this.minPrice : undefined,
      max_price: this.maxPrice !== null ? this.maxPrice : undefined,
      page,
      per_page: this.perPage
    };
    console.log('[Home] loadItems — página:', page, '| filtros activos:', filtros);

    this.isLoading = true;
    this.currentPage = page;
    try {
      const response = await this.itemService.getAll(filtros);
      this.items = response.results;
      this.totalItems = response.total;
      this.totalPages = response.total_pages;
      console.log('[Home] Respuesta recibida —', response.total, 'resultados,', response.total_pages, 'páginas');
      console.log('[Home] Artículos:', this.items.map(i => `[${i.id}] ${i.title}`));
    } catch (error) {
      console.error('[Home] Error al cargar anuncios:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  onSearch(): void {
    console.log('[Home] onSearch — búsqueda:', `"${this.searchQuery}"`, '| categoría:', this.selectedCategory, '| condición:', this.selectedCondition, '| precio:', this.minPrice, '-', this.maxPrice);
    this.loadItems(1);
  }

  clearFilters(): void {
    console.log('[Home] clearFilters — limpiando todos los filtros');
    this.searchQuery = '';
    this.selectedCategory = 0;
    this.selectedCondition = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.loadItems(1);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      console.log('[Home] changePage —', this.currentPage, '→', page);
      this.loadItems(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
