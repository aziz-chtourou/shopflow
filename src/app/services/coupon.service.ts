import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../models/product.model';

export interface CouponResponse {
    id: number;
    code: string;
    type: 'PERCENT' | 'FIXED';
    value: number;
    expirationDate: string;
    maxUsages: number;
    currentUsages: number;
    active: boolean;
}

export interface CouponRequest {
    code: string;
    type: 'PERCENT' | 'FIXED';
    value: number;
    expirationDate: string;
    maxUsages: number;
    active: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CouponService {
    private apiUrl = 'http://localhost:8080/api/coupons';

    constructor(private http: HttpClient) { }

    getAll(): Observable<CouponResponse[]> {
        return this.http.get<ApiResponse<CouponResponse[]>>(this.apiUrl).pipe(
            map(response => response.data || [])
        );
    }

    create(request: CouponRequest): Observable<CouponResponse> {
        return this.http.post<ApiResponse<CouponResponse>>(this.apiUrl, request).pipe(
            map(response => response.data!)
        );
    }

    update(id: number, request: CouponRequest): Observable<CouponResponse> {
        return this.http.put<ApiResponse<CouponResponse>>(`${this.apiUrl}/${id}`, request).pipe(
            map(response => response.data!)
        );
    }

    delete(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }

    validate(code: string): Observable<CouponResponse> {
        return this.http.get<ApiResponse<CouponResponse>>(`${this.apiUrl}/validate/${code}`).pipe(
            map(response => response.data!)
        );
    }
}
