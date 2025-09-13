import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProduitService, Produit } from '../../services/produit.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-produit-list',
  templateUrl: './produit-list.component.html',
  styleUrls: ['./produit-list.component.css']
})
export class ProduitListComponent implements OnInit {
  produits: Produit[] = [];
  filteredProduits: Produit[] = [];
  loading = false;
  error = '';
  successMessage = '';

  // Filtres
  searchTerm = '';
  selectedCategory: number | null = null;
  selectedCategoryId: number | null = null; // Propriété manquante pour le template
  showOutOfStock = true;
  sortBy = 'nom';
  sortDirection = 'asc';

  // Pagination
  currentPage = 1;
  itemsPerPage = 12;
  totalPages = 0;

  // Catégories (à adapter selon votre API)
  categories = [
    { id: 1, nom: 'Pain' },
    { id: 2, nom: 'Viennoiseries' },
    { id: 3, nom: 'Pâtisseries' },
    { id: 4, nom: 'Gâteaux' }
  ];

  constructor(
    private produitService: ProduitService,
    private router: Router,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadProduits();
  }

  // Méthode corrigée pour utiliser async/await
  async loadProduits(): Promise<void> {
    try {
      this.loading = true;
      this.error = '';

      // Utilisation d'async/await avec votre service Axios
      this.produits = await this.produitService.getAll();
      this.applyFilters();

    } catch (error: any) {
      console.error('Erreur lors du chargement des produits:', error);
      this.error = 'Erreur lors du chargement des produits';
    } finally {
      this.loading = false;
    }
  }

  applyFilters(): void {
    let filtered = [...this.produits];

    // Filtre par terme de recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(produit =>
        produit.nom.toLowerCase().includes(term) ||
        (produit.description && produit.description.toLowerCase().includes(term))
      );
    }

    // Filtre par catégorie
    if (this.selectedCategory !== null) {
      filtered = filtered.filter(produit => produit.categorie_id === this.selectedCategory);
    }

    // Filtre par stock
    if (!this.showOutOfStock) {
      filtered = filtered.filter(produit => produit.stock > 0);
    }

    // Tri
    filtered = this.sortProduits(filtered);

    this.filteredProduits = filtered;
    this.calculatePagination();
  }

  sortProduits(produits: Produit[]): Produit[] {
    return produits.sort((a, b) => {
      let valueA: any, valueB: any;

      switch (this.sortBy) {
        case 'nom':
          valueA = a.nom.toLowerCase();
          valueB = b.nom.toLowerCase();
          break;
        case 'prix':
          valueA = a.prix;
          valueB = b.prix;
          break;
        case 'stock':
          valueA = a.stock;
          valueB = b.stock;
          break;
        case 'created_at':
          valueA = new Date(a.created_at);
          valueB = new Date(b.created_at);
          break;
        default:
          return 0;
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredProduits.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

  get paginatedProduits(): Produit[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredProduits.slice(start, end);
  }

  // Méthodes de filtrage
  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = null;
    this.showOutOfStock = true;
    this.sortBy = 'nom';
    this.sortDirection = 'asc';
    this.currentPage = 1;
    this.applyFilters();
  }

  // Méthodes de gestion des produits
  async deleteProduit(produit: Produit): Promise<void> {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le produit "${produit.nom}" ?`)) {
      return;
    }

    try {
      await this.produitService.delete(produit.id);

      // Retirer le produit de la liste locale
      this.produits = this.produits.filter(p => p.id !== produit.id);
      this.applyFilters();

      this.successMessage = 'Produit supprimé avec succès';
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      this.error = 'Erreur lors de la suppression du produit';
      setTimeout(() => this.error = '', 3000);
    }
  }

  async updateStock(produit: Produit, newStock: number): Promise<void> {
    try {
      const updatedProduit = await this.produitService.updateStock(produit.id, newStock);

      // Mettre à jour dans la liste locale
      const index = this.produits.findIndex(p => p.id === produit.id);
      if (index !== -1) {
        this.produits[index] = updatedProduit;
        this.applyFilters();
      }

      this.successMessage = 'Stock mis à jour avec succès';
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du stock:', error);
      this.error = 'Erreur lors de la mise à jour du stock';
      setTimeout(() => this.error = '', 3000);
    }
  }

  // Méthodes utilitaires
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  getImageUrl(imageName?: string): string {
    if (!imageName) {
      return '/assets/images/no-image.png'; // Image par défaut
    }

    // Si l'image commence par http, c'est une URL complète
    if (imageName.startsWith('http')) {
      return imageName;
    }

    // Sinon, construire l'URL avec votre chemin d'images
    return `http://localhost:8000/storage/produits/${imageName}`;
  }

  getStockBadgeClass(stock: number): string {
    if (stock === 0) return 'bg-danger text-white';
    if (stock <= 5) return 'bg-warning text-dark';
    if (stock <= 20) return 'bg-info text-white';
    return 'bg-success text-white';
  }

  getStockStatus(stock: number): string {
    if (stock === 0) return 'Rupture';
    if (stock <= 5) return 'Faible';
    if (stock <= 20) return 'Moyen';
    return 'En stock';
  }

  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category?.nom || 'Non catégorisé';
  }

  // Méthodes de navigation
  viewDetails(produitId: number): void {
    this.router.navigate(['/produits', produitId]);
  }

  editProduit(produitId: number): void {
    this.router.navigate(['/admin/produits/edit', produitId]);
  }

  createProduit(): void {
    this.router.navigate(['/admin/produits/create']);
  }

  // Méthodes de pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  get pageNumbers(): number[] {
    const pages = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Méthodes de permissions
  canEdit(): boolean {
    return this.authService.isAdmin() || this.authService.isEmployee();
  }

  canDelete(): boolean {
    return this.authService.isAdmin();
  }

  canCreate(): boolean {
    return this.authService.isAdmin() || this.authService.isEmployee();
  }

  // Export des données
  exportProduits(): void {
    const csvContent = this.generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produits_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private generateCSV(): string {
    const headers = ['ID', 'Nom', 'Description', 'Prix', 'Stock', 'Catégorie'];
    const rows = this.filteredProduits.map(produit => [
      produit.id.toString(),
      produit.nom,
      produit.description || '',
      this.formatCurrency(produit.prix),
      produit.stock.toString(),
      this.getCategoryName(produit.categorie_id)
    ]);

    const csvArray = [headers, ...rows];
    return csvArray.map(row =>
      row.map(field => `"${field.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
  }

  // Recherche avancée
  async searchProduits(query: string): Promise<void> {
    if (!query.trim()) {
      await this.loadProduits();
      return;
    }

    try {
      this.loading = true;
      this.produits = await this.produitService.searchProduits(query);
      this.applyFilters();
    } catch (error: any) {
      console.error('Erreur lors de la recherche:', error);
      this.error = 'Erreur lors de la recherche';
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour rafraîchir
  async refreshData(): Promise<void> {
    await this.loadProduits();
    this.successMessage = 'Données rafraîchies';
    setTimeout(() => this.successMessage = '', 2000);
  }

  // Statistiques rapides
  getProduitStats() {
    const total = this.produits.length;
    const inStock = this.produits.filter(p => p.stock > 0).length;
    const outOfStock = this.produits.filter(p => p.stock === 0).length;
    const lowStock = this.produits.filter(p => p.stock > 0 && p.stock <= 5).length;

    return { total, inStock, outOfStock, lowStock };
  }
}
