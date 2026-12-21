import { Routes } from '@angular/router';
import { AdminPage } from './admin-page';
import { ShopPage } from './shop-page';

export const routes: Routes = [
  { path: '', component: ShopPage },
  { path: 'admin', component: AdminPage },
];
