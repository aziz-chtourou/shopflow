import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { Product, ProductCategory } from '../../models/product.model';
import { CategoryService } from '../../services/category.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-product-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatIconModule
    ],
    template: `
        <div class="dialog-shell">
            <div class="dialog-hero">
                <div class="dialog-hero__icon">
                    <mat-icon fontSet="material-symbols-outlined">inventory_2</mat-icon>
                </div>
                <div>
                    <p class="dialog-kicker">✨ Seller catalog</p>
                    <h2 mat-dialog-title>{{ data.product ? 'Edit product' : 'Create product' }}</h2>
                    <p class="dialog-subtitle">Keep the listing clean, confident, and ready to convert.</p>
                </div>
            </div>

            <mat-dialog-content>
                <form [formGroup]="productForm" class="dialog-form" (ngSubmit)="onSave()" id="product-form">
                    <div class="dialog-grid dialog-grid--2">
                        <mat-form-field appearance="outline" class="dialog-field dialog-field--full">
                            <mat-label>Product Name</mat-label>
                            <input matInput formControlName="name" placeholder="Add a clear product name">
                        </mat-form-field>

                        <mat-form-field appearance="outline" class="dialog-field dialog-field--full">
                            <mat-label>Categories</mat-label>
                            <mat-select formControlName="categoryIds" multiple>
                                <mat-option *ngFor="let cat of categories$ | async" [value]="cat.id">
                                    {{ cat.name }}
                                </mat-option>
                            </mat-select>
                        </mat-form-field>
                    </div>

                    <mat-form-field appearance="outline" class="dialog-field">
                        <mat-label>Description</mat-label>
                            <textarea matInput formControlName="description" rows="5" placeholder="Describe what makes it special"></textarea>
                    </mat-form-field>

                    <div class="dialog-grid dialog-grid--2">
                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Price</mat-label>
                            <input matInput type="number" formControlName="price" placeholder="0.00">
                        </mat-form-field>
                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Stock</mat-label>
                            <input matInput type="number" formControlName="stock" placeholder="Units available">
                        </mat-form-field>
                    </div>

                    <section class="images-section" formArrayName="images">
                        <div class="section-head">
                            <div>
                                <h3>Images</h3>
                                <p>🖼️ Add at least one sharp product photo.</p>
                            </div>
                            <button type="button" mat-stroked-button color="primary" class="add-image-btn" (click)="addImage()">
                                <mat-icon>add</mat-icon>
                                Add photo
                            </button>
                        </div>

                        <div class="image-row" *ngFor="let img of images.controls; let i=index" [formGroupName]="i">
                            <mat-form-field appearance="outline" class="dialog-field image-url-field">
                                <mat-label>Image URL</mat-label>
                                <input matInput formControlName="url" placeholder="https://...">
                            </mat-form-field>

                            <button type="button" mat-icon-button color="warn" class="remove-image-btn" (click)="removeImage(i)" aria-label="Remove image">
                                <mat-icon>delete</mat-icon>
                            </button>
                        </div>
                    </section>
                </form>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button type="button" class="dialog-btn dialog-btn--ghost" (click)="onCancel()">Cancel</button>
                <button mat-raised-button color="primary" type="submit" form="product-form" [disabled]="productForm.invalid" class="dialog-btn dialog-btn--primary">{{ data.product ? '💾 Save changes' : '🚀 Create product' }}</button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
        :host { display: block; }
        .dialog-shell { padding: 24px; background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%); }
        .dialog-hero { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 18px; }
        .dialog-hero__icon { width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; background: linear-gradient(135deg, #0058be, #1d4ed8); color: #fff; box-shadow: 0 10px 24px rgba(0, 88, 190, 0.24); flex: 0 0 auto; }
        .dialog-kicker { margin: 0 0 4px; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: #6b7280; font-weight: 700; }
        .dialog-subtitle { margin: 6px 0 0; color: #6b7280; line-height: 1.45; }
        h2[mat-dialog-title] { margin: 0; padding: 0; font-size: 1.4rem; line-height: 1.2; color: #0f172a; }
        mat-dialog-content { padding: 0; overflow: visible; }
        .dialog-form { display: grid; gap: 14px; padding: 4px 0 8px; }
        .dialog-grid { display: grid; gap: 14px; }
        .dialog-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .dialog-field { width: 100%; }
        .dialog-field--full { align-self: start; }
        .images-section { margin-top: 4px; padding: 18px; border: 1px solid #e6eaf0; border-radius: 20px; background: #fff; }
        .section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
        .section-head h3 { margin: 0; font-size: 1rem; color: #0f172a; }
        .section-head p { margin: 4px 0 0; color: #6b7280; font-size: .9rem; }
        .add-image-btn { border-radius: 14px; }
        .image-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
        .image-url-field { flex: 1; }
        .remove-image-btn { margin-top: 4px; }
        mat-dialog-actions { padding: 18px 0 0; margin: 0; }
        .dialog-btn { min-height: 44px; border-radius: 14px; font-weight: 700; }
        .dialog-btn--ghost { color: #334155; }
        .dialog-btn--primary { box-shadow: 0 14px 26px rgba(0, 88, 190, 0.22); }
        @media (max-width: 720px) {
            .dialog-grid--2 { grid-template-columns: 1fr; }
            .image-row { flex-direction: column; }
            .remove-image-btn { align-self: flex-end; }
        }
    `]
})
export class ProductFormComponent implements OnInit {
    productForm: FormGroup;
    categories$: Observable<ProductCategory[]>;

    constructor(
        private fb: FormBuilder,
        private categoryService: CategoryService,
        public dialogRef: MatDialogRef<ProductFormComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { product?: Product }
    ) {
        this.productForm = this.fb.group({
            name: ['', [Validators.required]],
            description: [''],
            price: [0, [Validators.required, Validators.min(0)]],
            stock: [0, [Validators.required, Validators.min(0)]],
            categoryIds: [[], [Validators.required]],
            images: this.fb.array([])
        });
        this.categories$ = this.categoryService.getAll();
    }

    ngOnInit(): void {
        if (this.data.product) {
            this.productForm.patchValue({
                name: this.data.product.name,
                description: this.data.product.description,
                price: this.data.product.price,
                stock: this.data.product.stock,
                categoryIds: this.data.product.categories.map(c => c.id)
            });
            this.data.product.images.forEach(img => {
                this.addImage(img.url, img.primary);
            });
        } else {
            this.addImage('', true);
        }
    }

    get images() {
        return this.productForm.get('images') as FormArray;
    }

    addImage(url: string = '', primary: boolean = false) {
        this.images.push(this.fb.group({
            url: [url, Validators.required],
            primary: [primary]
        }));
    }

    removeImage(index: number) {
        this.images.removeAt(index);
    }

    onCancel() {
        this.dialogRef.close();
    }

    onSave() {
        if (this.productForm.valid) {
            this.dialogRef.close(this.productForm.value);
        }
    }
}
