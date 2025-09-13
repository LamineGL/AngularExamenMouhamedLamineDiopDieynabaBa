import { Produit } from "./produit.model";
import { Promotion } from "./promotion.model";

export class Pack {
  id!: number;
  nom!: string;
  description?: string;
  prix!: number;
  active!: boolean;
  produits?: Produit[];
  promotions?: Promotion[];
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Pack>) {
    if (data) {
      Object.assign(this, data);
      if (data.produits) {
        this.produits = data.produits.map(p => new Produit(p));
      }
      if (data.promotions) {
        this.promotions = data.promotions.map(p => new Promotion(p));
      }
    }
  }

  isActive(): boolean {
    return this.active;
  }

  calculateOriginalPrice(): number {
    if (!this.produits) return 0;
    return this.produits.reduce((total, produit) => {
      const quantity = (produit as any).pivot?.quantite || 1;
      return total + (produit.prix * quantity);
    }, 0);
  }

  getSavings(): number {
    return this.calculateOriginalPrice() - this.prix;
  }

  getPrixWithPromotion(): number {
    if (this.promotions && this.promotions.length > 0) {
      const activePromotion = this.promotions.find(p => p.isActive());
      if (activePromotion) {
        return activePromotion.applyToPrice(this.prix);
      }
    }
    return this.prix;
  }

  hasActivePromotion(): boolean {
    return this.promotions?.some(p => p.isActive()) ?? false;
  }

  getFormattedPrice(): string {
    return `${this.getPrixWithPromotion().toFixed(2)} €`;
  }

  getOriginalPrice(): string {
    return `${this.prix.toFixed(2)} €`;
  }
}
