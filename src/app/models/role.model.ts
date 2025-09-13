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
