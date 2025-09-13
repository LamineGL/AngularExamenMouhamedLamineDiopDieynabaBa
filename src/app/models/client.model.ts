import { Commande } from "./commande.model";

// src/app/models/role.model.ts
export class Role {
  id!: number;
  nom!: string;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Role>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  isAdmin(): boolean {
    return this.nom === 'Admin';
  }

  isEmployee(): boolean {
    return this.nom === 'Employé';
  }

  isClient(): boolean {
    return this.nom === 'Client';
  }
}

// src/app/models/user.model.ts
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

// src/app/models/client.model.ts
export class Client {
  id!: number;
  adresse!: string;
  telephone!: string;
  user_id!: number;
  user?: User;
  commandes?: Commande[];
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Client>) {
    if (data) {
      Object.assign(this, data);
      if (data.user) {
        this.user = new User(data.user);
      }
    }
  }

  getFullAddress(): string {
    return this.adresse;
  }

  getFormattedPhone(): string {
    return this.telephone;
  }
}
