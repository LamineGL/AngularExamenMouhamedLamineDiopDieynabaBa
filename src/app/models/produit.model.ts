import { Categorie } from "./categorie.model";
import { Promotion } from "./promotion.model";

export class Produit {
  id!: number;
  nom!: string;
  description?: string;
  prix!: number;
  stock!: number;
  photo?: string;
  allergenes?: string;
  categorie_id!: number;
  categorie?: Categorie;
  promotions?: Promotion[];
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Produit>) {
    if (data) {
      Object.assign(this, data);
      if (data.categorie) {
        this.categorie = new Categorie(data.categorie);
      }
      if (data.promotions) {
        this.promotions = data.promotions.map(p => new Promotion(p));
      }
    }
  }

  isInStock(): boolean {
    return this.stock > 0;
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

  getActivePromotion(): Promotion | null {
    return this.promotions?.find(p => p.isActive()) ?? null;
  }

  getFormattedPrice(): string {
    return `${this.getPrixWithPromotion().toFixed(2)} €`;
  }

  getOriginalPrice(): string {
    return `${this.prix.toFixed(2)} €`;
  }

  getAllergenesList(): string[] {
    return this.allergenes ? this.allergenes.split(',').map(a => a.trim()) : [];
  }
}
