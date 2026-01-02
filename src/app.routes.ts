
import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { ProductsComponent } from './components/products.component';
import { OrdersComponent } from './components/orders.component';
import { PosComponent } from './components/pos.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'pos', component: PosComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'orders', component: OrdersComponent },
];
