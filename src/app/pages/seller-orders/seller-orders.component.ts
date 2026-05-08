import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatMenuModule } from '@angular/material/menu';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, startWith, catchError, switchMap } from 'rxjs/operators';
import { OrderService, OrderResponse } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

interface SellerOrderState {
    orders: OrderResponse[];
    loading: boolean;
    error: string | null;
}

type SellerOrderStatus = 'all' | OrderResponse['status'];

interface SellerOrderFilterState {
    searchQuery: string;
    status: SellerOrderStatus;
}

@Component({
    selector: 'app-seller-orders',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatToolbarModule,
        MatCardModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MatFormFieldModule,
        MatMenuModule
    ],
    templateUrl: './seller-orders.component.html',
    styleUrls: ['./seller-orders.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SellerOrdersComponent implements OnInit {
    public refreshSubject = new BehaviorSubject<void>(undefined);
    ordersState$!: Observable<SellerOrderState>;
    filterState = signal<SellerOrderFilterState>({
        searchQuery: '',
        status: 'all'
    });

    constructor(
        private orderService: OrderService,
        public authService: AuthService,
        private router: Router
    ) { }

    ngOnInit(): void {
        if (!this.authService.isSeller()) {
            this.ordersState$ = of({ orders: [], loading: false, error: 'You do not have permission to view seller orders.' });
            return;
        }

        this.ordersState$ = this.refreshSubject.pipe(
            switchMap(() => this.orderService.getSellerOrders()),
            map((orders) => ({
                orders,
                loading: false,
                error: null,
            })),
            startWith({ orders: [], loading: true, error: null }),
            catchError((error) =>
                of({
                    orders: [],
                    loading: false,
                    error: error?.message || 'Failed to load orders',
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

    updateFilterStatus(status: SellerOrderStatus): void {
        this.filterState.update((state) => ({
            ...state,
            status,
        }));
    }

    getFilteredOrders(orders: OrderResponse[]): OrderResponse[] {
        const { searchQuery, status } = this.filterState();
        const query = searchQuery.trim().toLowerCase();

        return orders.filter((order) => {
            const customerName = this.getCustomerName(order);
            const matchesSearch = !query || [
                order.orderNumber,
                customerName,
                order.status,
            ].some((value) => String(value).toLowerCase().includes(query));

            const matchesStatus = status === 'all' || order.status === status;
            return matchesSearch && matchesStatus;
        });
    }

    getOrdersCount(orders: OrderResponse[]): number {
        return orders.length;
    }

    getRevenue(orders: OrderResponse[]): number {
        return orders.reduce((sum, order) => sum + (order.totalTTC || 0), 0);
    }

    getPendingCount(orders: OrderResponse[]): number {
        return orders.filter((order) => order.status === 'PENDING' || order.status === 'PAID' || order.status === 'PROCESSING').length;
    }

    getShippedCount(orders: OrderResponse[]): number {
        return orders.filter((order) => order.status === 'SHIPPED' || order.status === 'DELIVERED').length;
    }

    getCustomerName(order: OrderResponse): string {
        const customer = order.customer as { name?: string; firstName?: string; lastName?: string; email?: string } | null;
        if (!customer) {
            return 'Unknown customer';
        }

        if (customer.name) {
            return customer.name;
        }

        const composedName = `${customer.firstName ?? ''} ${customer.lastName ?? ''}`.trim();
        return composedName || customer.email || 'Unknown customer';
    }

    getOrderItemCount(order: OrderResponse): number {
        return order.items?.length ?? 0;
    }

    getOrderPrimaryProduct(order: OrderResponse): string {
        const firstItem = order.items?.[0];
        const product = firstItem?.product as { name?: string } | null;
        return product?.name ?? 'No product details';
    }

    getStatusBadgeClass(status: string): string {
        const colors: Record<string, string> = {
            'PENDING': 'status-badge status-badge--pending',
            'PAID': 'status-badge status-badge--paid',
            'PROCESSING': 'status-badge status-badge--processing',
            'SHIPPED': 'status-badge status-badge--shipped',
            'DELIVERED': 'status-badge status-badge--delivered',
            'CANCELLED': 'status-badge status-badge--cancelled',
            'REFUNDED': 'status-badge status-badge--refunded'
        };
        return colors[status] || 'status-badge status-badge--default';
    }

    updateStatus(orderId: number, status: string): void {
        this.orderService.updateStatus(orderId, { status }).subscribe({
            next: () => this.refreshSubject.next(),
            error: (err) => alert('Failed to update status: ' + err.message)
        });
    }

    trackByOrderId(index: number, order: OrderResponse): number {
        return order.id;
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }
}
