export class Facture {
  id!: number;
  commande_id!: number;
  montant_total!: number;
  date_facture!: string;
  numero_facture!: string;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Facture>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  getFormattedAmount(): string {
    return `${this.montant_total.toFixed(2)} €`;
  }

  getFormattedDate(): string {
    return new Date(this.date_facture).toLocaleDateString('fr-FR');
  }

  getShortNumber(): string {
    return this.numero_facture.split('-').pop() || this.numero_facture;
  }
}
