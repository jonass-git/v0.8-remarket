import { Component, inject, OnInit, signal } from '@angular/core';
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
    this.loadItems();
    this.categoryService.getAll()
      .then(c => this.categories.set(c))
      .catch(err => console.error('Error al cargar categorías:', err));
  }

  // Cargar anuncios aplicando filtros activos
  async loadItems(page: number = 1): Promise<void> {
    this.isLoading = true;
    this.currentPage = page;
    try {
      const response = await this.itemService.getAll({
        search: this.searchQuery || undefined,
        category_id: this.selectedCategory !== 0 ? this.selectedCategory : undefined,
        item_condition: this.selectedCondition || undefined,
        min_price: this.minPrice !== null ? this.minPrice : undefined,
        max_price: this.maxPrice !== null ? this.maxPrice : undefined,
        page: this.currentPage,
        per_page: this.perPage
      });

      this.items = response.results;
      this.totalItems = response.total;
      this.totalPages = response.total_pages;
    } catch (error) {
      console.error('Error al cargar los anuncios:', error);
    } finally {
      this.isLoading = false;
    }
  }

  // Ejecutar búsqueda (vuelve a la página 1)
  onSearch(): void {
    this.loadItems(1);
  }

  // Limpiar todos los filtros y recargar
  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = 0;
    this.selectedCondition = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.loadItems(1);
  }

  // Navegar a una página específica
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadItems(page);
      // Hacer scroll suave hacia arriba al cambiar de página
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
