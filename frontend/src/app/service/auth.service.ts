import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IUser } from '../interface/iuser.interface';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/auth';
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private currentUserSignal = signal<Partial<IUser> | null>(this.loadStoredUser());
  currentUser = computed(() => this.currentUserSignal());
  isLoggedIn = computed(() => this.currentUserSignal() !== null);
  role = computed(() => this.currentUserSignal()?.role ?? null);

  private loadStoredUser(): Partial<IUser> | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem(TOKEN_KEY);
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  private persist(user: Partial<IUser>, token?: string) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  async login(email: string, password: string): Promise<Partial<IUser>> {
    const { token } = await firstValueFrom(
      this.http.post<{ token: string }>(`${API_URL}/login`, { email, password })
    );
    localStorage.setItem(TOKEN_KEY, token);
    const user = await this.fetchProfile();
    return user;
  }

  async register(username: string, email: string, password: string): Promise<Partial<IUser>> {
    await firstValueFrom(
      this.http.post(`${API_URL}/register`, { username, email, password })
    );
    return this.login(email, password);
  }

  async fetchProfile(): Promise<Partial<IUser>> {
    const user = await firstValueFrom(
      this.http.get<Partial<IUser>>(`${API_URL}/me`, { headers: this.authHeaders() })
    );
    this.persist(user);
    return user;
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSignal.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }
}
