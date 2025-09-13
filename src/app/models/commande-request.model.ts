export class CommandeRequest {
  produits?: Array<{
    produit_id: number;
    quantite: number;
  }>;
  packs?: Array<{
    pack_id: number;
    quantite: number;
  }>;
  mode_paiement!: 'en_ligne' | 'a_la_livraison';
  adresse_livraison!: string;
  notes_livraison?: string;

  constructor(data?: Partial<CommandeRequest>) {
    if (data) {
      Object.assign(this, data);
    }
  }

isValid(): boolean {
  const hasItems = Boolean((this.produits && this.produits.length > 0) ||
                          (this.packs && this.packs.length > 0));
  const hasPaymentMethod = Boolean(this.mode_paiement);
  const hasAddress = Boolean(this.adresse_livraison);

  return hasItems && hasPaymentMethod && hasAddress;
}

  getTotalItems(): number {
    const produitsCount = this.produits?.reduce((sum, p) => sum + p.quantite, 0) ?? 0;
    const packsCount = this.packs?.reduce((sum, p) => sum + p.quantite, 0) ?? 0;
    return produitsCount + packsCount;
  }

  getPaymentMethodLabel(): string {
    return this.mode_paiement === 'en_ligne' ? 'En ligne' : 'À la livraison';
  }
}
