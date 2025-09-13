import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { ChatMessage } from '../models/chat-message.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
 // private readonly API_URL = 'http://127.0.0.1:8000/api';
 private API_URL = environment.apiUrl;
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  public messages$ = this.messagesSubject.asObservable();

  constructor(private http: HttpClient) {}

  sendMessage(message: string, receiverId?: number): Observable<ChatMessage[]> {
    return this.http.post<ChatMessage[]>(`${this.API_URL}/chat/send`, {
      message,
      receiver_id: receiverId
    });
  }

  getConversation(userId?: number): Observable<ChatMessage[]> {
    const url = userId ?
      `${this.API_URL}/chat/conversation/${userId}` :
      `${this.API_URL}/chat/conversation/ai`;
    return this.http.get<ChatMessage[]>(url);
  }

  markAsRead(messageId: number): Observable<ChatMessage> {
    return this.http.patch<ChatMessage>(`${this.API_URL}/chat/read/${messageId}`, {});
  }

  updateMessages(messages: ChatMessage[]): void {
    this.messagesSubject.next(messages);
  }
}
