export class Livraison {
  id!: number;
  commande_id!: number;
  date_livraison?: string;
  statut!: 'en_attente' | 'en_cours' | 'livree';
  adresse_livraison!: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Livraison>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  getStatusLabel(): string {
    const labels: Record<string, string> = {
      'en_attente': 'En attente',
      'en_cours': 'En cours',
      'livree': 'Livrée'
    };
    return labels[this.statut] || this.statut;
  }

  getStatusColor(): string {
    const colors: Record<string, string> = {
      'en_attente': 'warning',
      'en_cours': 'info',
      'livree': 'success'
    };
    return colors[this.statut] || 'secondary';
  }

  isDelivered(): boolean {
    return this.statut === 'livree';
  }

  getFormattedDeliveryDate(): string {
    return this.date_livraison ? new Date(this.date_livraison).toLocaleDateString('fr-FR') : '';
  }
}
