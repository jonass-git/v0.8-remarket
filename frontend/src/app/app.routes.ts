import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { HomeComponent } from './pages/home/home.component';
import { ItemDetailComponent } from './pages/item-detail/item-detail.component';
import { ItemFormComponent } from './pages/item-form/item-form.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { ModDashboardComponent } from './pages/mod-dashboard/mod-dashboard.component';
import { FavoritesComponent } from './pages/favorites/favorites.component';
import { MessagesComponent } from './pages/messages/messages.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { BrandsComponent } from './pages/brands/brands.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { adminGuard } from './guards/admin-guard';
import { moderadorGuard } from './guards/moderador-guard';
import { userGuard } from './guards/user-guard';

export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'home' },
    { path: 'login',                  component: LoginComponent },
    { path: 'home',                   component: HomeComponent,       canActivate: [userGuard] },
    { path: 'anuncio/nuevo',          component: ItemFormComponent,   canActivate: [userGuard] },
    { path: 'anuncio/editar/:id',     component: ItemFormComponent,   canActivate: [userGuard] },
    { path: 'anuncio/:id',            component: ItemDetailComponent },
    { path: 'favoritos',              component: FavoritesComponent,  canActivate: [userGuard] },
    { path: 'mensajes',               component: MessagesComponent,   canActivate: [userGuard] },
    { path: 'mensajes/:id',           component: MessagesComponent,   canActivate: [userGuard] },
    { path: 'perfil',                 component: ProfileComponent,    canActivate: [userGuard] },
    { path: 'mod-dashboard',          component: ModDashboardComponent, canActivate: [moderadorGuard] },
    { path: 'admin-dashboard',        component: AdminDashboardComponent, canActivate: [adminGuard] },
    { path: 'brands',                 component: BrandsComponent,     canActivate: [adminGuard] },
    { path: '**',                     component: NotFoundComponent },
];
