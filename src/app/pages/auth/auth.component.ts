import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService, LoginRequest, RegisterRequest } from '../../services/auth.service';

@Component({
    selector: 'app-auth',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatCardModule,
        MatProgressSpinnerModule,
        RouterModule
    ],
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.css']
})
export class AuthComponent implements OnInit {
    loginForm!: FormGroup;
    registerForm!: FormGroup;
    loading = false;
    error: string | null = null;
    mode: 'login' | 'signup' = 'login';

    constructor(
        private formBuilder: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.initializeForms();
        this.route.data.subscribe((data) => {
            this.mode = data['mode'] === 'signup' ? 'signup' : 'login';
        });
        this.registerForm.get('role')?.valueChanges.subscribe((role) => {
            const shopNameControl = this.registerForm.get('shopName');
            if (role === 'SELLER') {
                shopNameControl?.setValidators([Validators.required, Validators.minLength(2)]);
            } else {
                shopNameControl?.clearValidators();
                shopNameControl?.setValue('');
            }
            shopNameControl?.updateValueAndValidity();
        });
    }

    initializeForms(): void {
        this.loginForm = this.formBuilder.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required]
        });

        this.registerForm = this.formBuilder.group({
            email: ['', [Validators.required, Validators.email]],
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            password: ['', [Validators.required, Validators.minLength(8)]],
            confirmPassword: ['', Validators.required],
            role: ['CUSTOMER', Validators.required],
            shopName: ['']
        }, { validators: this.passwordMatchValidator });
    }

    passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
        if (group.get('password')?.value !== group.get('confirmPassword')?.value) {
            return { 'passwordMismatch': true };
        }
        return null;
    }

    onLogin(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.loading = true;
        this.error = null;

        const request: LoginRequest = this.loginForm.value;

        this.authService.login(request).subscribe({
            next: () => {
                this.loading = false;
                const user = this.authService.getCurrentUser();
                if (user?.role === 'ADMIN') {
                    this.router.navigate(['/admin/dashboard']);
                } else if (user?.role === 'SELLER') {
                    this.router.navigate(['/seller/products']);
                } else {
                    this.router.navigate(['/']);
                }
            },
            error: (error) => {
                this.loading = false;
                this.error = error.error?.message || 'Invalid email or password';
            }
        });
    }

    onRegister(): void {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.loading = true;
        this.error = null;

        const { confirmPassword, ...request } = this.registerForm.value;
        if (request.role !== 'SELLER') {
            delete request.shopName;
        }

        this.authService.register(request as RegisterRequest).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/']);
            },
            error: (error) => {
                this.loading = false;
                this.error = error.error?.message || 'Registration failed. Email might already be in use.';
            }
        });
    }

    get loginEmailError(): string {
        const control = this.loginForm.get('email');
        if (control?.hasError('required')) return 'Email is required';
        if (control?.hasError('email')) return 'Please enter a valid email';
        return '';
    }

    get registerEmailError(): string {
        const control = this.registerForm.get('email');
        if (control?.hasError('required')) return 'Email is required';
        if (control?.hasError('email')) return 'Please enter a valid email';
        return '';
    }

    get passwordMismatchError(): string {
        return this.registerForm.hasError('passwordMismatch') ? 'Passwords do not match' : '';
    }
}
