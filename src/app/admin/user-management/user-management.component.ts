import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, User } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

// Interface pour les rôles (à adapter selon votre modèle)
interface Role {
  id: number;
  nom: string;
}

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  userForm!: FormGroup;

  // États
  loading = false;
  submitting = false;
  error = '';
  successMessage = '';

  // Modal et édition
  showModal = false;
  isEditMode = false;
  selectedUser: User | null = null;

  // Filtres
  searchTerm = '';
  selectedRoleFilter: number | null = null;

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;

  // Rôles disponibles
  roles: Role[] = [
    { id: 1, nom: 'Admin' },
    { id: 2, nom: 'Employé' },
    { id: 3, nom: 'Client' }
  ];

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadUsers();
  }

  initForm(): void {
    this.userForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.minLength(8)]],
      role_id: [3, Validators.required]
    });
  }

  // Méthode corrigée pour utiliser async/await avec Axios
  async loadUsers(): Promise<void> {
    try {
      this.loading = true;
      this.error = '';

      // Utilisation d'async/await avec votre service Axios
      this.users = await this.userService.getAll();
      this.applyFilters();

    } catch (error: any) {
      this.error = 'Erreur lors du chargement des utilisateurs';
      console.error('Erreur:', error);
    } finally {
      this.loading = false;
    }
  }

  applyFilters(): void {
    let filtered = [...this.users];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
      );
    }

    if (this.selectedRoleFilter !== null) {
      filtered = filtered.filter(user => user.role_id === this.selectedRoleFilter);
    }

    this.filteredUsers = filtered;
    this.calculatePagination();
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

  get paginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredUsers.slice(start, end);
  }

  get f() {
    return this.userForm.controls;
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.selectedUser = null;
    this.userForm.reset();
    this.userForm.patchValue({ role_id: 3 });
    this.setPasswordValidation(true);
    this.showModal = true;
    this.clearMessages();
  }

  openEditModal(user: User): void {
    this.isEditMode = true;
    this.selectedUser = user;

    this.userForm.patchValue({
      name: user.name,
      email: user.email,
      role_id: user.role_id
    });

    this.setPasswordValidation(false);
    this.showModal = true;
    this.clearMessages();
  }

  closeModal(): void {
    this.showModal = false;
    this.userForm.reset();
    this.clearMessages();
  }

  setPasswordValidation(required: boolean): void {
    const passwordControl = this.userForm.get('password');
    if (required) {
      passwordControl?.setValidators([Validators.required, Validators.minLength(8)]);
    } else {
      passwordControl?.setValidators([Validators.minLength(8)]);
    }
    passwordControl?.updateValueAndValidity();
  }

  // Méthode corrigée pour utiliser async/await
  async onSubmit(): Promise<void> {
    if (this.userForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    try {
      this.submitting = true;
      this.error = '';

      const formData = { ...this.userForm.value };

      // Nettoyer les champs vides
      if (!formData.password) delete formData.password;

      let result: User;

      if (this.isEditMode && this.selectedUser) {
        // Utilisation d'async/await avec votre service Axios
        result = await this.userService.update(this.selectedUser.id, formData);
        this.successMessage = 'Utilisateur modifié avec succès';
      } else {
        // Utilisation d'async/await avec votre service Axios
        result = await this.userService.create(formData);
        this.successMessage = 'Utilisateur créé avec succès';
      }

      this.closeModal();
      await this.loadUsers(); // Recharger la liste

    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error);

      // Gestion des erreurs spécifiques
      if (error.response?.data?.message) {
        this.error = error.response.data.message;
      } else if (error.response?.data?.errors) {
        // Gestion des erreurs de validation Laravel
        const errors = error.response.data.errors;
        const errorMessages = Object.values(errors).flat();
        this.error = errorMessages.join(', ');
      } else {
        this.error = 'Erreur lors de la sauvegarde de l\'utilisateur';
      }
    } finally {
      this.submitting = false;
    }
  }

  confirmDelete(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.name}" ?`)) {
      this.deleteUser(user);
    }
  }

  // Méthode corrigée pour utiliser async/await
  async deleteUser(user: User): Promise<void> {
    try {
      // Utilisation d'async/await avec votre service Axios
      await this.userService.delete(user.id);

      this.successMessage = 'Utilisateur supprimé avec succès';
      await this.loadUsers(); // Recharger la liste

    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);

      if (error.response?.data?.message) {
        this.error = error.response.data.message;
      } else {
        this.error = 'Erreur lors de la suppression de l\'utilisateur';
      }
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.userForm.controls).forEach(key => {
      this.userForm.get(key)?.markAsTouched();
    });
  }

  getRoleName(roleId: number): string {
    const role = this.roles.find(r => r.id === roleId);
    return role?.nom || 'Inconnu';
  }

  getRoleBadgeClass(roleId: number): string {
    switch (roleId) {
      case 1: return 'bg-danger text-white'; // Admin
      case 2: return 'bg-warning text-dark'; // Employé
      case 3: return 'bg-primary text-white'; // Client
      default: return 'bg-secondary text-white';
    }
  }

  canDeleteUser(user: User): boolean {
    const currentUser = this.authService.getCurrentUser();
    return user.id !== currentUser?.id;
  }

  canEditUser(user: User): boolean {
    return this.authService.isAdmin();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onRoleFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedRoleFilter = null;
    this.currentPage = 1;
    this.applyFilters();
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

  formatDate(dateString: string | undefined): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  exportUsers(): void {
    const csvContent = this.generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `utilisateurs_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private generateCSV(): string {
    const headers = ['ID', 'Nom', 'Email', 'Rôle', 'Date création'];
    const rows = this.filteredUsers.map(user => [
      user.id.toString(),
      user.name,
      user.email,
      this.getRoleName(user.role_id),
      this.formatDate(user.created_at)
    ]);

    const csvArray = [headers, ...rows];
    return csvArray.map(row =>
      row.map(field => `"${field.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
  }

  // Méthodes de gestion des messages
  clearMessages(): void {
    this.error = '';
    this.successMessage = '';
  }

  // Méthode pour rafraîchir les données
  async refreshData(): Promise<void> {
    await this.loadUsers();
    this.successMessage = 'Données rafraîchies';
    setTimeout(() => this.successMessage = '', 2000);
  }

  // Méthode pour obtenir les statistiques rapides
  getUserStats() {
    const totalUsers = this.users.length;
    const adminCount = this.users.filter(u => u.role_id === 1).length;
    const employeeCount = this.users.filter(u => u.role_id === 2).length;
    const clientCount = this.users.filter(u => u.role_id === 3).length;

    return {
      total: totalUsers,
      admins: adminCount,
      employees: employeeCount,
      clients: clientCount
    };
  }
}
