import {
    Component,
    OnInit,
    ChangeDetectionStrategy,
    Signal,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { Observable, of, combineLatest } from 'rxjs';
import {
    map,
    switchMap,
    startWith,
    catchError,
    shareReplay
} from 'rxjs/operators';
import { Product, ProductImage } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ReviewService, ReviewResponse } from '../../services/review.service';

export interface ColorOption {
    name: string;
    value: string;
}

export interface SpecItem {
    key: string;
    value: string;
}

export interface TrustBadge {
    icon: string;
    text: string;
}

interface ProductDetailState {
    product: Product | null;
    reviews: ReviewResponse[];
    loading: boolean;
    error: string | null;
}

@Component({
    selector: 'app-product-detail',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        MatToolbarModule,
        MatCardModule,
        MatIconModule,
        MatFormFieldModule,
        MatProgressSpinnerModule,
        MatButtonModule,
        MatInputModule,
        MatMenuModule,
    ],
    templateUrl: './product-detail.component.html',
    styleUrls: ['./product-detail.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent implements OnInit {
    productState$!: Observable<ProductDetailState>;
    selectedImageIndex = signal(0);
    selectedColor = signal('Graphite Black');
    quantity = signal(1);

    // Mock data for UI elements not in backend yet
    colorOptions: ColorOption[] = [
        { name: 'Graphite Black', value: '#191c1d' },
        { name: 'Midnight Blue', value: '#0058be' },
        { name: 'Silver Mist', value: '#c5c6cd' }
    ];

    trustBadges: TrustBadge[] = [
        { icon: 'local_shipping', text: 'Free Delivery' },
        { icon: 'verified', text: '2 Year Warranty' },
        { icon: 'assignment_return', text: '30 Days Return' }
    ];

    constructor(
        private route: ActivatedRoute,
        private productService: ProductService,
        private reviewService: ReviewService,
        public cartService: CartService,
        public authService: AuthService
    ) { }

    ngOnInit(): void {
        this.productState$ = this.route.paramMap.pipe(
            switchMap((params) => {
                const id = params.get('id');
                if (!id) {
                    return of({
                        product: null,
                        reviews: [],
                        loading: false,
                        error: 'Product ID not found',
                    });
                }
                const productId = parseInt(id, 10);
                return combineLatest([
                    this.productService.GetProductById(productId),
                    this.reviewService.getByProduct(productId)
                ]).pipe(
                    map(([product, reviews]) => ({
                        product,
                        reviews,
                        loading: false,
                        error: null,
                    })),
                    startWith({ product: null, reviews: [], loading: true, error: null }),
                    catchError((error) =>
                        of({
                            product: null,
                            reviews: [],
                            loading: false,
                            error: error?.message || 'Failed to load product',
                        })
                    )
                );
            }),
            shareReplay(1)
        );
    }

    getSpecs(product: Product): SpecItem[] {
        // Mock specs since they aren't in the backend yet
        return [
            { key: 'Brand', value: product.sellerName },
            { key: 'Category', value: product.categories[0]?.name || 'General' },
            { key: 'Availability', value: product.stock > 0 ? 'In Stock' : 'Out of Stock' },
            { key: 'Stock Level', value: product.stock.toString() }
        ];
    }

    getInitials(name: string): string {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    }

    getRatingStars(rating: number): number[] {
        return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
    }

    getStarIcon(rating: number, index: number): string {
        const starValue = index + 1;
        if (rating >= starValue) return 'star';
        if (rating >= starValue - 0.5) return 'star_half';
        return 'star_border';
    }

    getRatingDistribution(reviews: ReviewResponse[]): number[] {
        const dist = [0, 0, 0, 0, 0];
        if (reviews.length === 0) return dist;
        reviews.forEach(r => dist[r.rating - 1]++);
        return dist.reverse().map(count => (count / reviews.length) * 100);
    }

    selectImage(index: number): void {
        this.selectedImageIndex.set(index);
    }

    selectColor(color: string): void {
        this.selectedColor.set(color);
    }

    increaseQuantity(): void {
        this.quantity.update((q) => q + 1);
    }

    decreaseQuantity(): void {
        if (this.quantity() > 1) {
            this.quantity.update((q) => q - 1);
        }
    }

    getProductImage(product: Product): string {
        if (
            product.images &&
            product.images.length > this.selectedImageIndex()
        ) {
            return product.images[this.selectedImageIndex()].url;
        }
        return product.images?.[0]?.url || '';
    }

    getThumbnailImage(product: Product, index: number): string {
        if (product.images && product.images.length > index) {
            return product.images[index].url;
        }
        return '';
    }

    getDisplayPrice(product: Product): number {
        return product.promoPrice ?? product.price;
    }

    getOriginalPrice(product: Product): number {
        return product.price;
    }

    getSavingsPercentage(product: Product): number {
        if (!product.promoPrice) return 0;
        const savings = product.price - product.promoPrice;
        return Math.round((savings / product.price) * 100);
    }

    getPrimaryCategory(product: Product): string {
        return product.categories?.[0]?.name || 'Uncategorized';
    }

    trackByImageIndex(index: number): number {
        return index;
    }

    addToCart(product: Product): void {
        this.cartService.addItem({
            productId: product.id,
            quantity: this.quantity()
        }).subscribe({
            next: () => {
                alert('Added to cart successfully!');
            },
            error: (err) => {
                if (err.status === 401) {
                    alert('Please login to add items to cart');
                } else {
                    alert('Failed to add to cart: ' + err.message);
                }
            }
        });
    }

    addToWishlist(): void {
        // TODO: Implement wishlist functionality
        console.log('Added to wishlist');
    }

    logout(): void {
        this.authService.logout().subscribe();
    }
}

