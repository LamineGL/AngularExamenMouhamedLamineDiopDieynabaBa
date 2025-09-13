import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommandeService, Commande } from '../../services/commande.service';
import { ProduitService } from '../../services/produit.service';
import { AuthService } from '../../services/auth.service';

// Interface pour les produits
interface Produit {
  id: number;
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  photo?: string;
  categorie_id: number;
  created_at: string;
  updated_at: string;
}

// Interface pour les packs (si vous en avez)
interface Pack {
  id: number;
  nom: string;
  prix: number;
  description?: string;
}

@Component({
  selector: 'app-commande-form',
  templateUrl: './commande-form.component.html',
  styleUrls: ['./commande-form.component.css']
})
export class CommandeFormComponent implements OnInit {
  commandeForm!: FormGroup;
  produits: Produit[] = [];
  packs: Pack[] = []; // Ajout pour les packs
  loading = false;
  submitting = false;
  error = '';
  successMessage = '';
  isEditMode = false;
  commandeId: number | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private commandeService: CommandeService,
    private produitService: ProduitService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadProduits();
    this.loadPacks(); // Si vous avez des packs

    // Vérifier si c'est en mode édition
    this.commandeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.commandeId) {
      this.isEditMode = true;
      this.loadCommande();
    }
  }

  initForm(): void {
    this.commandeForm = this.formBuilder.group({
      client_id: ['', Validators.required],
      adresse_livraison: [''],
      notes_livraison: [''], // Changé de 'notes' vers 'notes_livraison'
      mode_paiement: ['a_la_livraison', Validators.required], // Ajout du mode de paiement
      produits: this.formBuilder.array([]), // FormArray pour produits
      packs: this.formBuilder.array([]) // FormArray pour packs
    });

    // Ajouter au moins un produit par défaut
    this.addProduit();
  }

  // Getters pour les FormArrays
  get produitsArray(): FormArray {
    return this.commandeForm.get('produits') as FormArray;
  }

  get packsArray(): FormArray {
    return this.commandeForm.get('packs') as FormArray;
  }

  // Méthode pour charger les produits
  async loadProduits(): Promise<void> {
    try {
      this.loading = true;
      this.error = '';

      this.produits = await this.produitService.getAll();
      this.produits = this.produits.filter(produit => produit.stock > 0);

    } catch (error: any) {
      console.error('Erreur lors du chargement des produits:', error);
      this.error = 'Erreur lors du chargement des produits';
    } finally {
      this.loading = false;
    }
  }

  // Méthode pour charger les packs (si applicable)
  async loadPacks(): Promise<void> {
    try {
      // Si vous n'avez pas de service pack, laissez vide ou simulez des données
      this.packs = [
        { id: 1, nom: 'Pack Petit Déjeuner', prix: 2500, description: 'Pain + Confiture + Beurre' },
        { id: 2, nom: 'Pack Goûter', prix: 1500, description: 'Viennoiseries variées' }
      ];
    } catch (error: any) {
      console.error('Erreur lors du chargement des packs:', error);
    }
  }

  // Méthode pour charger une commande en mode édition
  async loadCommande(): Promise<void> {
    if (!this.commandeId) return;

    try {
      this.loading = true;

      const commande = await this.commandeService.getById(this.commandeId);

      // Remplir le formulaire avec les données existantes
      this.commandeForm.patchValue({
        client_id: commande.client_id,
        adresse_livraison: commande.adresse_livraison || '',
        notes_livraison: commande.notes || '',
        mode_paiement: (commande as any).mode_paiement || 'a_la_livraison'
      });

      // Ajouter les items existants
      if (commande.items && commande.items.length > 0) {
        this.produitsArray.clear();
        commande.items.forEach((item: any) => {
          this.produitsArray.push(this.formBuilder.group({
            produit_id: [item.produit_id, Validators.required],
            quantite: [item.quantite, [Validators.required, Validators.min(1)]]
          }));
        });
      }

    } catch (error: any) {
      console.error('Erreur lors du chargement de la commande:', error);
      this.error = 'Erreur lors du chargement de la commande';
    } finally {
      this.loading = false;
    }
  }

  // Méthodes pour gérer les produits dans le FormArray
  addProduit(): void {
    const produitGroup = this.formBuilder.group({
      produit_id: ['', Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]]
    });

    this.produitsArray.push(produitGroup);
  }

  removeProduit(index: number): void {
    if (this.produitsArray.length > 1) {
      this.produitsArray.removeAt(index);
    }
  }

  // Méthodes pour gérer les packs dans le FormArray
  addPack(): void {
    const packGroup = this.formBuilder.group({
      pack_id: ['', Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]]
    });

    this.packsArray.push(packGroup);
  }

  removePack(index: number): void {
    this.packsArray.removeAt(index);
  }

  // Calcul du total
  calculateTotal(): number {
    let total = 0;

    // Total des produits
    this.produitsArray.controls.forEach(control => {
      const produitId = control.get('produit_id')?.value;
      const quantite = control.get('quantite')?.value || 0;

      if (produitId && quantite) {
        const produit = this.produits.find(p => p.id === Number(produitId));
        if (produit) {
          total += produit.prix * quantite;
        }
      }
    });

    // Total des packs
    this.packsArray.controls.forEach(control => {
      const packId = control.get('pack_id')?.value;
      const quantite = control.get('quantite')?.value || 0;

      if (packId && quantite) {
        const pack = this.packs.find(p => p.id === Number(packId));
        if (pack) {
          total += pack.prix * quantite;
        }
      }
    });

    return total;
  }

  // Soumission du formulaire
  async onSubmit(): Promise<void> {
    if (this.commandeForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    try {
      this.submitting = true;
      this.error = '';

      const formData = {
        ...this.commandeForm.value,
        montant_total: this.calculateTotal(),
        items: this.produitsArray.value.filter((item: any) => item.produit_id && item.quantite),
        packs: this.packsArray.value.filter((pack: any) => pack.pack_id && pack.quantite)
      };

      let result: Commande;

      if (this.isEditMode && this.commandeId) {
        result = await this.commandeService.update(this.commandeId, formData);
        this.successMessage = 'Commande modifiée avec succès';
      } else {
        result = await this.commandeService.create(formData);
        this.successMessage = 'Commande créée avec succès';
      }

      setTimeout(() => {
        this.router.navigate(['/admin/commandes']);
      }, 1500);

    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error);

      if (error.response?.data?.message) {
        this.error = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorMessages = Object.values(errors).flat();
        this.error = errorMessages.join(', ');
      } else {
        this.error = 'Erreur lors de la sauvegarde de la commande';
      }
    } finally {
      this.submitting = false;
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.commandeForm.controls).forEach(key => {
      const control = this.commandeForm.get(key);
      if (control) {
        control.markAsTouched();

        // Si c'est un FormArray, marquer aussi ses contrôles
        if (control instanceof FormArray) {
          control.controls.forEach(arrayControl => {
            Object.keys(arrayControl.controls || {}).forEach(arrayKey => {
              arrayControl.get(arrayKey)?.markAsTouched();
            });
          });
        }
      }
    });
  }

  // Méthodes utilitaires
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF', // Franc CFA
      minimumFractionDigits: 0
    }).format(amount);
  }

  getProduitName(produitId: number): string {
    const produit = this.produits.find(p => p.id === produitId);
    return produit?.nom || 'Produit inconnu';
  }

  getPackName(packId: number): string {
    const pack = this.packs.find(p => p.id === packId);
    return pack?.nom || 'Pack inconnu';
  }

  canAddProduit(): boolean {
    return this.produitsArray.length < 10; // Limite arbitraire
  }

  canRemoveProduit(): boolean {
    return this.produitsArray.length > 1;
  }

  goBack(): void {
    this.router.navigate(['/admin/commandes']);
  }

  // Getter pour les contrôles de formulaire
  get f() {
    return this.commandeForm.controls;
  }
}
