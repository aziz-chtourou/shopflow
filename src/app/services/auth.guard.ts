import { Injectable } from '@angular/core';
import {
    CanActivate,
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    Router
} from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate {
    constructor(private authService: AuthService, private router: Router) { }

    canActivate(
        _route: ActivatedRouteSnapshot,
        _state: RouterStateSnapshot
    ): boolean {
        if (this.authService.isAuthenticated()) {
            return true;
        }
        this.router.navigate(['/login']);
        return false;
    }
}

@Injectable({
    providedIn: 'root'
})
export class AdminGuard implements CanActivate {
    constructor(private authService: AuthService, private router: Router) { }

    canActivate(
        _route: ActivatedRouteSnapshot,
        _state: RouterStateSnapshot
    ): boolean {
        if (this.authService.isAdmin()) {
            return true;
        }
        this.router.navigate(['/']);
        return false;
    }
}

@Injectable({
    providedIn: 'root'
})
export class SellerGuard implements CanActivate {
    constructor(private authService: AuthService, private router: Router) { }

    canActivate(
        _route: ActivatedRouteSnapshot,
        _state: RouterStateSnapshot
    ): boolean {
        if (this.authService.isSeller()) {
            return true;
        }
        this.router.navigate(['/']);
        return false;
    }
}

@Injectable({
    providedIn: 'root'
})
export class CustomerGuard implements CanActivate {
    constructor(private authService: AuthService, private router: Router) { }

    canActivate(
        _route: ActivatedRouteSnapshot,
        _state: RouterStateSnapshot
    ): boolean {
        if (this.authService.isCustomer()) {
            return true;
        }
        this.router.navigate(['/']);
        return false;
    }
}
