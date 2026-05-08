import {
    Component,
    OnInit,
    ChangeDetectionStrategy,
    HostListener,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable, of, BehaviorSubject, combineLatest } from 'rxjs';
import {
    map,
    startWith,
    catchError,
    switchMap,
    shareReplay
} from 'rxjs/operators';
import { AdminService, DashboardStatsResponse, UserResponse } from '../../services/admin.service';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CouponService, CouponResponse } from '../../services/coupon.service';
import { Product, ProductCategory } from '../../models/product.model';
import { OrderResponse, OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CategoryFormComponent } from './category-form.component';
import { CouponFormComponent } from './coupon-form.component';
import { MatMenuModule } from '@angular/material/menu';

interface DashboardState {
    stats: DashboardStatsResponse;
    pendingApprovals: Product[];
    allProducts: Product[];
    lowStockProducts: Product[];
    orders: OrderResponse[];
    latestOrders: OrderResponse[];
    categories: ProductCategory[];
    coupons: CouponResponse[];
    sellers: UserResponse[];
    allUsers: UserResponse[];
    loading: boolean;
    error: string | null;
}

interface CategorySalesSlice {
    name: string;
    sales: number;
    percentage: number;
    color: string;
}

@Component({
    selector: 'app-admin-dashboard',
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
    templateUrl: './admin-dashboard.component.html',
    styleUrls: ['./admin-dashboard.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit {
    public refreshSubject = new BehaviorSubject<void>(undefined);
    dashboardState$!: Observable<DashboardState>;
    selectedTab = signal<'dashboard' | 'products' | 'orders' | 'users' | 'settings'>('dashboard');
    isAccountMenuOpen = false;
    private readonly categoryColors = ['#2563eb', '#7c3aed', '#0f766e', '#ea580c', '#be185d', '#0891b2', '#16a34a', '#b45309'];

    constructor(
        private adminService: AdminService,
        private productService: ProductService,
        private categoryService: CategoryService,
        private couponService: CouponService,
        private orderService: OrderService,
        public authService: AuthService,
        private dialog: MatDialog,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.dashboardState$ = this.refreshSubject.pipe(
            switchMap(() => combineLatest([
                this.adminService.getStats().pipe(
                    catchError(() => of({
                        totalRevenue: 0,
                        totalUsers: 0,
                        totalSellers: 0,
                        totalOrders: 0,
                        orderStatusBreakdown: {},
                        topProducts: [],
                        topSellers: []
                    } as DashboardStatsResponse))
                ),
                this.productService.GetPendingProducts().pipe(catchError(() => of([]))),
                this.adminService.getAllProducts(0, 200).pipe(
                    map((res) => res.content ?? []),
                    catchError(() => of([]))
                ),
                this.orderService.getAllOrders().pipe(catchError(() => of([]))),
                this.categoryService.getAll().pipe(catchError(() => of([]))),
                this.couponService.getAll().pipe(catchError(() => of([]))),
                this.adminService.getUsers(0, 100).pipe(
                    map(res => res.content ?? []),
                    catchError(() => of([]))
                )
            ])),
            map(([stats, pending, allProducts, orders, categories, coupons, allUsers]) => {
                const sellers = allUsers.filter(u => u.role === 'SELLER');
                return {
                    stats,
                    pendingApprovals: pending,
                    allProducts,
                    lowStockProducts: allProducts.filter((p) => p.stock <= 12 && p.active).slice(0, 5),
                    orders,
                    latestOrders: [...orders]
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .slice(0, 5),
                    categories,
                    coupons,
                    sellers,
                    allUsers,
                    loading: false,
                    error: Object.keys(stats).length === 0 ? 'Failed to load essential dashboard data. Please try again.' : null,
                };
            }),
            startWith({
                stats: {} as DashboardStatsResponse,
                pendingApprovals: [],
                allProducts: [],
                lowStockProducts: [],
                orders: [],
                latestOrders: [],
                categories: [],
                coupons: [],
                sellers: [],
                allUsers: [],
                loading: true,
                error: null,
            }),
            shareReplay(1)
        );
    }

    navigateToLogin(): void {
        this.router.navigate(['/login']);
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }

    toggleAccountMenu(): void {
        this.isAccountMenuOpen = !this.isAccountMenuOpen;
    }

    closeAccountMenu(): void {
        this.isAccountMenuOpen = false;
    }

    @HostListener('document:click', ['$event'])
    handleDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement | null;
        if (!target?.closest('.admin-avatar-menu')) {
            this.closeAccountMenu();
        }
    }

    selectTab(tab: 'dashboard' | 'products' | 'orders' | 'users' | 'settings'): void {
        this.selectedTab.set(tab);
    }

    approveProduct(id: number): void {
        this.productService.ApproveProduct(id).subscribe({
            next: () => this.refreshSubject.next(),
            error: (err) => alert('Failed to approve product: ' + err.message)
        });
    }

    deleteProduct(id: number): void {
        if (confirm('Are you sure you want to delete this product?')) {
            this.adminService.deleteProduct(id).subscribe({
                next: () => this.refreshSubject.next(),
                error: (err) => alert('Failed to delete product: ' + err.message)
            });
        }
    }

    rejectItem(id: number): void {
        this.adminService.deleteProduct(id).subscribe({
            next: () => this.refreshSubject.next(),
            error: (err) => alert('Failed to reject product: ' + err.message)
        });
    }

    deactivateUser(id: number): void {
        this.adminService.toggleUserActive(id).subscribe({
            next: () => this.refreshSubject.next(),
            error: (err) => alert('Failed to deactivate user: ' + err.message)
        });
    }

    activateUser(id: number): void {
        this.adminService.toggleUserActive(id).subscribe({
            next: () => this.refreshSubject.next(),
            error: (err) => alert('Failed to activate user: ' + err.message)
        });
    }

    createCoupon(): void {
        const dialogRef = this.dialog.open(CouponFormComponent, {
            width: '520px',
            maxWidth: 'calc(100vw - 32px)',
            autoFocus: false,
            restoreFocus: true,
            panelClass: 'admin-dialog-panel',
            backdropClass: 'admin-dialog-backdrop'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.couponService.create(result).subscribe({
                    next: () => this.refreshSubject.next(),
                    error: (err) => alert('Failed to create coupon: ' + err.message)
                });
            }
        });
    }

    deleteCoupon(id: number): void {
        if (confirm('Are you sure you want to delete this coupon?')) {
            this.couponService.delete(id).subscribe({
                next: () => this.refreshSubject.next(),
                error: (err) => alert('Failed to delete coupon: ' + err.message)
            });
        }
    }

    createCategory(): void {
        const dialogRef = this.dialog.open(CategoryFormComponent, {
            width: '520px',
            maxWidth: 'calc(100vw - 32px)',
            autoFocus: false,
            restoreFocus: true,
            panelClass: 'admin-dialog-panel',
            backdropClass: 'admin-dialog-backdrop'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.categoryService.create(result).subscribe({
                    next: () => this.refreshSubject.next(),
                    error: (err) => alert('Failed to create category: ' + err.message)
                });
            }
        });
    }

    deleteCategory(id: number): void {
        if (confirm('Are you sure you want to delete this category?')) {
            this.categoryService.delete(id).subscribe({
                next: () => this.refreshSubject.next(),
                error: (err) => alert('Failed to delete category: ' + err.message)
            });
        }
    }

    getItemTypeIcon(type: string): string {
        switch (type) {
            case 'product':
                return 'inventory_2';
            case 'review':
                return 'star';
            case 'seller':
                return 'store';
            default:
                return 'info';
        }
    }

    getOrderStatusClass(status: string): string {
        const classes: Record<string, string> = {
            DELIVERED: 'status status--done',
            PROCESSING: 'status status--processing',
            SHIPPED: 'status status--processing',
            CANCELLED: 'status status--cancelled',
            PENDING: 'status status--pending',
            PAID: 'status status--processing',
            REFUNDED: 'status status--cancelled'
        };
        return classes[status] ?? 'status status--pending';
    }

    getRevenueBarHeights(state: DashboardState): number[] {
        const values = state.stats.topProducts?.map((p) => p.totalSales || 0) ?? [];
        const source = values.length >= 6 ? values.slice(0, 6) : [...values, 10, 15, 22, 28, 35, 42].slice(0, 6);
        const max = Math.max(...source, 1);
        return source.map((v) => Math.max(18, Math.round((v / max) * 90)));
    }

    getCategorySalesBreakdown(state: DashboardState): CategorySalesSlice[] {
        const salesByCategory = new Map<string, number>();

        for (const product of state.allProducts ?? []) {
            const sales = Number(product.totalSales || 0);
            const categories = product.categories ?? [];

            if (categories.length === 0) {
                const current = salesByCategory.get('Uncategorized') ?? 0;
                salesByCategory.set('Uncategorized', current + sales);
                continue;
            }

            for (const category of categories) {
                const categoryName = category?.name?.trim() || 'Uncategorized';
                const current = salesByCategory.get(categoryName) ?? 0;
                salesByCategory.set(categoryName, current + sales);
            }
        }

        const totalSales = Array.from(salesByCategory.values()).reduce((sum, value) => sum + value, 0);
        const entries = Array.from(salesByCategory.entries())
            .filter(([, sales]) => sales > 0)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6);

        if (totalSales <= 0) {
            return [];
        }

        return entries.map(([name, sales], index) => ({
            name,
            sales,
            percentage: Math.round((sales / totalSales) * 100),
            color: this.categoryColors[index % this.categoryColors.length]
        }));
    }

    getCategoryDonutGradient(state: DashboardState): string {
        const slices = this.getCategorySalesBreakdown(state);
        if (slices.length === 0) {
            return 'conic-gradient(#e5e7eb 0 100%)';
        }

        let accumulated = 0;
        const segments = slices.map((slice) => {
            const start = accumulated;
            accumulated += slice.percentage;
            return `${slice.color} ${start}% ${accumulated}%`;
        });

        if (accumulated < 100) {
            segments.push(`#e5e7eb ${accumulated}% 100%`);
        }

        return `conic-gradient(${segments.join(', ')})`;
    }

    trackByItemId(index: number, item: any): number {
        return item.id;
    }
}
