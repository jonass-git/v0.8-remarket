import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IItem } from '../interface/iitem.interface';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/items';

@Injectable({ providedIn: 'root' })
export class ItemService {
  private http = inject(HttpClient);

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  async getAll(filters?: {
    search?: string;
    category_id?: number;
    item_condition?: string;
    min_price?: number;
    max_price?: number;
    page?: number;
    per_page?: number;
  }): Promise<{ results: IItem[]; total: number; page: number; total_pages: number }> {
    const params: Record<string, string | number> = {};
    if (filters?.search)          params['search']         = filters.search;
    if (filters?.category_id)      params['category_id']    = filters.category_id;
    if (filters?.item_condition)   params['condition']      = filters.item_condition;
    if (filters?.min_price != null) params['min_price']     = filters.min_price;
    if (filters?.max_price != null) params['max_price']     = filters.max_price;
    if (filters?.page)             params['page']           = filters.page;
    if (filters?.per_page)         params['per_page']       = filters.per_page;

    const data = await firstValueFrom(this.http.get<any>(API_URL, { params }));
    return {
      results: (data.results ?? []).map((r: any) => this.toIItem(r)),
      total: data.total ?? 0,
      page: data.page ?? 1,
      total_pages: data.total_pages ?? 1,
    };
  }

  async getById(id: number): Promise<IItem> {
    const raw = await firstValueFrom(this.http.get<any>(`${API_URL}/${id}`));
    return this.toIItem(raw, /* withPhotos */ true);
  }

  async create(item: Partial<IItem>): Promise<IItem> {
    const body = this.toBackendItem(item);
    const raw = await firstValueFrom(this.http.post<any>(API_URL, body, { headers: this.authHeaders() }));
    return { ...item, id: raw.id, title: item.title ?? '', price: item.price ?? 0, item_condition: item.item_condition ?? 'new' };
  }

  async update(id: number, itemData: Partial<IItem>): Promise<IItem> {
    const body = this.toBackendItem(itemData);
    await firstValueFrom(this.http.put(`${API_URL}/${id}`, body, { headers: this.authHeaders() }));
    return this.getById(id);
  }

  private toIItem(raw: any, withPhotos = false): IItem {
    const cover = raw.cover_photo ?? null;
    const photos = withPhotos
      ? (raw.photos ?? (cover ? [{ id: 0, url: cover, sort_order: 0 }] : [])).map((p: any) => p.url ?? p)
      : (cover ? [cover] : []);

    return {
      id: raw.id,
      user_id: raw.user_id,
      category_id: raw.category_id,
      title: raw.title,
      description: raw.description ?? '',
      price: Number(raw.price),
      item_condition: raw.item_condition,
      status: raw.status,
      location: raw.location ?? undefined,
      latitude: raw.latitude != null ? Number(raw.latitude) : undefined,
      longitude: raw.longitude != null ? Number(raw.longitude) : undefined,
      created_at: raw.created_at ? new Date(raw.created_at) : undefined,
      updated_at: raw.updated_at ? new Date(raw.updated_at) : undefined,
      photos,
      category_name: raw.category_name,
      user: raw.username ? { id: raw.user_id, username: raw.username } : undefined,
    };
  }

  private toBackendItem(item: Partial<IItem>) {
    const out: any = {
      category_id: item.category_id,
      brand_id: (item as any).brand_id,
      title: item.title,
      model: (item as any).model,
      description: item.description,
      specs: (item as any).specs,
      price: item.price,
      item_condition: item.item_condition,
      status: item.status ?? 'published',
      location: item.location,
      latitude: item.latitude,
      longitude: item.longitude,
    };
    return out;
  }
}
