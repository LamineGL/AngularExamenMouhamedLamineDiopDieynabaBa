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
  notes_livraison?: string; // Propriété supplémentaire
  mode_paiement?: string; // Propriété manquante ajoutée
  client?: {
    id: number;
    user_id: number;
    nom: string;
    prenom: string;
    user?: { // Propriété manquante ajoutée
      id: number;
      name: string;
      email: string;
    };
  };
  livraison?: { // Propriété manquante ajoutée
    adresse_livraison?: string;
    notes?: string;
  };
  items?: any[];
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-commande-list',
  templateUrl: './commande-list.component.html',
  styleUrls: ['./commande-list.component.css']
})
export class CommandeListComponent implements OnInit {
  commandes: Commande[] = [];
  filteredCommandes: Commande[] = [];
  loading = false;
  error = '';
  successMessage = '';

  // Filtres
  searchTerm = '';
  selectedStatus: string | null = null;
  dateFrom: string = '';
  dateTo: string = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;

  statusOptions = [
    { value: 'en_attente', label: 'En attente' },
    { value: 'confirmee', label: 'Confirmée' },
    { value: 'en_preparation', label: 'En préparation' },
    { value: 'prete', label: 'Prête' },
    { value: 'en_cours_livraison', label: 'En cours de livraison' },
    { value: 'livree', label: 'Livrée' },
    { value: 'annulee', label: 'Annulée' }
  ];

  constructor(
    private commandeService: CommandeService,
    private router: Router,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCommandes();
  }

  // Méthode corrigée pour utiliser async/await avec Axios
  async loadCommandes(): Promise<void> {
    try {
      this.loading = true;
      this.error = '';

      // Utilisation d'async/await avec votre service Axios
      this.commandes = await this.commandeService.getAll();
      this.applyFilters();

    } catch (error: any) {
      this.error = 'Erreur lors du chargement des commandes';
      console.error('Erreur:', error);
    } finally {
      this.loading = false;
    }
  }

  applyFilters(): void {
    let filtered = [...this.commandes];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(commande =>
        commande.id.toString().includes(term) ||
        commande.numero_commande.toLowerCase().includes(term) ||
        commande.client?.nom?.toLowerCase().includes(term) ||
        commande.client?.prenom?.toLowerCase().includes(term)
      );
    }

    if (this.selectedStatus) {
      filtered = filtered.filter(commande => commande.statut === this.selectedStatus);
    }

    if (this.dateFrom) {
      const fromDate = new Date(this.dateFrom);
      filtered = filtered.filter(commande => new Date(commande.date_commande) >= fromDate);
    }

    if (this.dateTo) {
      const toDate = new Date(this.dateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(commande => new Date(commande.date_commande) <= toDate);
    }

    this.filteredCommandes = filtered;
    this.calculatePagination();
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredCommandes.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

  get paginatedCommandes(): Commande[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredCommandes.slice(start, end);
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = null;
    this.dateFrom = '';
    this.dateTo = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  getStatusBadgeClass(statut: string): string {
    switch (statut) {
      case 'en_attente': return 'bg-warning text-dark';
      case 'confirmee': return 'bg-info text-white';
      case 'en_preparation': return 'bg-primary text-white';
      case 'prete': return 'bg-success text-white';
      case 'en_cours_livraison': return 'bg-secondary text-white';
      case 'livree': return 'bg-success text-white';
      case 'annulee': return 'bg-danger text-white';
      default: return 'bg-light text-dark';
    }
  }

  getStatusLabel(statut: string): string {
    const option = this.statusOptions.find(s => s.value === statut);
    return option?.label || statut;
  }

  // Méthode corrigée pour utiliser async/await
  async updateStatus(commandeId: number, newStatus: string): Promise<void> {
    try {
      // Utilisation d'async/await avec votre service Axios
      const updatedCommande = await this.commandeService.updateStatus(commandeId, newStatus);

      // Mise à jour de la liste locale
      const index = this.commandes.findIndex(c => c.id === commandeId);
      if (index !== -1) {
        this.commandes[index] = updatedCommande;
        this.applyFilters();
      }

      this.successMessage = `Statut mis à jour vers "${this.getStatusLabel(newStatus)}"`;
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      this.error = 'Erreur lors de la mise à jour du statut';
      console.error('Erreur:', error);
      setTimeout(() => this.error = '', 3000);
    }
  }

  // Méthode pour supprimer une commande
  async deleteCommande(commandeId: number): Promise<void> {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
      return;
    }

    try {
      await this.commandeService.delete(commandeId);

      // Retirer la commande de la liste locale
      this.commandes = this.commandes.filter(c => c.id !== commandeId);
      this.applyFilters();

      this.successMessage = 'Commande supprimée avec succès';
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      this.error = 'Erreur lors de la suppression de la commande';
      console.error('Erreur:', error);
      setTimeout(() => this.error = '', 3000);
    }
  }

  // Méthodes utilitaires utilisant les méthodes des modèles
  formatDate(dateString: string): string {
    const commande = new Commande({ date_commande: dateString } as any);
    return commande.getFormattedDate();
  }

  formatCurrency(amount: number): string {
    const commande = new Commande({ montant_total: amount } as any);
    return commande.getFormattedAmount();
  }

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

  // Méthode pour naviguer vers les détails d'une commande
  viewDetails(commandeId: number): void {
    this.router.navigate(['/admin/commandes', commandeId]);
  }

  // Méthode pour exporter les commandes en CSV
  exportCommandes(): void {
    const csvContent = this.generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `commandes_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private generateCSV(): string {
    const headers = ['ID', 'Numéro', 'Client', 'Statut', 'Montant', 'Date commande'];
    const rows = this.filteredCommandes.map(commande => [
      commande.id.toString(),
      commande.numero_commande,
      `${commande.client?.prenom || ''} ${commande.client?.nom || ''}`.trim(),
      this.getStatusLabel(commande.statut),
      this.formatCurrency(commande.montant_total),
      this.formatDate(commande.date_commande)
    ]);

    const csvArray = [headers, ...rows];
    return csvArray.map(row =>
      row.map(field => `"${field.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
  }

  // Méthodes de gestion des erreurs
  clearMessages(): void {
    this.error = '';
    this.successMessage = '';
  }

  // Méthode pour rafraîchir les données
  async refreshData(): Promise<void> {
    await this.loadCommandes();
    this.successMessage = 'Données rafraîchies';
    setTimeout(() => this.successMessage = '', 2000);
  }
}
