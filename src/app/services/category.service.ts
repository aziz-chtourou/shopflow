import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, ProductCategory } from '../models/product.model';

export interface CategoryRequest {
    name: string;
    description?: string;
    parentId?: number;
}

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = 'http://localhost:8080/api/categories';

    constructor(private http: HttpClient) { }

    getAll(): Observable<ProductCategory[]> {
        return this.http.get<ApiResponse<ProductCategory[]>>(this.apiUrl).pipe(
            map(response => response.data || [])
        );
    }

    create(request: CategoryRequest): Observable<ProductCategory> {
        return this.http.post<ApiResponse<ProductCategory>>(this.apiUrl, request).pipe(
            map(response => response.data!)
        );
    }

    update(id: number, request: CategoryRequest): Observable<ProductCategory> {
        return this.http.put<ApiResponse<ProductCategory>>(`${this.apiUrl}/${id}`, request).pipe(
            map(response => response.data!)
        );
    }

    delete(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }
}
