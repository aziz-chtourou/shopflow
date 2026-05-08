import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomePageComponent } from './pages/home/home-page.component';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';
import { SellerProductsComponent } from './pages/seller-products/seller-products.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { AuthComponent } from './pages/auth/auth.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { OrdersComponent } from './pages/orders/orders.component';
import { SellerOrdersComponent } from './pages/seller-orders/seller-orders.component';
import { AddProductComponent } from './pages/add-product/add-product.component';
import { AuthGuard, AdminGuard, SellerGuard, CustomerGuard } from './services/auth.guard';

const routes: Routes = [
    {
        path: '',
        component: HomePageComponent
    },
    {
        path: 'product/:id',
        component: ProductDetailComponent
    },
    {
        path: 'login',
        component: AuthComponent,
        data: { mode: 'login' }
    },
    {
        path: 'signup',
        component: AuthComponent,
        data: { mode: 'signup' }
    },
    {
        path: 'auth',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'cart',
        component: CartComponent,
        canActivate: [AuthGuard]
    },
    {
        path: 'checkout',
        component: CheckoutComponent,
        canActivate: [CustomerGuard]
    },
    {
        path: 'orders',
        component: OrdersComponent,
        canActivate: [AuthGuard]
    },
    {
        path: 'orders/:id',
        component: OrdersComponent,
        canActivate: [AuthGuard]
    },
    {
        path: 'seller/products',
        component: SellerProductsComponent,
        canActivate: [SellerGuard]
    },
    {
        path: 'seller/products/new',
        component: AddProductComponent,
        canActivate: [SellerGuard]
    },
    {
        path: 'seller/orders',
        component: SellerOrdersComponent,
        canActivate: [SellerGuard]
    },
    {
        path: 'admin/dashboard',
        component: AdminDashboardComponent,
        canActivate: [AdminGuard]
    },
    {
        path: '**',
        redirectTo: ''
    }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
