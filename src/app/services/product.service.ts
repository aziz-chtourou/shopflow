import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, PageResponse, Product, ProductQueryParams } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly apiUrl = 'http://localhost:8080/api/products';

    constructor(private readonly http: HttpClient) { }

    GetAllProducts(params: ProductQueryParams = { page: 0, size: 8, sort: 'totalSales,desc' }): Observable<Product[]> {
        return this.http.get<ApiResponse<PageResponse<Product>>>(this.apiUrl, {
            params: this.buildParams(params)
        }).pipe(
            map((response) => response.data?.content ?? [])
        );
    }

    GetProductById(id: number): Observable<Product> {
        return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/${id}`).pipe(
            map((response) => {
                if (!response.data) {
                    throw new Error('Product not found');
                }
                return response.data;
            })
        );
    }

    CreateProduct(product: any): Observable<Product> {
        return this.http.post<ApiResponse<Product>>(this.apiUrl, product).pipe(
            map((response) => {
                if (!response.data) {
                    throw new Error('Failed to create product');
                }
                return response.data;
            })
        );
    }

    UpdateProduct(id: number, product: any): Observable<Product> {
        return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, product).pipe(
            map((response) => {
                if (!response.data) {
                    throw new Error('Failed to update product');
                }
                return response.data;
            })
        );
    }

    DeleteProduct(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }

    GetMyProducts(): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/mine`).pipe(
            map((response) => response.data ?? [])
        );
    }

    GetPendingProducts(): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/pending`).pipe(
            map((response) => response.data ?? [])
        );
    }

    ApproveProduct(id: number): Observable<void> {
        return this.http.post<ApiResponse<void>>(`${this.apiUrl}/${id}/approve`, {}).pipe(
            map(() => undefined)
        );
    }

    GetTopSelling(limit: number = 5): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/top-selling`, {
            params: new HttpParams().set('limit', limit.toString())
        }).pipe(
            map((response) => response.data ?? [])
        );
    }

    private buildParams(params: ProductQueryParams): HttpParams {
        let httpParams = new HttpParams();

        if (params.category !== undefined) {
            httpParams = httpParams.set('category', params.category.toString());
        }

        if (params.minPrice !== undefined) {
            httpParams = httpParams.set('minPrice', params.minPrice.toString());
        }

        if (params.maxPrice !== undefined) {
            httpParams = httpParams.set('maxPrice', params.maxPrice.toString());
        }

        if (params.sellerId !== undefined) {
            httpParams = httpParams.set('sellerId', params.sellerId.toString());
        }

        if (params.hasPromo !== undefined) {
            httpParams = httpParams.set('hasPromo', params.hasPromo.toString());
        }

        if (params.searchQuery !== undefined && params.searchQuery.length > 0) {
            httpParams = httpParams.set('searchQuery', params.searchQuery);
        }

        if (params.page !== undefined) {
            httpParams = httpParams.set('page', params.page.toString());
        }

        if (params.size !== undefined) {
            httpParams = httpParams.set('size', params.size.toString());
        }

        if (params.sort !== undefined && params.sort.length > 0) {
            httpParams = httpParams.set('sort', params.sort);
        }

        return httpParams;
    }
}