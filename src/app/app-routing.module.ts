import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ForbiddenComponent } from './error/forbidden/forbidden.component';
import { NotFoundComponent } from './error/not-found/not-found.component';
import { ProduitListComponent } from './produits/produit-list/produit-list.component';
import { AuthGuard } from './guards/auth.guard';
import { ProduitDetailComponent } from './produits/produit-detail/produit-detail.component';
import { CommandeListComponent } from './commandes/commande-list/commande-list.component';
import { CommandeDetailComponent } from './commandes/commande-detail/commande-detail.component';
import { ChatWindowComponent } from './chat/chat-window/chat-window.component';
import { ProduitFormComponent } from './produits/produit-form/produit-form.component';
import { RoleGuard } from './guards/role.guard';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { DashboardComponent } from './admin/dashboard/dashboard.component';
import { CommandeFormComponent } from './commandes/commande-form/commande-form.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';

const routes: Routes = [
  // Redirection par défaut
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

  // Routes d'authentification (non protégées)
  {
    path: 'auth',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent }
    ]
  },

  // Routes Client (protégées par authentification + rôle Client)
  {
    path: 'client',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Client'] },
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'commandes', component: CommandeListComponent },
      { path: 'commandes/new', component: CommandeFormComponent },
      { path: 'commandes/:id', component: CommandeDetailComponent }
    ]
  },

  // Routes Employé (protégées par authentification + rôle Employé)
  {
    path: 'employee',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Employé'] },
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'commandes', component: CommandeListComponent },
      { path: 'produits', component: ProduitListComponent },
      { path: 'produits/add', component: ProduitFormComponent },
      { path: 'produits/edit/:id', component: ProduitFormComponent }
    ]
  },

  // Routes Admin (protégées par authentification + rôle Admin)
  // {
  //   path: 'admin',
  //   canActivate: [AuthGuard, RoleGuard],
  //   data: { roles: ['Admin'] },
  //   children: [
  //     { path: 'dashboard', component: DashboardComponent },
  //     { path: 'users', component: UserManagementComponent },
  //     { path: 'produits', component: ProduitListComponent },
  //     { path: 'produits/add', component: ProduitFormComponent },
  //     { path: 'produits/edit/:id', component: ProduitFormComponent },
  //     // { path: 'categories', loadChildren: () => import('./admin/categories/categories.module').then(m => m.CategoriesModule) },
  //     // { path: 'promotions', loadChildren: () => import('./admin/promotions/promotions.module').then(m => m.PromotionsModule) },
  //     // { path: 'packs', loadChildren: () => import('./admin/packs/packs.module').then(m => m.PacksModule) }
  //   ]
  // },

   // Routes Admin
  { path: 'admin/dashboard', component: DashboardComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  { path: 'admin/users', component: UserManagementComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  { path: 'admin/produits', component: ProduitListComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  { path: 'admin/produits/add', component: ProduitFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  { path: 'admin/produits/edit/:id', component: ProduitFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  // { path: 'admin/categories', loadChildren: () => import('./admin/categories/categories.module').then(m => m.CategoriesModule) },
  // { path: 'admin/promotions', loadChildren: () => import('./admin/promotions/promotions.module').then(m => m.PromotionsModule) },
  // { path: 'admin/packs', loadChildren: () => import('./admin/packs/packs.module').then(m => m.PacksModule) },

  // Routes partagées (protégées par authentification)
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: 'produits', component: ProduitListComponent },
      { path: 'produits/:id', component: ProduitDetailComponent },
      { path: 'commandes', component: CommandeListComponent },
      { path: 'commandes/:id', component: CommandeDetailComponent },
      { path: 'chat', component: ChatWindowComponent },
     // { path: 'profile', loadChildren: () => import('./profile/profile.module').then(m => m.ProfileModule) }
    ]
  },

  // // Pages d'erreur
  { path: 'forbidden', component: ForbiddenComponent },
  { path: 'not-found', component: NotFoundComponent },

  // Wildcard route - doit être en dernier
  { path: '**', redirectTo: '/not-found' }
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {

}
