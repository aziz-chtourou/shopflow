import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatMenuModule } from '@angular/material/menu';
import { OrderService, OrderResponse } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Observable, of } from 'rxjs';
import { startWith, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        MatProgressSpinnerModule,
        MatTabsModule,
        MatExpansionModule,
        MatMenuModule
    ],
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
    orders$!: Observable<OrderResponse[]>;
    selectedOrder: OrderResponse | null = null;
    loading = false;
    error: string | null = null;
    orderId: number | null = null;

    constructor(
        private orderService: OrderService,
        public authService: AuthService,
        public cartService: CartService,
        private route: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit(): void {
        // Check if viewing a specific order
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.orderId = params['id'];
                this.loadSpecificOrder();
            } else {
                this.loadOrders();
            }
        });
    }

    loadOrders(): void {
        this.orders$ = this.orderService.getMyOrders().pipe(
            startWith([]),
            catchError(() => {
                this.error = 'Failed to load orders';
                return of([]);
            })
        );
    }

    loadSpecificOrder(): void {
        if (!this.orderId) return;

        this.loading = true;
        this.orderService.getOrder(this.orderId).subscribe({
            next: (order) => {
                this.selectedOrder = order;
                this.loading = false;
            },
            error: () => {
                this.error = 'Failed to load order details';
                this.loading = false;
            }
        });
    }

    cancelOrder(orderId: number): void {
        if (confirm('Are you sure you want to cancel this order?')) {
            this.orderService.cancelOrder(orderId).subscribe({
                next: () => {
                    this.loadOrders();
                },
                error: () => {
                    this.error = 'Failed to cancel order';
                }
            });
        }
    }

    getStatusColor(status: string): string {
        const colors: { [key: string]: string } = {
            'PENDING': 'bg-yellow-100 text-yellow-800',
            'PAID': 'bg-blue-100 text-blue-800',
            'PROCESSING': 'bg-blue-100 text-blue-800',
            'SHIPPED': 'bg-indigo-100 text-indigo-800',
            'DELIVERED': 'bg-green-100 text-green-800',
            'CANCELLED': 'bg-red-100 text-red-800',
            'REFUNDED': 'bg-orange-100 text-orange-800'
        };
        return colors[status] || 'bg-slate-100 text-slate-800';
    }

    getStatusIcon(status: string): string {
        const icons: { [key: string]: string } = {
            'PENDING': 'hourglass_empty',
            'PAID': 'payment',
            'PROCESSING': 'local_shipping',
            'SHIPPED': 'local_shipping',
            'DELIVERED': 'check_circle',
            'CANCELLED': 'cancel',
            'REFUNDED': 'refund'
        };
        return icons[status] || 'info';
    }

    getProductImage(product: any): string {
        return product?.images?.[0]?.url || '/assets/placeholder.png';
    }

    canCancelOrder(order: OrderResponse): boolean {
        return order.status === 'PENDING' || order.status === 'PAID';
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }
}
