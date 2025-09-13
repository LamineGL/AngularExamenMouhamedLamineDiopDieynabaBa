import { User } from "./user.model";

export class ChatMessage {
  id!: number;
  sender_id?: number;
  receiver_id?: number;
  message!: string;
  is_read!: boolean;
  sender?: User;
  receiver?: User;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<ChatMessage>) {
    if (data) {
      Object.assign(this, data);
      if (data.sender) {
        this.sender = new User(data.sender);
      }
      if (data.receiver) {
        this.receiver = new User(data.receiver);
      }
    }
  }

  markAsRead(): void {
    this.is_read = true;
  }

  isFromUser(userId: number): boolean {
    return this.sender_id === userId;
  }

  getFormattedDate(): string {
    if (!this.created_at) return '';
    return new Date(this.created_at).toLocaleString('fr-FR');
  }

  getTimeOnly(): string {
    if (!this.created_at) return '';
    return new Date(this.created_at).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isToday(): boolean {
    if (!this.created_at) return false;
    const messageDate = new Date(this.created_at);
    const today = new Date();
    return messageDate.toDateString() === today.toDateString();
  }
}
