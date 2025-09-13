import { Client, Role } from "./client.model";

export class User {
  id!: number;
  name!: string;
  email!: string;
  role_id!: number;
  role?: Role;
  client?: Client;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<User>) {
    if (data) {
      Object.assign(this, data);
      if (data.role) {
        this.role = new Role(data.role);
      }
    }
  }

  isAdmin(): boolean {
    return this.role?.isAdmin() ?? false;
  }

  isEmployee(): boolean {
    return this.role?.isEmployee() ?? false;
  }

  isClient(): boolean {
    return this.role?.isClient() ?? false;
  }

  getDisplayName(): string {
    return this.name;
  }
}
