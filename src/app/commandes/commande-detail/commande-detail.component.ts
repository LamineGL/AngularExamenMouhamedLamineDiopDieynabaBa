import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommandeService, Commande } from '../../services/commande.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-commande-detail',
  templateUrl: './commande-detail.component.html',
  styleUrls: ['./commande-detail.component.css']
})
export class CommandeDetailComponent implements OnInit {
  commande: Commande | null = null;
  loading = false;
  error = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private commandeService: CommandeService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCommande();
  }

  // Méthode corrigée pour utiliser async/await
  async loadCommande(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'ID de commande invalide';
      return;
    }

    try {
      this.loading = true;
      this.error = '';

      // Utilisation d'async/await avec votre service Axios
      this.commande = await this.commandeService.getById(id);

    } catch (error: any) {
      console.error('Erreur lors du chargement de la commande:', error);
      this.error = 'Erreur lors du chargement de la commande';
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour mettre à jour le statut
  async updateStatus(newStatus: string): Promise<void> {
    if (!this.commande) return;

    try {
      this.loading = true;

      // Utilisation d'async/await avec votre service Axios
      this.commande = await this.commandeService.updateStatus(this.commande.id, newStatus);

      this.successMessage = `Statut mis à jour vers "${newStatus}"`;
      setTimeout(() => this.successMessage = '', 3000);

    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      this.error = 'Erreur lors de la mise à jour du statut';
      setTimeout(() => this.error = '', 3000);
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour supprimer la commande
  async deleteCommande(): Promise<void> {
    if (!this.commande) return;

    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
      return;
    }

    try {
      this.loading = true;

      // Utilisation d'async/await avec votre service Axios
      await this.commandeService.delete(this.commande.id);

      this.successMessage = 'Commande supprimée avec succès';
      setTimeout(() => {
        this.router.navigate(['/admin/commandes']);
      }, 1500);

    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      this.error = 'Erreur lors de la suppression de la commande';
      setTimeout(() => this.error = '', 3000);
    } finally {
      this.loading = false;
    }
  }

  // Méthodes utilitaires
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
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

  getStatusOptions() {
    return [
      { value: 'en_attente', label: 'En attente' },
      { value: 'confirmee', label: 'Confirmée' },
      { value: 'en_preparation', label: 'En préparation' },
      { value: 'prete', label: 'Prête' },
      { value: 'en_cours_livraison', label: 'En cours de livraison' },
      { value: 'livree', label: 'Livrée' },
      { value: 'annulee', label: 'Annulée' }
    ];
  }

  // Méthodes pour les actions (à implémenter si nécessaire)
  downloadInvoice(commandeId: number): void {
    // TODO: Implémenter le téléchargement de facture
    console.log('Téléchargement facture pour commande:', commandeId);
  }

  downloadReceipt(commandeId: number): void {
    // TODO: Implémenter le téléchargement de reçu
    console.log('Téléchargement reçu pour commande:', commandeId);
  }

  goBack(): void {
    this.router.navigate(['/admin/commandes']);
  }
}
