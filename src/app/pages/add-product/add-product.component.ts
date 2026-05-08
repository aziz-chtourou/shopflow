import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { ProductCategory } from '../../models/product.model';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-add-product',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule
    ],
    templateUrl: './add-product.component.html',
    styleUrls: ['./add-product.component.css']
})
export class AddProductComponent implements OnInit {
    productForm: FormGroup;
    categories$: Observable<ProductCategory[]>;
    categoriesList: ProductCategory[] = [];
    loading = signal(false);
    categoriesOpen = false;
    selectedCategories: number[] = [];

    constructor(
        private fb: FormBuilder,
        private productService: ProductService,
        private categoryService: CategoryService,
        private authService: AuthService,
        private router: Router
    ) {
        this.productForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            description: ['', [Validators.required, Validators.minLength(10)]],
            price: [null, [Validators.required, Validators.min(0)]],
            stock: [null, [Validators.required, Validators.min(0)]],
            categoryIds: [[], [Validators.required]],
            images: this.fb.array([], [Validators.required, Validators.minLength(1)])
        });
        this.categories$ = this.categoryService.getAll();

        // Keep a local copy of categories for name lookups
        this.categories$.subscribe(list => {
            this.categoriesList = list || [];
        });

        // Subscribe to categoryIds changes
        this.productForm.get('categoryIds')?.valueChanges.subscribe(values => {
            this.selectedCategories = values || [];
        });
    }

    ngOnInit(): void {
        this.addImage('', true);
    }

    get images() {
        return this.productForm.get('images') as FormArray;
    }

    get selectedCategoriesNames(): string[] {
        const ids: number[] = this.productForm.get('categoryIds')?.value || [];
        return this.categoriesList.filter(c => ids.includes(c.id)).map(c => c.name);
    }

    toggleCategoriesDropdown() {
        this.categoriesOpen = !this.categoriesOpen;
    }

    isCategorySelected(categoryId: number): boolean {
        const currentIds = this.productForm.get('categoryIds')?.value || [];
        return currentIds.includes(categoryId);
    }

    toggleCategory(categoryId: number) {
        const currentIds = this.productForm.get('categoryIds')?.value || [];
        if (currentIds.includes(categoryId)) {
            this.productForm.patchValue({
                categoryIds: currentIds.filter((id: number) => id !== categoryId)
            });
        } else {
            this.productForm.patchValue({
                categoryIds: [...currentIds, categoryId]
            });
        }
        this.productForm.get('categoryIds')?.markAsTouched();
    }

    addImage(url: string = '', primary: boolean = false) {
        this.images.push(this.fb.group({
            url: [url, [Validators.required, Validators.pattern('https?://.*')]],
            primary: [primary]
        }));
    }

    removeImage(index: number) {
        if (this.images.length > 1) {
            this.images.removeAt(index);
        }
    }

    setPrimary(index: number) {
        this.images.controls.forEach((group, i) => {
            group.get('primary')?.setValue(i === index);
        });
    }

    onSubmit() {
        if (this.productForm.invalid) {
            this.productForm.markAllAsTouched();
            return;
        }

        // Quick client-side check that user is a seller
        if (!this.authService.isSeller()) {
            alert('Permission denied: you must be a seller to add products.');
            return;
        }

        // Helpful debug logs to inspect token/user if requests fail with 403
        console.debug('Access token:', this.authService.getAccessToken());
        console.debug('Current user:', this.authService.getCurrentUser());

        this.loading.set(true);
        this.productService.CreateProduct(this.productForm.value).subscribe({
            next: () => {
                this.loading.set(false);
                this.router.navigate(['/seller/products']);
            },
            error: (err) => {
                this.loading.set(false);
                console.error('Error:', err);
                if (err?.status === 403) {
                    alert('Server returned 403 Forbidden. Make sure your account has SELLER role and you are logged in.');
                } else {
                    alert('Failed to create product: ' + (err?.message || 'unknown error'));
                }
            }
        });
    }

    cancel() {
        this.router.navigate(['/seller/products']);
    }
}