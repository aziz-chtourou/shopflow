import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../models/product.model';

export interface OrderItem {
    id: number;
    product: any;
    quantity: number;
    unitPrice: number;
}

export interface OrderResponse {
    id: number;
    orderNumber: string;
    customer: any;
    items: OrderItem[];
    deliveryAddress: any;
    status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
    subTotal: number;
    discount: number;
    shippingFee: number;
    totalTTC: number;
    createdAt: string;
    updatedAt: string;
}

export interface PlaceOrderRequest {
    addressId: number;
}

export interface UpdateOrderStatusRequest {
    status: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private apiUrl = 'http://localhost:8080/api/orders';

    constructor(private http: HttpClient) { }

    placeOrder(request: PlaceOrderRequest): Observable<OrderResponse> {
        return this.http.post<ApiResponse<OrderResponse>>(this.apiUrl, request).pipe(
            map((response) => response.data as OrderResponse)
        );
    }

    getMyOrders(): Observable<OrderResponse[]> {
        return this.http.get<ApiResponse<OrderResponse[]>>(`${this.apiUrl}/my`).pipe(
            map((response) => response.data ?? [])
        );
    }

    getOrder(id: number): Observable<OrderResponse> {
        return this.http.get<ApiResponse<OrderResponse>>(`${this.apiUrl}/${id}`).pipe(
            map((response) => response.data as OrderResponse)
        );
    }

    updateStatus(id: number, request: UpdateOrderStatusRequest): Observable<OrderResponse> {
        return this.http.put<ApiResponse<OrderResponse>>(`${this.apiUrl}/${id}/status`, request).pipe(
            map((response) => response.data as OrderResponse)
        );
    }

    cancelOrder(id: number): Observable<OrderResponse> {
        return this.http.put<ApiResponse<OrderResponse>>(`${this.apiUrl}/${id}/cancel`, {}).pipe(
            map((response) => response.data as OrderResponse)
        );
    }

    getAllOrders(): Observable<OrderResponse[]> {
        return this.http.get<ApiResponse<OrderResponse[]>>(this.apiUrl).pipe(
            map((response) => response.data ?? [])
        );
    }

    getSellerOrders(): Observable<OrderResponse[]> {
        return this.http.get<ApiResponse<OrderResponse[]>>(`${this.apiUrl}/seller`).pipe(
            map((response) => response.data ?? [])
        );
    }
}
