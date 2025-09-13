import { Pack } from "./pack.model";
import { Produit } from "./produit.model";

export class DetailCommande {
  id!: number;
  commande_id!: number;
  produit_id?: number;
  pack_id?: number;
  quantite!: number;
  prix_unitaire!: number;
  produit?: Produit;
  pack?: Pack;
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<DetailCommande>) {
    if (data) {
      Object.assign(this, data);
      if (data.produit) {
        this.produit = new Produit(data.produit);
      }
      if (data.pack) {
        this.pack = new Pack(data.pack);
      }
    }
  }

  getSubtotal(): number {
    return this.quantite * this.prix_unitaire;
  }

  getFormattedSubtotal(): string {
    return `${this.getSubtotal().toFixed(2)} €`;
  }

  getItemName(): string {
    return this.produit?.nom || this.pack?.nom || 'Article inconnu';
  }

  isProduit(): boolean {
    return !!this.produit_id;
  }

  isPack(): boolean {
    return !!this.pack_id;
  }
}
