import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../models/product.model';

export interface AddressResponse {
    id: number;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    primary: boolean;
}

export interface AddressRequest {
    street: string;
    city: string;
    postalCode: string;
    country: string;
    primary: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AddressService {
    private apiUrl = 'http://localhost:8080/api/addresses';

    constructor(private http: HttpClient) { }

    getAddresses(): Observable<AddressResponse[]> {
        return this.http.get<ApiResponse<AddressResponse[]>>(this.apiUrl).pipe(
            map((response) => response.data ?? [])
        );
    }

    createAddress(request: AddressRequest): Observable<AddressResponse> {
        return this.http.post<ApiResponse<AddressResponse>>(this.apiUrl, request).pipe(
            map((response) => response.data as AddressResponse)
        );
    }

    setPrimaryAddress(id: number): Observable<void> {
        return this.http.put<ApiResponse<void>>(`${this.apiUrl}/${id}/primary`, {}).pipe(
            map(() => undefined)
        );
    }

    deleteAddress(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }
}
