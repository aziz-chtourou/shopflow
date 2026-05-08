import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { Observable, of } from 'rxjs';
import { map, startWith, catchError } from 'rxjs/operators';
import { CartService, CartResponse } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        MatInputModule,
        MatFormFieldModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        MatMenuModule,
        RouterModule
    ],
    templateUrl: './cart.component.html',
    styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
    cart$!: Observable<CartResponse | null>;
    loading = false;
    couponCode = '';
    error: string | null = null;
    recommendedProducts: any[] = [];

    constructor(
        public cartService: CartService,
        private router: Router,
        public authService: AuthService
    ) { }

    ngOnInit(): void {
        this.cart$ = this.cartService.cart$.pipe(
            startWith(null),
            catchError(() => of(null))
        );
        this.cartService.loadCart();
        this.loadRecommendedProducts();
    }

    loadRecommendedProducts(): void {
        // Mock recommended products - replace with actual API call
        this.recommendedProducts = [
            { id: 1, name: 'Chrono Minimalist', price: 185, images: [{ url: 'https://placehold.co/400x400' }] },
            { id: 2, name: 'Aviator Noir', price: 145, images: [{ url: 'https://placehold.co/400x400' }] },
            { id: 3, name: 'Urban Tech Pack', price: 210, images: [{ url: 'https://placehold.co/400x400' }] },
            { id: 4, name: 'Aura Run Max', price: 135, images: [{ url: 'https://placehold.co/400x400' }] }
        ];
    }

    updateQuantity(itemId: number, quantity: number): void {
        if (quantity > 0) {
            this.loading = true;
            this.cartService.updateItem(itemId, { quantity }).subscribe({
                next: () => {
                    this.loading = false;
                    this.error = null;
                },
                error: (err) => {
                    this.loading = false;
                    this.error = 'Failed to update cart';
                }
            });
        }
    }

    removeItem(itemId: number): void {
        this.loading = true;
        this.cartService.removeItem(itemId).subscribe({
            next: () => {
                this.loading = false;
                this.error = null;
            },
            error: (err) => {
                this.loading = false;
                this.error = 'Failed to remove item';
            }
        });
    }

    applyCoupon(): void {
        if (this.couponCode.trim()) {
            this.loading = true;
            this.cartService.applyCoupon(this.couponCode).subscribe({
                next: () => {
                    this.couponCode = '';
                    this.error = null;
                    this.loading = false;
                },
                error: (err) => {
                    this.loading = false;
                    this.error = 'Invalid coupon code';
                }
            });
        }
    }

    removeCoupon(): void {
        this.loading = true;
        this.cartService.removeCoupon().subscribe({
            next: () => {
                this.loading = false;
                this.error = null;
            },
            error: (err) => {
                this.loading = false;
                this.error = 'Failed to remove coupon';
            }
        });
    }

    proceedToCheckout(): void {
        if (!this.authService.isAuthenticated()) {
            this.router.navigate(['/login']);
            return;
        }
        this.router.navigate(['/checkout']);
    }

    continueShopping(): void {
        this.router.navigate(['/']);
    }

    viewProduct(productId: number): void {
        this.router.navigate(['/product', productId]);
    }

    getProductImage(product: any): string {
        return product?.images?.[0]?.url || 'https://placehold.co/400x400?text=No+Image';
    }

    handleImgError(event: Event): void {
        const img = event.target as HTMLImageElement;
        img.src = 'https://placehold.co/400x400?text=No+Image';
    }

    getDisplayPrice(item: any): number {
        const price = item.product?.promoPrice || item.product?.price || 0;
        return price * item.quantity;
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }
    getCategoryName(product: any): string {
        if (!product || !product.categories || product.categories.length === 0) {
            return 'Uncategorized';
        }
        return product.categories[0].name || 'Uncategorized';
    }
}