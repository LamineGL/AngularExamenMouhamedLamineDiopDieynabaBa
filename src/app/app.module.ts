import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ProduitListComponent } from './produits/produit-list/produit-list.component';
import { ProduitFormComponent } from './produits/produit-form/produit-form.component';
import { ProduitDetailComponent } from './produits/produit-detail/produit-detail.component';
import { CommandeListComponent } from './commandes/commande-list/commande-list.component';
import { CommandeFormComponent } from './commandes/commande-form/commande-form.component';
import { CommandeDetailComponent } from './commandes/commande-detail/commande-detail.component';
import { PromotionListComponent } from './promotions/promotion-list/promotion-list.component';
import { PackListComponent } from './packs/pack-list/pack-list.component';
import { ChatWindowComponent } from './chat/chat-window/chat-window.component';
import { DashboardComponent } from './admin/dashboard/dashboard.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { Nl2brPipe } from './pipes/nl2br.pipe';
import { ForbiddenComponent } from './error/forbidden/forbidden.component';
import { NotFoundComponent } from './error/not-found/not-found.component';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    ProduitListComponent,
    ProduitFormComponent,
    ProduitDetailComponent,
    CommandeListComponent,
    CommandeFormComponent,
    CommandeDetailComponent,
    PromotionListComponent,
    PackListComponent,
    ChatWindowComponent,
    DashboardComponent,
    UserManagementComponent,
    NavbarComponent,
    SidebarComponent,
    Nl2brPipe,
    ForbiddenComponent,
    NotFoundComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule

  ],
  providers: [
    AuthGuard,
    RoleGuard,
     {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
