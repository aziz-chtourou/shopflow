import {
    Component,
    OnInit,
    ChangeDetectionStrategy,
    Signal,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { Observable, of, BehaviorSubject, combineLatest } from 'rxjs';
import {
    map,
    startWith,
    catchError,
    switchMap,
    tap
} from 'rxjs/operators';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ProductFormComponent } from './product-form.component';

interface SellerProductState {
    products: Product[];
    loading: boolean;
    error: string | null;
}

interface FilterState {
    searchQuery: string;
    status: 'all' | 'active' | 'pending' | 'draft';
    sortBy: 'name' | 'price' | 'stock' | 'date';
}

@Component({
    selector: 'app-seller-products',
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
        MatDialogModule,
        MatMenuModule
    ],
    templateUrl: './seller-products.component.html',
    styleUrls: ['./seller-products.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SellerProductsComponent implements OnInit {
    public refreshSubject = new BehaviorSubject<void>(undefined);
    productsState$!: Observable<SellerProductState>;
    filterState = signal<FilterState>({
        searchQuery: '',
        status: 'all',
        sortBy: 'date',
    });

    currentPage = signal(1);
    pageSize = signal(10);

    constructor(
        private productService: ProductService,
        public authService: AuthService,
        private dialog: MatDialog,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.productsState$ = this.refreshSubject.pipe(
            switchMap(() => this.productService.GetMyProducts()),
            map((products) => ({
                products: products,
                loading: false,
                error: null,
            })),
            startWith({ products: [], loading: true, error: null }),
            catchError((error) =>
                of({
                    products: [],
                    loading: false,
                    error: error?.message || 'Failed to load products',
                })
            )
        );
    }

    updateSearch(query: string): void {
        this.filterState.update((state) => ({
            ...state,
            searchQuery: query,
        }));
    }

    onSearchInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.updateSearch(target.value);
    }

    onStatusChange(event: Event): void {
        const target = event.target as HTMLSelectElement;
        this.updateStatus(target.value as FilterState['status']);
    }

    updateStatus(status: FilterState['status']): void {
        this.filterState.update((state) => ({
            ...state,
            status,
        }));
    }

    updateSort(sortBy: FilterState['sortBy']): void {
        this.filterState.update((state) => ({
            ...state,
            sortBy,
        }));
    }

    getStatusBadgeClass(product: Product): string {
        if (!product.active && product.stock === 0) return 'status-badge status-badge--draft';
        if (!product.active) return 'status-badge status-badge--pending';
        return 'status-badge status-badge--active';
    }

    getStatusText(product: Product): string {
        if (!product.active && product.stock === 0) return 'Draft';
        if (!product.active) return 'Pending';
        return 'Active';
    }

    getFilteredProducts(products: Product[]): Product[] {
        const { searchQuery, status } = this.filterState();
        const query = searchQuery.trim().toLowerCase();

        return products.filter((product) => {
            const matchesSearch = !query || [
                product.name,
                product.sellerName,
                product.categories?.[0]?.name ?? ''
            ].some((value) => value.toLowerCase().includes(query));

            const matchesStatus =
                status === 'all' ||
                (status === 'active' && product.active) ||
                (status === 'pending' && !product.active) ||
                (status === 'draft' && !product.active && product.stock === 0);

            return matchesSearch && matchesStatus;
        });
    }

    getActiveCount(products: Product[]): number {
        return products.filter((product) => product.active).length;
    }

    getPendingCount(products: Product[]): number {
        return products.filter((product) => !product.active).length;
    }

    getLowStockCount(products: Product[]): number {
        return products.filter((product) => product.stock <= 10).length;
    }

    getTotalValue(products: Product[]): number {
        return products.reduce((sum, product) => sum + (product.price * product.stock), 0);
    }

    getStockColor(stock: number): string {
        if (stock <= 10) return 'text-error';
        if (stock <= 50) return 'text-[#F59E0B]';
        return 'text-[#10b981]';
    }

    editProduct(id: number): void {
        this.productService.GetProductById(id).subscribe(product => {
            const dialogRef = this.dialog.open(ProductFormComponent, {
                width: '760px',
                maxWidth: 'calc(100vw - 32px)',
                autoFocus: false,
                restoreFocus: true,
                panelClass: 'seller-product-dialog',
                backdropClass: 'seller-product-dialog-backdrop',
                data: { product }
            });

            dialogRef.afterClosed().subscribe(result => {
                if (result) {
                    this.productService.UpdateProduct(id, result).subscribe({
                        next: () => this.refreshSubject.next(),
                        error: (err) => alert('Failed to update product: ' + err.message)
                    });
                }
            });
        });
    }

    deleteProduct(id: number): void {
        if (confirm('Are you sure you want to delete this product?')) {
            this.productService.DeleteProduct(id).subscribe({
                next: () => {
                    this.refreshSubject.next();
                },
                error: (err) => {
                    alert('Failed to delete product: ' + err.message);
                }
            });
        }
    }

    createProduct(): void {
        this.router.navigate(['/seller/products/new']);
    }

    trackByProductId(index: number, product: Product): number {
        return product.id;
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }
}
