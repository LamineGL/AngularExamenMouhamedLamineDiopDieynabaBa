// src/app/chat/chat-window/chat-window.component.ts
import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { ChatMessage } from '../../models/chat-message.model';

@Component({
  selector: 'app-chat-window',
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})
export class ChatWindowComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages: ChatMessage[] = [];
  chatForm!: FormGroup;
  loading = false;
  isTyping = false;
  currentUser = this.authService.getCurrentUser();

  constructor(
    private formBuilder: FormBuilder,
    private chatService: ChatService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadConversation();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  initForm(): void {
    this.chatForm = this.formBuilder.group({
      message: ['', [Validators.required, Validators.maxLength(500)]]
    });
  }

  loadConversation(): void {
    this.loading = true;
    this.chatService.getConversation().subscribe({
      next: (messages) => {
        this.messages = messages;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement de la conversation', error);
        this.loading = false;
      }
    });
  }

  sendMessage(): void {
    if (this.chatForm.invalid) {
      return;
    }

    const messageText = this.chatForm.value.message.trim();
    if (!messageText) {
      return;
    }

    this.isTyping = true;

    this.chatService.sendMessage(messageText).subscribe({
      next: (newMessages) => {
        // Ajouter les nouveaux messages à la liste
        this.messages.push(...newMessages);
        this.chatForm.reset();
        this.isTyping = false;
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi du message', error);
        this.isTyping = false;
      }
    });
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Erreur lors du scroll', err);
    }
  }

  isFromCurrentUser(message: ChatMessage): boolean {
    return message.sender_id === this.currentUser?.id;
  }

  isAIMessage(message: ChatMessage): boolean {
    return message.sender_id === null || message.sender_id === 0;
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
