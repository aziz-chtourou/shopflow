import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { ProductCategory } from '../../models/product.model';
import { CategoryService } from '../../services/category.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-category-form',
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
        <div class="dialog-shell dialog-shell--category">
            <div class="dialog-hero">
                <div class="dialog-hero__icon">
                    <mat-icon fontSet="material-symbols-outlined">category</mat-icon>
                </div>
                <div>
                    <p class="dialog-kicker">Catalog management</p>
                    <h2 mat-dialog-title>Create Category</h2>
                    <p class="dialog-subtitle">Organize products with a clean category structure.</p>
                </div>
            </div>

            <mat-dialog-content>
                <form [formGroup]="categoryForm" class="dialog-form" (ngSubmit)="onSave()" id="category-form">
                    <mat-form-field appearance="outline" class="dialog-field">
                        <mat-label>Category Name</mat-label>
                        <input matInput formControlName="name" placeholder="Enter category name">
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="dialog-field">
                        <mat-label>Description</mat-label>
                        <textarea matInput formControlName="description" rows="4" placeholder="Add a short description"></textarea>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="dialog-field">
                        <mat-label>Parent Category</mat-label>
                        <mat-select formControlName="parentId">
                            <mat-option [value]="null">No parent</mat-option>
                            <mat-option *ngFor="let cat of categories$ | async" [value]="cat.id">
                                {{ cat.name }}
                            </mat-option>
                        </mat-select>
                    </mat-form-field>
                </form>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button type="button" class="dialog-btn dialog-btn--ghost" (click)="onCancel()">Cancel</button>
                <button mat-raised-button color="primary" type="submit" form="category-form" [disabled]="categoryForm.invalid" class="dialog-btn dialog-btn--primary">Save Category</button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
        :host { display: block; }
        .dialog-shell { padding: 24px; background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%); }
        .dialog-hero { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 18px; }
        .dialog-hero__icon { width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #fff; box-shadow: 0 10px 24px rgba(37, 99, 235, 0.25); flex: 0 0 auto; }
        .dialog-kicker { margin: 0 0 4px; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: #6b7280; font-weight: 700; }
        .dialog-subtitle { margin: 6px 0 0; color: #6b7280; line-height: 1.45; }
        h2[mat-dialog-title] { margin: 0; padding: 0; font-size: 1.4rem; line-height: 1.2; color: #0f172a; }
        mat-dialog-content { padding: 0; overflow: visible; }
        .dialog-form { display: grid; gap: 14px; padding: 4px 0 8px; }
        .dialog-field { width: 100%; }
        mat-dialog-actions { padding: 18px 0 0; margin: 0; }
        .dialog-btn { min-height: 44px; border-radius: 14px; font-weight: 700; }
        .dialog-btn--ghost { color: #334155; }
        .dialog-btn--primary { box-shadow: 0 14px 26px rgba(37, 99, 235, 0.22); }
    `]
})
export class CategoryFormComponent implements OnInit {
    categoryForm: FormGroup;
    categories$: Observable<ProductCategory[]>;

    constructor(
        private fb: FormBuilder,
        private categoryService: CategoryService,
        public dialogRef: MatDialogRef<CategoryFormComponent>
    ) {
        this.categoryForm = this.fb.group({
            name: ['', [Validators.required]],
            description: [''],
            parentId: [null]
        });
        this.categories$ = this.categoryService.getAll();
    }

    ngOnInit(): void { }

    onCancel() {
        this.dialogRef.close();
    }

    onSave() {
        if (this.categoryForm.valid) {
            this.dialogRef.close(this.categoryForm.value);
        }
    }
}
