import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommandeService, Commande } from '../../services/commande.service';
import { ProduitService, Produit } from '../../services/produit.service';
import { UserService, User } from '../../services/user.service';
import { PromotionService, Promotion } from '../../services/promotion.service';

interface DashboardStats {
  totalCommandes: number;
  commandesEnAttente: number;
  commandesEnPreparation: number;
  commandesLivrees: number;
  chiffreAffaires: number;
  totalProduits: number;
  produitsEnRupture: number;
  totalUtilisateurs: number;
  promotionsActives: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;
  stats: DashboardStats = {
    totalCommandes: 0,
    commandesEnAttente: 0,
    commandesEnPreparation: 0,
    commandesLivrees: 0,
    chiffreAffaires: 0,
    totalProduits: 0,
    produitsEnRupture: 0,
    totalUtilisateurs: 0,
    promotionsActives: 0
  };

  recentCommandes: Commande[] = [];
  produitsPopulaires: Produit[] = [];
  loading = false;
  error = '';

  // Données pour les graphiques
  commandesParMois: any[] = [];
  ventesParCategorie: any[] = [];

  constructor(
    public authService: AuthService,
    private commandeService: CommandeService,
    private produitService: ProduitService,
    private userService: UserService,
    private promotionService: PromotionService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  async loadDashboardData(): Promise<void> {
    this.loading = true;
    this.error = '';

    console.log('🔄 Début chargement dashboard');
    console.log('👤 User:', this.currentUser);
    console.log('🔑 Token:', this.authService.getToken());

    try {
      // Charger les données selon le rôle
      if (this.authService.isAdmin()) {
        console.log('📊 Mode Admin');
        await this.loadAdminDashboard();
      } else if (this.authService.isEmployee()) {
        console.log('👨‍💼 Mode Employé');
        await this.loadEmployeeDashboard();
      } else {
        console.log('👤 Mode Client');
        await this.loadClientDashboard();
      }
    } catch (error: any) {
      console.error('❌ Erreur loadDashboardData:', error);
      this.error = `Erreur lors du chargement: ${error.message || error}`;
    } finally {
      this.loading = false;
    }
  }

  private async loadAdminDashboard(): Promise<void> {
    console.log('🔄 loadAdminDashboard - Début');

    try {
      // Charger toutes les données en parallèle avec Promise.all
      const [commandes, produits, users, promotions] = await Promise.all([
        this.commandeService.getAll(),
        this.produitService.getAll(),
        this.userService.getAll(),
        this.promotionService.getActive()
      ]);

      console.log('✅ Données reçues:', {
        commandes: commandes.length,
        produits: produits.length,
        users: users.length,
        promotions: promotions.length
      });

      this.calculateAdminStats({ commandes, produits, users, promotions });
      this.recentCommandes = commandes.slice(0, 5);
    } catch (error) {
      console.error('❌ Erreur loadAdminDashboard:', error);
      throw error;
    }
  }

  private async loadEmployeeDashboard(): Promise<void> {
    try {
      const [commandes, produits, promotions] = await Promise.all([
        this.commandeService.getAll(),
        this.produitService.getAll(),
        this.promotionService.getActive()
      ]);

      this.calculateEmployeeStats({ commandes, produits, promotions });
      this.recentCommandes = commandes.slice(0, 5);
    } catch (error) {
      console.error('❌ Erreur loadEmployeeDashboard:', error);
      throw error;
    }
  }

  private async loadClientDashboard(): Promise<void> {
    try {
      const commandes = await this.commandeService.getAll();

      this.calculateClientStats(commandes);
      this.recentCommandes = commandes.slice(0, 5);
    } catch (error) {
      console.error('❌ Erreur loadClientDashboard:', error);
      throw error;
    }
  }

  private calculateAdminStats(data: any): void {
    const { commandes, produits, users, promotions } = data;

    this.stats.totalCommandes = commandes.length;
    this.stats.commandesEnAttente = commandes.filter((c: Commande) => c.statut === 'en_attente').length;
    this.stats.commandesEnPreparation = commandes.filter((c: Commande) => c.statut === 'en_preparation').length;
    this.stats.commandesLivrees = commandes.filter((c: Commande) => c.statut === 'livree').length;

    this.stats.chiffreAffaires = commandes
      .filter((c: Commande) => c.statut === 'livree')
      .reduce((total: number, c: Commande) => total + c.montant_total, 0);

    this.stats.totalProduits = produits.length;
    this.stats.produitsEnRupture = produits.filter((p: Produit) => p.stock === 0).length;
    this.stats.totalUtilisateurs = users.length;
    this.stats.promotionsActives = promotions.length;

    this.calculateCharts(commandes, produits);
  }

  private calculateEmployeeStats(data: any): void {
    const { commandes, produits, promotions } = data;

    this.stats.totalCommandes = commandes.length;
    this.stats.commandesEnAttente = commandes.filter((c: Commande) => c.statut === 'en_attente').length;
    this.stats.commandesEnPreparation = commandes.filter((c: Commande) => c.statut === 'en_preparation').length;
    this.stats.commandesLivrees = commandes.filter((c: Commande) => c.statut === 'livree').length;

    this.stats.totalProduits = produits.length;
    this.stats.produitsEnRupture = produits.filter((p: Produit) => p.stock === 0).length;
    this.stats.promotionsActives = promotions.length;
  }

  private calculateClientStats(commandes: Commande[]): void {
    // Filtrer les commandes du client connecté
    const clientCommandes = commandes.filter(c => c.client?.user_id === this.currentUser?.id);

    this.stats.totalCommandes = clientCommandes.length;
    this.stats.commandesEnAttente = clientCommandes.filter(c => c.statut === 'en_attente').length;
    this.stats.commandesEnPreparation = clientCommandes.filter(c => c.statut === 'en_preparation').length;
    this.stats.commandesLivrees = clientCommandes.filter(c => c.statut === 'livree').length;

    this.stats.chiffreAffaires = clientCommandes
      .filter(c => c.statut === 'livree')
      .reduce((total, c) => total + c.montant_total, 0);
  }

  private calculateCharts(commandes: Commande[], produits: Produit[]): void {
    // Graphique commandes par mois (6 derniers mois)
    const now = new Date();
    const monthsData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthCommandes = commandes.filter(c => {
        const commandeDate = new Date(c.date_commande);
        return commandeDate.getMonth() === date.getMonth() &&
               commandeDate.getFullYear() === date.getFullYear();
      });

      monthsData.push({
        mois: date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }),
        commandes: monthCommandes.length,
        chiffreAffaires: monthCommandes
          .filter(c => c.statut === 'livree')
          .reduce((total, c) => total + c.montant_total, 0)
      });
    }

    this.commandesParMois = monthsData;

    // Graphique ventes par catégorie
    const categoriesMap = new Map();
    produits.forEach(p => {
      if (p.categorie) {
        const existing = categoriesMap.get(p.categorie.nom) || 0;
        categoriesMap.set(p.categorie.nom, existing + p.stock);
      }
    });

    this.ventesParCategorie = Array.from(categoriesMap.entries()).map(([nom, stock]) => ({
      categorie: nom,
      stock: stock
    }));
  }

  getWelcomeMessage(): string {
    const hour = new Date().getHours();
    let greeting = 'Bonjour';

    if (hour < 12) greeting = 'Bonjour';
    else if (hour < 18) greeting = 'Bon après-midi';
    else greeting = 'Bonsoir';

    const userName = this.currentUser?.name || this.currentUser?.nom || 'Utilisateur';
    return `${greeting}, ${userName}!`;
  }

  getRoleDisplayName(): string {
    if (this.authService.isAdmin()) return 'Administrateur';
    if (this.authService.isEmployee()) return 'Employé';
    return 'Client';
  }

  getStatColor(statName: string): string {
    const colors: { [key: string]: string } = {
      totalCommandes: 'primary',
      commandesEnAttente: 'warning',
      commandesEnPreparation: 'info',
      commandesLivrees: 'success',
      chiffreAffaires: 'success',
      totalProduits: 'primary',
      produitsEnRupture: 'danger',
      totalUtilisateurs: 'secondary',
      promotionsActives: 'info'
    };
    return colors[statName] || 'secondary';
  }

  getStatIcon(statName: string): string {
    const icons: { [key: string]: string } = {
      totalCommandes: '📦',
      commandesEnAttente: '⏳',
      commandesEnPreparation: '👨‍🍳',
      commandesLivrees: '✅',
      chiffreAffaires: '💰',
      totalProduits: '🥖',
      produitsEnRupture: '⚠️',
      totalUtilisateurs: '👥',
      promotionsActives: '🎉'
    };
    return icons[statName] || '📊';
  }

  // Méthodes pour le template HTML
  getStatusLabel(statut: string): string {
    const labels: { [key: string]: string } = {
      'en_attente': 'En Attente',
      'confirmee': 'Confirmée',
      'en_preparation': 'En Préparation',
      'prete': 'Prête',
      'en_cours_livraison': 'En Livraison',
      'livree': 'Livrée',
      'annulee': 'Annulée'
    };
    return labels[statut] || statut;
  }

  getFormattedDate(date: string | Date): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getCommandeStatColor(statut: string): string {
    const colors: { [key: string]: string } = {
      'en_attente': 'warning',
      'confirmee': 'info',
      'en_preparation': 'primary',
      'prete': 'success',
      'en_cours_livraison': 'info',
      'livree': 'success',
      'annulee': 'danger'
    };
    return colors[statut] || 'secondary';
  }

  formatCurrency(amount: number): string {
    return `${amount.toLocaleString()} FCFA`;
  }

  refreshData(): void {
    this.loadDashboardData();
  }
}
