import { Produit } from "./produit.model";

export class Categorie {
  id!: number;
  nom!: string;
  description?: string;
  produits?: Produit[];
  created_at?: string;
  updated_at?: string;

  constructor(data?: Partial<Categorie>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  getProductCount(): number {
    return this.produits?.length ?? 0;
  }
}
