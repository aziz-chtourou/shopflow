import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatMenuModule } from '@angular/material/menu';
import { CartService, CartResponse } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AddressService, AddressResponse, AddressRequest } from '../../services/address.service';
import { AuthService } from '../../services/auth.service';
import { Observable, of } from 'rxjs';
import { startWith, catchError, switchMap } from 'rxjs/operators';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        MatInputModule,
        MatFormFieldModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MatStepperModule,
        MatMenuModule,
        RouterModule
    ],
    templateUrl: './checkout.component.html',
    styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
    cart$!: Observable<CartResponse | null>;
    addresses$!: Observable<AddressResponse[]>;
    addressForm!: FormGroup;
    loading = false;
    orderPlacing = false;
    error: string | null = null;
    success: string | null = null;
    selectedAddressId: number | null = null;
    newAddressMode = false;

    constructor(
        public cartService: CartService,
        private addressService: AddressService,
        private orderService: OrderService,
        private formBuilder: FormBuilder,
        private router: Router,
        public authService: AuthService
    ) { }

    ngOnInit(): void {
        this.cart$ = this.cartService.cart$.pipe(
            startWith(null),
            catchError(() => of(null))
        );

        this.addresses$ = this.addressService.getAddresses().pipe(
            startWith([]),
            catchError(() => of([]))
        );

        this.addressForm = this.formBuilder.group({
            street: ['', Validators.required],
            city: ['', Validators.required],
            postalCode: ['', Validators.required],
            country: ['', Validators.required],
            isPrimary: [false]
        });

        this.cartService.loadCart();
    }

    addNewAddress(): void {
        if (this.addressForm.invalid) {
            return;
        }

        this.loading = true;
        const request: AddressRequest = {
            ...this.addressForm.value,
            primary: this.addressForm.get('isPrimary')?.value
        };

        this.addressService.createAddress(request).subscribe({
            next: (address) => {
                this.loading = false;
                this.selectedAddressId = address.id;
                this.newAddressMode = false;
                this.addressForm.reset();
                this.addresses$ = this.addressService.getAddresses();
                this.success = 'Address added successfully';
            },
            error: () => {
                this.loading = false;
                this.error = 'Failed to add address';
            }
        });
    }

    placeOrder(): void {
        if (!this.selectedAddressId) {
            this.error = 'Please select a delivery address';
            return;
        }

        this.orderPlacing = true;
        this.error = null;

        this.orderService.placeOrder({ addressId: this.selectedAddressId }).subscribe({
            next: (order) => {
                this.orderPlacing = false;
                this.success = `Order placed successfully! Order #${order.orderNumber}`;
                this.cartService.clearCart();
                setTimeout(() => {
                    this.router.navigate(['/orders', order.id]);
                }, 1500);
            },
            error: () => {
                this.orderPlacing = false;
                this.error = 'Failed to place order';
            }
        });
    }

    selectAddress(addressId: number): void {
        this.selectedAddressId = addressId;
        this.newAddressMode = false;
    }

    toggleNewAddressMode(): void {
        this.newAddressMode = !this.newAddressMode;
        if (!this.newAddressMode) {
            this.addressForm.reset();
        }
    }

    cancelCheckout(): void {
        this.router.navigate(['/cart']);
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login'])
        });
    }

    getProductImage(product: any): string {
        return product?.images?.[0]?.url || '/assets/placeholder.png';
    }

    getItemTotal(item: any): number {
        const unitPrice = item?.product?.promoPrice ?? item?.product?.price ?? 0;
        const quantity = item?.quantity ?? 0;
        return unitPrice * quantity;
    }
}
