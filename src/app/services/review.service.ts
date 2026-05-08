import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../models/product.model';

export interface ReviewResponse {
    id: number;
    productId: number;
    userId: number;
    userName: string;
    rating: number;
    title: string;
    comment: string;
    approved: boolean;
    createdAt: string;
}

export interface CreateReviewRequest {
    productId: number;
    rating: number;
    title: string;
    comment: string;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    private apiUrl = 'http://localhost:8080/api/reviews';

    constructor(private http: HttpClient) { }

    create(request: CreateReviewRequest): Observable<ReviewResponse> {
        return this.http.post<ApiResponse<ReviewResponse>>(this.apiUrl, request).pipe(
            map(response => response.data!)
        );
    }

    getByProduct(productId: number): Observable<ReviewResponse[]> {
        return this.http.get<ApiResponse<ReviewResponse[]>>(`${this.apiUrl}/product/${productId}`).pipe(
            map(response => response.data || [])
        );
    }

    getPending(): Observable<ReviewResponse[]> {
        return this.http.get<ApiResponse<ReviewResponse[]>>(`${this.apiUrl}/pending`).pipe(
            map(response => response.data || [])
        );
    }

    approve(id: number): Observable<ReviewResponse> {
        return this.http.put<ApiResponse<ReviewResponse>>(`${this.apiUrl}/${id}/approve`, {}).pipe(
            map(response => response.data!)
        );
    }
}
