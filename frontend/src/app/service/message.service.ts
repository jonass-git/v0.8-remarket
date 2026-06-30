import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

const API_URL = 'http://localhost:3000/api/conversations';

export interface IConversation {
  conversation_id: number;
  item_id: number;
  item_title: string;
  buyer_username: string;
  seller_username: string;
  last_message?: string;
  last_message_at?: string;
  created_at: string;
}

export interface IMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  is_read: boolean;
  sent_at: string;
}

@Injectable({ providedIn: 'root' })
export class MessageService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  list(): Promise<IConversation[]> {
    return firstValueFrom(this.http.get<IConversation[]>(API_URL, { headers: this.headers() }));
  }

  start(itemId: number, content: string): Promise<{ conversationId: number; message: string }> {
    return firstValueFrom(
      this.http.post<{ conversationId: number; message: string }>(
        API_URL, { item_id: itemId, content }, { headers: this.headers() }
      )
    );
  }

  getMessages(conversationId: number): Promise<{ conversation: any; messages: IMessage[] }> {
    return firstValueFrom(
      this.http.get<{ conversation: any; messages: IMessage[] }>(
        `${API_URL}/${conversationId}/messages`, { headers: this.headers() }
      )
    );
  }

  send(conversationId: number, content: string) {
    return firstValueFrom(
      this.http.post(`${API_URL}/${conversationId}/messages`, { content }, { headers: this.headers() })
    );
  }

  markRead(conversationId: number) {
    return firstValueFrom(
      this.http.patch(`${API_URL}/${conversationId}/read`, {}, { headers: this.headers() })
    );
  }
}
