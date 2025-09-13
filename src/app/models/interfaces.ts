// src/app/models/interfaces.ts
// Fichier centralisé pour toutes les interfaces

// Interface User mise à jour
export interface User {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role?: {
    id: number;
    nom: string;
  };
  client?: {
    id: number;
    user_id: number;
    nom: string;
    prenom: string;
    adresse?: string;
    telephone?: string;
  };
  created_at: string;
  updated_at: string;
}

// Interface Role
export interface Role {
  id: number;
  nom: string;
  description?: string;
}

// Interface Commande mise à jour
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
  client?: {
    id: number;
    user_id: number;
    nom: string;
    prenom: string;
    user?: {
      id: number;
      name: string;
      email: string;
    };
  };
  items?: CommandeItem[];
  created_at: string;
  updated_at: string;
}

// Interface CommandeItem
export interface CommandeItem {
  id: number;
  commande_id: number;
  produit_id: number;
  quantite: number;
  prix_unitaire: number;
  produit?: Produit;
  created_at: string;
  updated_at: string;
}

// Interface Produit mise à jour
export interface Produit {
  id: number;
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  photo?: string; // Nom du fichier image
  image?: string; // Alternative
  categorie_id: number;
  categorie?: {
    id: number;
    nom: string;
  };
  in_stock?: boolean; // Propriété calculée
  created_at: string;
  updated_at: string;
}

// Interface Categorie
export interface Categorie {
  id: number;
  nom: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

// Interface Client
export interface Client {
  id: number;
  user_id: number;
  nom: string;
  prenom: string;
  adresse?: string;
  telephone?: string;
  user?: User;
  commandes?: Commande[];
  created_at: string;
  updated_at: string;
}

// Interfaces pour les réponses API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// Interfaces pour les formulaires
export interface UserFormData {
  name: string;
  email: string;
  password?: string;
  role_id: number;
  adresse?: string;
  telephone?: string;
}

export interface CommandeFormData {
  client_id: number;
  adresse_livraison?: string;
  notes?: string;
  items: CommandeItemFormData[];
}

export interface CommandeItemFormData {
  produit_id: number;
  quantite: number;
  prix_unitaire: number;
}

export interface ProduitFormData {
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  categorie_id: number;
  photo?: File;
}

// Types d'énumération
export type UserRole = 'admin' | 'employee' | 'client';
export type CommandeStatus = 'en_attente' | 'confirmee' | 'en_preparation' | 'prete' | 'en_cours_livraison' | 'livree' | 'annulee';
export type SortDirection = 'asc' | 'desc';

// Interfaces pour les filtres
export interface UserFilters {
  searchTerm?: string;
  roleId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface CommandeFilters {
  searchTerm?: string;
  status?: CommandeStatus;
  dateFrom?: string;
  dateTo?: string;
  clientId?: number;
}

export interface ProduitFilters {
  searchTerm?: string;
  categoryId?: number;
  inStockOnly?: boolean;
  priceMin?: number;
  priceMax?: number;
}

// Interfaces pour les statistiques
export interface UserStats {
  total: number;
  admins: number;
  employees: number;
  clients: number;
}

export interface CommandeStats {
  total: number;
  enAttente: number;
  enCours: number;
  terminees: number;
  chiffreAffaires: number;
}

export interface ProduitStats {
  total: number;
  inStock: number;
  outOfStock: number;
  lowStock: number;
}

// Interface pour les options de pagination
export interface PaginationOptions {
  page: number;
  perPage: number;
  sortBy?: string;
  sortDirection?: SortDirection;
}

// Interface pour les erreurs API
export interface ApiError {
  message: string;
  errors?: { [key: string]: string[] };
  status?: number;
}

// Interface pour l'authentification
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role_id?: number;
}

export interface AuthResponse {
  user: User;
  token: string;
  expires_at: string;
}
