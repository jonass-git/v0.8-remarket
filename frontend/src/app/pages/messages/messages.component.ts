import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService, IConversation, IMessage } from '../../service/message.service';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css',
})
export class MessagesComponent implements OnInit {
  private messageService = inject(MessageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public auth = inject(AuthService);

  conversations = signal<IConversation[]>([]);
  activeId = signal<number | null>(null);
  messages = signal<IMessage[]>([]);
  activeConv = signal<IConversation | null>(null);
  newMessage = '';
  loadingList = signal(true);
  loadingThread = signal(false);

  activeConvComputed = computed(() => this.activeConv());

  ngOnInit(): void {
    this.loadList();
    this.route.paramMap.subscribe(p => {
      const id = p.get('id');
      if (id) this.openConversation(+id);
    });
  }

  async loadList(): Promise<void> {
    this.loadingList.set(true);
    try {
      this.conversations.set(await this.messageService.list());
    } catch (err) {
      console.error('Error al cargar conversaciones:', err);
    } finally {
      this.loadingList.set(false);
    }
  }

  async openConversation(id: number): Promise<void> {
    this.activeId.set(id);
    this.loadingThread.set(true);
    try {
      const { conversation, messages } = await this.messageService.getMessages(id);
      this.activeConv.set(conversation);
      this.messages.set(messages);
      await this.messageService.markRead(id);
    } catch (err) {
      console.error('Error al cargar mensajes:', err);
    } finally {
      this.loadingThread.set(false);
    }
    this.router.navigate(['/mensajes', id]);
  }

  async send(): Promise<void> {
    const text = this.newMessage.trim();
    const id = this.activeId();
    if (!text || !id) return;
    try {
      await this.messageService.send(id, text);
      this.newMessage = '';
      const { messages } = await this.messageService.getMessages(id);
      this.messages.set(messages);
    } catch (err) {
      console.error('Error al enviar mensaje:', err);
    }
  }

  isMine(msg: IMessage): boolean {
    return msg.sender_id === this.auth.currentUser()?.id;
  }
}
