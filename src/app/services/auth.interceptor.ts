import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor,
    HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    constructor(private authService: AuthService, private router: Router) { }

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        const token = this.authService.getAccessToken();

        if (token) {
            request = request.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.debug('[AuthInterceptor] attached Authorization header');
        }

        return next.handle(request).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401) {
                    const refreshToken = this.authService.getRefreshToken();
                    if (refreshToken) {
                        return this.authService.refresh(refreshToken).pipe(
                            switchMap(() => {
                                const newToken = this.authService.getAccessToken();
                                if (newToken) {
                                    request = request.clone({
                                        setHeaders: {
                                            Authorization: `Bearer ${newToken}`
                                        }
                                    });
                                    return next.handle(request);
                                }
                                return throwError(() => error);
                            }),
                            catchError(() => {
                                this.authService.logout().subscribe();
                                this.router.navigate(['/login']);
                                return throwError(() => error);
                            })
                        );
                    } else {
                        this.router.navigate(['/login']);
                        return throwError(() => error);
                    }
                }

                // If server returns 403 Forbidden, redirect to login (or show permission error)
                if (error.status === 403) {
                    console.warn('[AuthInterceptor] 403 Forbidden received');
                    this.router.navigate(['/login']);
                    return throwError(() => error);
                }
                return throwError(() => error);
            })
        );
    }
}
