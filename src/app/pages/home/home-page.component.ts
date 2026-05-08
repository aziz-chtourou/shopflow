import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { catchError, map, Observable, of, startWith } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { ProductFormComponent } from '../seller-products/product-form.component';

interface CategoryBanner {
    title: string;
    description?: string;
    imageUrl: string;
    alt: string;
    featured: boolean;
}

interface ProductListState {
    products: Product[];
    loading: boolean;
    error: string | null;
}

@Component({
    selector: 'app-home-page',
    templateUrl: './home-page.component.html',
    styleUrls: ['./home-page.component.css'],
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatToolbarModule,
        MatMenuModule,
        MatDialogModule
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent {
    readonly heroImageUrl = 'https://lh3.googleusercontent.com/aida-public/AB6AXuD9_CTbgQK3Q0moWRFHfUHlKTSq98RlNi5lg2LUbxe9xEBuV-seBJNpJkvvql_S0Uv4Qo0bbL-eApIn06tNNUKvQ6_BDRXvfDgJAYF6CEH7WDNTSpYQyBSrsNMQnkZWQoGYLMvcTml6v9_-CKsHLKUFBpf6M91uQLfe-Dg7YXID9gcMwDmEeRYz7O5vlVN8-evQUYOWCMeEnmL5c9SrkMicwsKmC7ihpiuD3tIkBpEt5PQ1TLoH2XUhWABk8sh1afWGsqhRlZe0-M4';

    readonly categoryBanners: CategoryBanner[] = [
        {
            title: 'Premium Footwear',
            description: 'Step up your game with our new arrivals.',
            imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVUsW0ZS0PjusokYiHhqhgfHxwzdkJZxsqqWYVfw1vuJ2in_PlaH-qprONGCGIXRifU50d1Rg4CC48kDXsAe51yEja6PAySQfGPMFVnlpaZ1eHtkT5bkBcN8FnZYam-ppDhjEzyVPb9lVYQpbNzqqf3QmyxtLh31h6dDYSaldLdd0Jw4fnEWwqZH3lRq6WySzd2AEraVb2E-yBjvlCHh9Pve9TZlq4OcnXNVciCEZ5J5AGVp0ijAJ1dJi6ADoM-ExCmWTaPEACSiA',
            alt: 'Premium footwear display',
            featured: true
        },
        {
            title: 'Accessories',
            imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC8K4wgW79gRVCBOr2rsc6rhkTXTIHyTOrH5XjwTIry7aZxUjWQgdcEGUFQpWz5iReT8NLFb8LMURfyGda0g_MV6BYVOPTe5D9xRRLx3sxAbrIc_QW81a-j7mDk4xf5j75LjhlhGE5E4ZAKtTWGkn3VoVXjKCfJwgFbSO0AfRoKkWyne2QxDvVNVxhWKLLSEqiNR-avPDYFUNHPbMiEKw3mqRYTVeAT34RS96kk99bXP-zrnPjdnivcEGX-cysK_mIf3hP2gK9EOsY',
            alt: 'Accessories display',
            featured: false
        },
        {
            title: 'Outerwear',
            imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAqaO4CEqx10jP95aq1O9jxPw4_ehMscMFMXvznzpjJsosqO_tcCNHpRAyrvGWMvjt-5ByOyJYhMJf-AO_uuIoS5MgXhDsvFebo4DTfoA4b5HBufZ3droVI5uOidEgLjlLY7VGkB52Kchgxyqxj5osSdH3QYC_i_topvtJNpv9Zq4grtdg35MFJ51MTzA-tx9u4KBXfGSZxO2oek5WIrNIkPqhLt31UqmHtcIQx06f0Qk8m3SNP7mzyWrPNZr8ILj8PYaSyv4K31gY',
            alt: 'Outerwear display',
            featured: false
        }
    ];

    readonly productsState$: Observable<ProductListState> = this.productService.GetAllProducts({
        page: 0,
        size: 8,
        sort: 'totalSales,desc'
    }).pipe(
        map((products) => ({ products, loading: false, error: null })),
        startWith({ products: [], loading: true, error: null }),
        catchError(() => of({ products: [], loading: false, error: 'Unable to load products right now.' }))
    );

    constructor(
        private readonly productService: ProductService,
        public readonly authService: AuthService,
        private readonly dialog: MatDialog
    ) { }

    trackByProductId(_: number, product: Product): number {
        return product.id;
    }

    getProductImage(product: Product): string {
        const primaryImage = product.images.find((image) => image.primary);
        return primaryImage?.url ?? product.images[0]?.url ?? 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop';
    }

    getProductBadge(product: Product): string | null {
        if (!product.active) {
            return 'Inactive';
        }

        if (product.promoPrice !== null) {
            return 'Sale';
        }

        if (product.totalSales >= 100) {
            return 'Trending';
        }

        return null;
    }

    getDisplayPrice(product: Product): number {
        return product.promoPrice ?? product.price;
    }

    getOriginalPrice(product: Product): number | null {
        return product.promoPrice !== null && product.promoPrice < product.price ? product.price : null;
    }

    getPrimaryCategory(product: Product): string {
        return product.categories[0]?.name ?? 'New Arrival';
    }

    createProduct(): void {
        const dialogRef = this.dialog.open(ProductFormComponent, {
            width: '600px',
            data: {}
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.productService.CreateProduct(result).subscribe({
                    next: () => {
                        alert('Produit créé avec succès ! Il sera publié après validation par un administrateur.');
                    },
                    error: (err) => alert('Erreur lors de la création du produit : ' + err.message)
                });
            }
        });
    }

    logout(): void {
        this.authService.logout().subscribe();
    }
}