import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProduitService, Produit } from '../../services/produit.service';
import { CategorieService } from '../../services/categorie.service';
import { AuthService } from '../../services/auth.service';
import { Categorie } from '../../models/categorie.model';

@Component({
  selector: 'app-produit-form',
  templateUrl: './produit-form.component.html',
  styleUrls: ['./produit-form.component.css']
})
export class ProduitFormComponent implements OnInit {
  produitForm!: FormGroup;
  categories: Categorie[] = [];
  isEditMode = false;
  produitId: number | null = null;
  loading = false;
  submitted = false;
  error = '';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  existingImageUrl: string | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private produitService: ProduitService,
    private categorieService: CategorieService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAdmin() && !this.authService.isEmployee()) {
      this.router.navigate(['/']);
      return;
    }

    this.initForm();
    this.loadCategories();

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.produitId = +id;
      this.loadProduit(this.produitId);
    }
  }

  initForm(): void {
    this.produitForm = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(1000)]],
      prix: ['', [Validators.required, Validators.min(0.01), Validators.max(999999.99)]],
      stock: ['', [Validators.required, Validators.min(0), Validators.max(99999)]],
      allergenes: ['', [Validators.maxLength(500)]],
      categorie_id: ['', Validators.required],
      photo: ['']
    });
  }

  async loadCategories(): Promise<void> {
    try {
      // Si le service categorie utilise encore Observable
      this.categorieService.getAll().subscribe({
        next: (categories: any) => {
          this.categories = categories;
        },
        error: (error: any) => {
          this.error = 'Erreur lors du chargement des catégories';
          console.error('Erreur:', error);
        }
      });
    } catch (error) {
      this.error = 'Erreur lors du chargement des catégories';
      console.error('Erreur:', error);
    }
  }

  async loadProduit(id: number): Promise<void> {
    try {
      this.loading = true;
      const produit = await this.produitService.getById(id);

      this.produitForm.patchValue({
        nom: produit.nom,
        description: produit.description,
        prix: produit.prix,
        stock: produit.stock,
        allergenes: produit.allergenes,
        categorie_id: produit.categorie_id
      });

      if (produit.image) {
        this.existingImageUrl = this.getImageUrl(produit.image);
        this.imagePreview = this.existingImageUrl;
      }
      this.loading = false;
    } catch (error: any) {
      this.error = 'Produit non trouvé';
      this.loading = false;
      console.error('Erreur:', error);
    }
  }

  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(file.type)) {
        this.error = 'Format de fichier non autorisé. Utilisez JPG, PNG ou GIF.';
        return;
      }

      if (file.size > maxSize) {
        this.error = 'Le fichier est trop volumineux. Taille maximale : 5MB.';
        return;
      }

      this.selectedFile = file;
      this.error = '';

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    const fileInput = document.getElementById('photo') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  get f() {
    return this.produitForm.controls;
  }

  async onSubmit(): Promise<void> {
    this.submitted = true;
    this.error = '';

    if (this.produitForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    try {
      this.loading = true;

      // Préparer les données pour Axios (pas de FormData, objet JSON)
      const produitData: Partial<Produit> = {
        nom: this.produitForm.value.nom,
        description: this.produitForm.value.description,
        prix: this.produitForm.value.prix,
        stock: this.produitForm.value.stock,
        allergenes: this.produitForm.value.allergenes ? this.produitForm.value.allergenes.split(',').map((a: string) => a.trim()) : [],
        categorie_id: this.produitForm.value.categorie_id,
        disponible: true
      };

      // Note: Avec votre service Axios actuel, la gestion des images devra être adaptée
      // Car il n'accepte que du JSON, pas du FormData

      if (this.isEditMode) {
        await this.produitService.update(this.produitId!, produitData);
      } else {
        await this.produitService.create(produitData);
      }

      this.router.navigate(['/admin/produits'], {
        queryParams: { success: this.isEditMode ? 'updated' : 'created' }
      });
    } catch (error: any) {
      this.error = error.response?.data?.message ||
                 (this.isEditMode ? 'Erreur lors de la modification' : 'Erreur lors de la création');
      this.loading = false;
      console.error('Erreur:', error);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.produitForm.controls).forEach(key => {
      this.produitForm.get(key)?.markAsTouched();
    });
  }

  getImageUrl(photo: string): string {
    if (photo.startsWith('http')) {
      return photo;
    }
    return `http://127.0.0.1:8000/storage/${photo}`;
  }

  onCancel(): void {
    if (this.produitForm.dirty) {
      if (confirm('Vous avez des modifications non sauvegardées. Êtes-vous sûr de vouloir annuler ?')) {
        this.router.navigate(['/admin/produits']);
      }
    } else {
      this.router.navigate(['/admin/produits']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.produitForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    const field = this.produitForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['maxlength']) return `${fieldName} ne peut pas dépasser ${field.errors['maxlength'].requiredLength} caractères`;
      if (field.errors['min']) return `${fieldName} doit être supérieur à ${field.errors['min'].min}`;
      if (field.errors['max']) return `${fieldName} ne peut pas dépasser ${field.errors['max'].max}`;
    }
    return '';
  }
}
