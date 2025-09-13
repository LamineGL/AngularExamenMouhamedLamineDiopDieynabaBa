import { Injectable } from '@angular/core';
import axios from 'axios';
import { AuthService } from './auth.service';

export interface Commande {
  id: number;
  numero_commande: string;
  client_id: number;
  statut: 'en_attente' | 'confirmee' | 'en_preparation' | 'prete' | 'en_cours_livraison' | 'livree' | 'annulee';
  montant_total: number;
  date_commande: string;
  date_livraison?: string;
  adresse_livraison?: string;
  notes?: string;
  notes_livraison?: string; // Pour les templates qui utilisent cette propriété
  mode_paiement?: string; // Propriété pour le mode de paiement
  client?: {
    id: number;
    user_id: number;
    nom: string;
    prenom: string;
    user?: { // Propriété imbriquée pour les templates
      id: number;
      name: string;
      email: string;
    };
  };
  livraison?: { // Propriété pour les informations de livraison séparées
    adresse_livraison?: string;
    notes?: string;
  };
  items?: CommandeItem[];
  created_at: string;
  updated_at: string;
}

export interface CommandeItem {
  id: number;
  commande_id: number;
  produit_id: number;
  quantite: number;
  prix_unitaire: number;
  produit?: {
    id: number;
    nom: string;
    prix: number;
  };
  created_at: string;
  updated_at: string;
}

// Interface pour les données de création/modification
export interface CommandeFormData {
  client_id: number;
  adresse_livraison?: string;
  notes?: string;
  notes_livraison?: string;
  mode_paiement?: string;
  items: CommandeItemFormData[];
  packs?: PackFormData[]; // Support des packs si nécessaire
  montant_total: number;
}

export interface CommandeItemFormData {
  produit_id: number;
  quantite: number;
  prix_unitaire?: number; // Calculé automatiquement si pas fourni
}

export interface PackFormData {
  pack_id: number;
  quantite: number;
}

// Interface pour les filtres
export interface CommandeFilters {
  searchTerm?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  clientId?: number;
}

// Interface pour les statistiques
export interface CommandeStats {
  total: number;
  enAttente: number;
  enCours: number;
  terminees: number;
  chiffreAffaires: number;
  commandesDuJour: number;
  commandesDuMois: number;
}

@Injectable({
  providedIn: 'root'
})
export class CommandeService {
  private baseUrl = 'http://localhost:8000/api';

  constructor(private authService: AuthService) {}

  private getHeaders() {
    const token = this.authService.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  async getAll(filters?: CommandeFilters): Promise<Commande[]> {
    try {
      const params: any = {};

      if (filters) {
        if (filters.searchTerm) params.search = filters.searchTerm;
        if (filters.status) params.statut = filters.status;
        if (filters.dateFrom) params.date_from = filters.dateFrom;
        if (filters.dateTo) params.date_to = filters.dateTo;
        if (filters.clientId) params.client_id = filters.clientId;
      }

      const response = await axios.get(`${this.baseUrl}/commandes`, {
        headers: this.getHeaders(),
        params
      });

      console.log('CommandeService.getAll - Réponse:', response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error('CommandeService.getAll - Erreur:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Commande> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes/${id}`, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.getById - Erreur:', error);
      throw error;
    }
  }

  async create(commande: CommandeFormData): Promise<Commande> {
    try {
      const response = await axios.post(`${this.baseUrl}/commandes`, commande, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.create - Erreur:', error);
      throw error;
    }
  }

  async update(id: number, commande: Partial<CommandeFormData>): Promise<Commande> {
    try {
      const response = await axios.put(`${this.baseUrl}/commandes/${id}`, commande, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.update - Erreur:', error);
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await axios.delete(`${this.baseUrl}/commandes/${id}`, {
        headers: this.getHeaders()
      });
      return true;
    } catch (error) {
      console.error('CommandeService.delete - Erreur:', error);
      throw error;
    }
  }

  async updateStatus(id: number, statut: string): Promise<Commande> {
    try {
      const response = await axios.patch(`${this.baseUrl}/commandes/${id}/status`, { statut }, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.updateStatus - Erreur:', error);
      throw error;
    }
  }

  // Méthodes spécifiques aux commandes
  async getCommandesByClient(clientId: number): Promise<Commande[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/clients/${clientId}/commandes`, {
        headers: this.getHeaders()
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('CommandeService.getCommandesByClient - Erreur:', error);
      throw error;
    }
  }

  async getCommandesByStatus(status: string): Promise<Commande[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes`, {
        headers: this.getHeaders(),
        params: { statut: status }
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('CommandeService.getCommandesByStatus - Erreur:', error);
      throw error;
    }
  }

  async getCommandesDuJour(): Promise<Commande[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get(`${this.baseUrl}/commandes`, {
        headers: this.getHeaders(),
        params: { date_from: today, date_to: today }
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('CommandeService.getCommandesDuJour - Erreur:', error);
      throw error;
    }
  }

  async getStats(): Promise<CommandeStats> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes/stats`, {
        headers: this.getHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.getStats - Erreur:', error);

      // Retourner des stats par défaut en cas d'erreur
      return {
        total: 0,
        enAttente: 0,
        enCours: 0,
        terminees: 0,
        chiffreAffaires: 0,
        commandesDuJour: 0,
        commandesDuMois: 0
      };
    }
  }

  // Méthodes de validation des commandes
  async confirmerCommande(id: number): Promise<Commande> {
    return this.updateStatus(id, 'confirmee');
  }

  async mettreEnPreparation(id: number): Promise<Commande> {
    return this.updateStatus(id, 'en_preparation');
  }

  async marquerPrete(id: number): Promise<Commande> {
    return this.updateStatus(id, 'prete');
  }

  async lancerLivraison(id: number): Promise<Commande> {
    return this.updateStatus(id, 'en_cours_livraison');
  }

  async marquerLivree(id: number): Promise<Commande> {
    return this.updateStatus(id, 'livree');
  }

  async annulerCommande(id: number): Promise<Commande> {
    return this.updateStatus(id, 'annulee');
  }

  // Méthodes pour les documents
  async downloadInvoice(id: number): Promise<Blob> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes/${id}/invoice`, {
        headers: this.getHeaders(),
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.downloadInvoice - Erreur:', error);
      throw error;
    }
  }

  async downloadReceipt(id: number): Promise<Blob> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes/${id}/receipt`, {
        headers: this.getHeaders(),
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('CommandeService.downloadReceipt - Erreur:', error);
      throw error;
    }
  }

  // Méthode de recherche
  async searchCommandes(query: string): Promise<Commande[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/commandes/search`, {
        headers: this.getHeaders(),
        params: { q: query }
      });

      const rawData = response.data.data || response.data;
      return rawData.map((data: any) => new Commande(data));
    } catch (error) {
      console.error('CommandeService.searchCommandes - Erreur:', error);
      throw error;
    }
  }

  // Méthode pour calculer le total d'une commande
  calculateCommandeTotal(items: ProductFormItem[], produits: Produit[]): number {
    return items.reduce((total, item) => {
      const produit = produits.find(p => p.id === item.produit_id);
      if (produit) {
        return total + (produit.getPrixWithPromotion() * item.quantite);
      }
      return total;
    }, 0);
  }

  // Méthode pour valider une commande avant soumission
  validateCommande(formData: CommandeFormData): string[] {
    const errors: string[] = [];

    if (!formData.client_id) {
      errors.push('Client requis');
    }

    const hasItems = (formData.produits && formData.produits.length > 0) ||
                     (formData.packs && formData.packs.length > 0);

    if (!hasItems) {
      errors.push('Au moins un produit ou pack est requis');
    }

    if (formData.produits) {
      formData.produits.forEach((item, index) => {
        if (!item.produit_id) {
          errors.push(`Produit requis pour l'item ${index + 1}`);
        }
        if (!item.quantite || item.quantite <= 0) {
          errors.push(`Quantité valide requise pour l'item ${index + 1}`);
        }
      });
    }

    if (formData.packs) {
      formData.packs.forEach((pack, index) => {
        if (!pack.pack_id) {
          errors.push(`Pack requis pour l'item ${index + 1}`);
        }
        if (!pack.quantite || pack.quantite <= 0) {
          errors.push(`Quantité valide requise pour le pack ${index + 1}`);
        }
      });
    }

    if (formData.montant_total <= 0) {
      errors.push('Le montant total doit être supérieur à 0');
    }

    return errors;
  }

  // Méthode pour formater les données avant envoi
  formatCommandeData(formData: any): CommandeFormData {
    return {
      client_id: Number(formData.client_id),
      adresse_livraison: formData.adresse_livraison || '',
      notes: formData.notes || formData.notes_livraison || '',
      mode_paiement: formData.mode_paiement || 'a_la_livraison',
      montant_total: Number(formData.montant_total),
      produits: (formData.produits || []).map((item: any) => ({
        produit_id: Number(item.produit_id),
        quantite: Number(item.quantite),
        prix_unitaire: Number(item.prix_unitaire || 0)
      })),
      packs: (formData.packs || []).map((pack: any) => ({
        pack_id: Number(pack.pack_id),
        quantite: Number(pack.quantite),
        prix_unitaire: Number(pack.prix_unitaire || 0)
      }))
    };
  }
}
