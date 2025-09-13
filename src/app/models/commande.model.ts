import { Client } from "./client.model";
import { DetailCommande } from "./detail-commande.model";
import { Facture } from "./facture.model";
import { Livraison } from "./livraison.model";

export class Commande {
  id!: number;
  date_commande!: string;
  statut!: 'en_attente' | 'en_preparation' | 'prete' | 'en_livraison' | 'livree' | 'annulee';
  mode_paiement!: 'en_ligne' | 'a_la_livraison';
  montant_total!: number;
  client_id!: number;
  client?: Client;
  detailCommandes?: DetailCommande[];
  livraison?: Livraison;
  facture?: Facture;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Commande>) {
    if (data) {
      Object.assign(this, data);
      if (data.client) {
        this.client = new Client(data.client);
      }
      if (data.detailCommandes) {
        this.detailCommandes = data.detailCommandes.map(d => new DetailCommande(d));
      }
      if (data.livraison) {
        this.livraison = new Livraison(data.livraison);
      }
      if (data.facture) {
        this.facture = new Facture(data.facture);
      }
    }
  }

  calculateTotal(): number {
    if (!this.detailCommandes) return this.montant_total;
    return this.detailCommandes.reduce((total, detail) => {
      return total + detail.getSubtotal();
    }, 0);
  }

  canBeCancelled(): boolean {
    return ['en_attente', 'en_preparation'].includes(this.statut);
  }

  getStatusLabel(): string {
    const labels: Record<string, string> = {
      'en_attente': 'En attente',
      'en_preparation': 'En préparation',
      'prete': 'Prête',
      'en_livraison': 'En livraison',
      'livree': 'Livrée',
      'annulee': 'Annulée'
    };
    return labels[this.statut] || this.statut;
  }

  getStatusColor(): string {
    const colors: Record<string, string> = {
      'en_attente': 'warning',
      'en_preparation': 'info',
      'prete': 'primary',
      'en_livraison': 'info',
      'livree': 'success',
      'annulee': 'danger'
    };
    return colors[this.statut] || 'secondary';
  }

  getPaymentMethodLabel(): string {
    return this.mode_paiement === 'en_ligne' ? 'En ligne' : 'À la livraison';
  }

  getFormattedAmount(): string {
    return `${this.montant_total.toFixed(2)} €`;
  }

  getFormattedDate(): string {
    return new Date(this.date_commande).toLocaleDateString('fr-FR');
  }

  getItemCount(): number {
    return this.detailCommandes?.reduce((total, detail) => total + detail.quantite, 0) ?? 0;
  }
}
