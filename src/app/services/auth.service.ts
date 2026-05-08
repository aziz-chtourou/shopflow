import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiResponse } from '../models/product.model';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'CUSTOMER' | 'SELLER';
    shopName?: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    token?: string;
    userInfo: UserBackend;
}

export interface UserData {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    name: string;
    role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
    active: boolean;
}

interface UserBackend {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
    active: boolean;
}

export interface RefreshRequest {
    refreshToken: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:8080/api/auth';
    private currentUserSubject = new BehaviorSubject<UserData | null>(this.getUserFromStorage());
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
        this.loadUserFromStorage();
    }

    private loadUserFromStorage(): void {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            try {
                const user = JSON.parse(storedUser);
                this.currentUserSubject.next(user);
            } catch (e) {
                this.logout();
            }
        }
    }

    private getUserFromStorage(): UserData | null {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            try {
                return JSON.parse(storedUser);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    register(request: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/register`, request).pipe(
            map((response) => response.data as AuthResponse),
            tap(response => this.handleAuthResponse(response))
        );
    }

    login(request: LoginRequest): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, request).pipe(
            map((response) => response.data as AuthResponse),
            tap(response => this.handleAuthResponse(response))
        );
    }

    refresh(refreshToken: string): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
            map((response) => response.data as AuthResponse),
            tap(response => this.handleAuthResponse(response))
        );
    }

    logout(): Observable<void> {
        const refreshToken = localStorage.getItem('refreshToken');
        const observable = this.http.post<ApiResponse<null>>(`${this.apiUrl}/logout`, { refreshToken }).pipe(
            map(() => undefined)
        );

        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);

        return observable;
    }

    private handleAuthResponse(response: AuthResponse): void {
        const mappedUser = this.mapUser(response.userInfo);
        localStorage.setItem('accessToken', response.accessToken || response.token || '');
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('currentUser', JSON.stringify(mappedUser));
        this.currentUserSubject.next(mappedUser);
    }

    private mapUser(user: any): UserData {
        const rawRole = user?.role ?? (user?.roles && user.roles[0]) ?? (user?.authorities && (user.authorities[0]?.authority ?? user.authorities[0])) ?? null;
        const normalizedRole = rawRole ? String(rawRole).toUpperCase().replace(/^ROLE_/, '') : 'CUSTOMER';
        const firstName = user?.firstName ?? user?.first_name ?? '';
        const lastName = user?.lastName ?? user?.last_name ?? '';
        const name = user?.name ?? `${firstName} ${lastName}`.trim() ?? user?.email ?? '';

        return {
            id: Number(user?.id ?? 0),
            email: user?.email ?? '',
            firstName,
            lastName,
            name,
            role: (['ADMIN', 'SELLER', 'CUSTOMER'].includes(normalizedRole) ? normalizedRole : 'CUSTOMER') as UserData['role'],
            active: !!user?.active
        };
    }

    getAccessToken(): string | null {
        return localStorage.getItem('accessToken');
    }

    getRefreshToken(): string | null {
        return localStorage.getItem('refreshToken');
    }

    getCurrentUser(): UserData | null {
        return this.currentUserSubject.value;
    }

    isAuthenticated(): boolean {
        return !!this.getAccessToken();
    }

    isAdmin(): boolean {
        return this.getCurrentUser()?.role === 'ADMIN';
    }

    isSeller(): boolean {
        return this.getCurrentUser()?.role === 'SELLER';
    }

    isCustomer(): boolean {
        return this.getCurrentUser()?.role === 'CUSTOMER';
    }
}
