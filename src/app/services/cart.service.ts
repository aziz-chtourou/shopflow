import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiResponse, Product } from '../models/product.model';

export interface CartItem {
    id: number;
    product: Product;
    variantId?: number;
    quantity: number;
    unitPrice: number;
}

export interface CartResponse {
    id: number;
    customer: any;
    items: CartItem[];
    coupon?: any;
    subTotal: number;
    discount: number;
    shippingFee: number;
    totalTTC: number;
}

export interface AddCartItemRequest {
    productId: number;
    variantId?: number;
    quantity: number;
}

export interface UpdateCartItemRequest {
    quantity: number;
}

export interface ApplyCouponRequest {
    code: string;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private apiUrl = 'http://localhost:8080/api/cart';
    private cartSubject = new BehaviorSubject<CartResponse | null>(null);
    public cart$ = this.cartSubject.asObservable();

    constructor(private http: HttpClient) {
        this.loadCart();
    }

    loadCart(): void {
        this.http.get<ApiResponse<CartResponse>>(this.apiUrl).pipe(
            map((response) => response.data as CartResponse)
        ).subscribe(
            cart => this.cartSubject.next(cart),
            () => this.cartSubject.next(null)
        );
    }

    getCart(): Observable<CartResponse> {
        return this.http.get<ApiResponse<CartResponse>>(this.apiUrl).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    addItem(request: AddCartItemRequest): Observable<CartResponse> {
        return this.http.post<ApiResponse<CartResponse>>(`${this.apiUrl}/items`, request).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    updateItem(itemId: number, request: UpdateCartItemRequest): Observable<CartResponse> {
        return this.http.put<ApiResponse<CartResponse>>(`${this.apiUrl}/items/${itemId}`, request).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    removeItem(itemId: number): Observable<CartResponse> {
        return this.http.delete<ApiResponse<CartResponse>>(`${this.apiUrl}/items/${itemId}`).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    applyCoupon(code: string): Observable<CartResponse> {
        return this.http.post<ApiResponse<CartResponse>>(`${this.apiUrl}/coupon`, { code }).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    removeCoupon(): Observable<CartResponse> {
        return this.http.delete<ApiResponse<CartResponse>>(`${this.apiUrl}/coupon`).pipe(
            map((response) => response.data as CartResponse),
            tap(cart => this.cartSubject.next(cart))
        );
    }

    clearCart(): void {
        this.cartSubject.next(null);
    }
}
