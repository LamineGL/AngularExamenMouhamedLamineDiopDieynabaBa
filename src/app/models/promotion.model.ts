import { Pack } from "./pack.model";
import { Produit } from "./produit.model";

export class Promotion {
  id!: number;
  nom!: string;
  description?: string;
  date_debut!: string;
  date_fin!: string;
  reduction!: number;
  active!: boolean;
  produits?: Produit[];
  packs?: Pack[];
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Promotion>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  isActive(): boolean {
    if (!this.active) return false;

    const now = new Date();
    const debut = new Date(this.date_debut);
    const fin = new Date(this.date_fin);
    return now >= debut && now <= fin;
  }

  applyToPrice(price: number): number {
    if (this.isActive()) {
      return price - (price * this.reduction / 100);
    }
    return price;
  }

  getFormattedReduction(): string {
    return `${this.reduction}%`;
  }

  getRemainingDays(): number {
    const now = new Date();
    const fin = new Date(this.date_fin);
    const diffTime = fin.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
