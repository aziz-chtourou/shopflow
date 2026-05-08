import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Product } from '../models/product.model';

export interface UserResponse {
    id: number;
    email: string;
    name: string;
    role: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateUserRoleRequest {
    role: string;
}

export interface DashboardStatsResponse {
    totalRevenue: number;
    totalUsers: number;
    totalSellers: number;
    totalOrders: number;
    orderStatusBreakdown: any;
    topProducts: Product[];
    topSellers: any[];
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private apiUrl = 'http://localhost:8080/api/admin';

    constructor(private http: HttpClient) { }

    // Users
    getUsers(page: number = 0, size: number = 10): Observable<PageResponse<UserResponse>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<ApiResponse<PageResponse<UserResponse>>>(`${this.apiUrl}/users`, { params }).pipe(
            map(response => response.data!)
        );
    }

    getUser(userId: number): Observable<UserResponse> {
        return this.http.get<ApiResponse<UserResponse>>(`${this.apiUrl}/users/${userId}`).pipe(
            map(response => response.data!)
        );
    }

    updateUserRole(userId: number, request: UpdateUserRoleRequest): Observable<UserResponse> {
        return this.http.put<ApiResponse<UserResponse>>(`${this.apiUrl}/users/${userId}/role`, request).pipe(
            map(response => response.data!)
        );
    }

    deleteUser(userId: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/users/${userId}`).pipe(
            map(() => undefined)
        );
    }

    toggleUserActive(userId: number): Observable<UserResponse> {
        return this.http.put<ApiResponse<UserResponse>>(`${this.apiUrl}/users/${userId}/toggle-active`, {}).pipe(
            map(response => response.data!)
        );
    }

    // Products
    getAllProducts(page: number = 0, size: number = 10): Observable<PageResponse<Product>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.apiUrl}/products`, { params }).pipe(
            map(response => response.data!)
        );
    }

    getPendingProducts(page: number = 0, size: number = 10): Observable<PageResponse<Product>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.apiUrl}/products/pending`, { params }).pipe(
            map(response => response.data!)
        );
    }

    deleteProduct(productId: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/products/${productId}`).pipe(
            map(() => undefined)
        );
    }

    getSellerProducts(sellerId: number, page: number = 0, size: number = 10): Observable<PageResponse<Product>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.apiUrl}/sellers/${sellerId}/products`, { params }).pipe(
            map(response => response.data!)
        );
    }

    // Stats
    getStats(): Observable<DashboardStatsResponse> {
        return this.http.get<ApiResponse<DashboardStatsResponse>>(`${this.apiUrl}/stats`).pipe(
            map(response => response.data!)
        );
    }
}
