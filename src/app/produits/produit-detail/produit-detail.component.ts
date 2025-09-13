import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProduitService } from '../../services/produit.service';
import { AuthService } from '../../services/auth.service';

// Interface pour les produits (adaptez selon votre modèle)
interface Produit {
  id: number;
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  photo?: string;
  image?: string; // Alternative au cas où votre API utilise 'image' au lieu de 'photo'
  categorie_id: number;
  categorie?: {
    id: number;
    nom: string;
  };
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-produit-detail',
  templateUrl: './produit-detail.component.html',
  styleUrls: ['./produit-detail.component.css']
})
export class ProduitDetailComponent implements OnInit {
  produit: Produit | null = null;
  loading = false;
  error = '';
  successMessage = '';
  quantity = 1; // Pour le template - propriété manquante
  allergenes: string[] = []; // Pour le template - propriété manquante

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private produitService: ProduitService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadProduit();
  }

  // Méthode corrigée pour utiliser async/await
  async loadProduit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'ID de produit invalide';
      return;
    }

    try {
      this.loading = true;
      this.error = '';

      // Utilisation d'async/await avec votre service Axios
      this.produit = await this.produitService.getById(id);

    } catch (error: any) {
      console.error('Erreur lors du chargement du produit:', error);

      if (error.response?.status === 404) {
        this.error = 'Produit non trouvé';
      } else {
        this.error = 'Erreur lors du chargement du produit';
      }
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour supprimer le produit
  async deleteProduit(): Promise<void> {
    if (!this.produit) return;

    if (!confirm(`Êtes-vous sûr de vouloir supprimer le produit "${this.produit.nom}" ?`)) {
      return;
    }

    try {
      this.loading = true;

      // Utilisation d'async/await avec votre service Axios
      await this.produitService.delete(this.produit.id);

      this.successMessage = 'Produit supprimé avec succès';
      setTimeout(() => {
        this.router.navigate(['/admin/produits']);
      }, 1500);

    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      this.error = 'Erreur lors de la suppression du produit';
      setTimeout(() => this.error = '', 3000);
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour mettre à jour le stock
  async updateStock(newStock: number): Promise<void> {
    if (!this.produit) return;

    try {
      this.loading = true;

      // Utilisation d'async/await avec votre service Axios
      const updatedProduit = await this.produitService.update(this.produit.id, { stock: newStock });

      this.produit = updatedProduit;
      this.successMessage = 'Stock mis à jour avec succès';
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du stock:', error);
      this.error = 'Erreur lors de la mise à jour du stock';
      setTimeout(() => this.error = '', 3000);
    } finally {
      this.loading = false;
    }
  }

  // Méthodes utilitaires
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getImageUrl(imageName?: string): string {
    if (!imageName) {
      return '/assets/images/no-image.png'; // Image par défaut
    }

    // Adapter selon votre configuration d'images
    if (imageName.startsWith('http')) {
      return imageName;
    }

    return `http://localhost:8000/storage/produits/${imageName}`;
  }

  getStockBadgeClass(stock: number): string {
    if (stock === 0) return 'bg-danger text-white';
    if (stock <= 5) return 'bg-warning text-dark';
    if (stock <= 20) return 'bg-info text-white';
    return 'bg-success text-white';
  }

  getStockStatus(stock: number): string {
    if (stock === 0) return 'Rupture de stock';
    if (stock <= 5) return 'Stock faible';
    if (stock <= 20) return 'Stock moyen';
    return 'En stock';
  }

  // Méthodes de navigation
  editProduit(): void {
    if (this.produit) {
      this.router.navigate(['/admin/produits/edit', this.produit.id]);
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/produits']);
  }

  // Méthodes de gestion
  canEdit(): boolean {
    return this.authService.isAdmin() || this.authService.isEmployee();
  }

  canDelete(): boolean {
    return this.authService.isAdmin();
  }

  // Méthode pour ajouter au panier (si applicable)
  addToCart(quantity: number = 1): void {
    if (!this.produit || this.produit.stock < quantity) {
      this.error = 'Stock insuffisant';
      setTimeout(() => this.error = '', 3000);
      return;
    }

    // TODO: Implémenter l'ajout au panier
    console.log(`Ajout de ${quantity} ${this.produit.nom} au panier`);
    this.successMessage = `${quantity} ${this.produit.nom} ajouté(s) au panier`;
    setTimeout(() => this.successMessage = '', 3000);
  }
}s
