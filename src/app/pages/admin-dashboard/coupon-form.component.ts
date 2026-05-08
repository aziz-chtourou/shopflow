import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-coupon-form',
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
        <div class="dialog-shell dialog-shell--coupon">
            <div class="dialog-hero">
                <div class="dialog-hero__icon dialog-hero__icon--coupon">
                    <mat-icon fontSet="material-symbols-outlined">confirmation_number</mat-icon>
                </div>
                <div>
                    <p class="dialog-kicker">Promotions</p>
                    <h2 mat-dialog-title>Create Coupon</h2>
                    <p class="dialog-subtitle">Launch a polished discount code in a few seconds.</p>
                </div>
            </div>

            <mat-dialog-content>
                <form [formGroup]="couponForm" class="dialog-form" (ngSubmit)="onSave()" id="coupon-form">
                    <mat-form-field appearance="outline" class="dialog-field">
                        <mat-label>Coupon Code</mat-label>
                        <input matInput formControlName="code" placeholder="e.g. SUMMER20">
                    </mat-form-field>

                    <div class="dialog-grid dialog-grid--2">
                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Type</mat-label>
                            <mat-select formControlName="type">
                                <mat-option value="PERCENT">Percentage (%)</mat-option>
                                <mat-option value="FIXED">Fixed Amount ($)</mat-option>
                            </mat-select>
                        </mat-form-field>

                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Value</mat-label>
                            <input matInput type="number" formControlName="value" placeholder="0">
                        </mat-form-field>
                    </div>

                    <div class="dialog-grid dialog-grid--2">
                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Expiration Date</mat-label>
                            <input matInput type="date" formControlName="expirationDate">
                        </mat-form-field>
                        <mat-form-field appearance="outline" class="dialog-field">
                            <mat-label>Max Usages</mat-label>
                            <input matInput type="number" formControlName="maxUsages" placeholder="e.g. 100">
                        </mat-form-field>
                    </div>
                </form>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button type="button" class="dialog-btn dialog-btn--ghost" (click)="onCancel()">Cancel</button>
                <button mat-raised-button color="primary" type="submit" form="coupon-form" [disabled]="couponForm.invalid" class="dialog-btn dialog-btn--primary">Create Coupon</button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
        :host { display: block; }
        .dialog-shell { padding: 24px; background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%); }
        .dialog-hero { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 18px; }
        .dialog-hero__icon { width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; background: linear-gradient(135deg, #7c3aed, #5b21b6); color: #fff; box-shadow: 0 10px 24px rgba(124, 58, 237, 0.25); flex: 0 0 auto; }
        .dialog-hero__icon--coupon { background: linear-gradient(135deg, #7c3aed, #5b21b6); }
        .dialog-kicker { margin: 0 0 4px; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: #6b7280; font-weight: 700; }
        .dialog-subtitle { margin: 6px 0 0; color: #6b7280; line-height: 1.45; }
        h2[mat-dialog-title] { margin: 0; padding: 0; font-size: 1.4rem; line-height: 1.2; color: #0f172a; }
        mat-dialog-content { padding: 0; overflow: visible; }
        .dialog-form { display: grid; gap: 14px; padding: 4px 0 8px; }
        .dialog-grid { display: grid; gap: 14px; }
        .dialog-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .dialog-field { width: 100%; }
        mat-dialog-actions { padding: 18px 0 0; margin: 0; }
        .dialog-btn { min-height: 44px; border-radius: 14px; font-weight: 700; }
        .dialog-btn--ghost { color: #334155; }
        .dialog-btn--primary { box-shadow: 0 14px 26px rgba(124, 58, 237, 0.22); }
        @media (max-width: 640px) {
            .dialog-grid--2 { grid-template-columns: 1fr; }
        }
    `]
})
export class CouponFormComponent implements OnInit {
    couponForm: FormGroup;

    constructor(
        private fb: FormBuilder,
        public dialogRef: MatDialogRef<CouponFormComponent>
    ) {
        this.couponForm = this.fb.group({
            code: ['', [Validators.required]],
            type: ['PERCENT', [Validators.required]],
            value: [0, [Validators.required, Validators.min(0)]],
            expirationDate: ['', [Validators.required]],
            maxUsages: [100, [Validators.required, Validators.min(1)]],
            active: [true]
        });
    }

    ngOnInit(): void { }

    onCancel() {
        this.dialogRef.close();
    }

    onSave() {
        if (this.couponForm.valid) {
            const val = this.couponForm.value;
            // Convert YYYY-MM-DD to ISO LocalDateTime format (YYYY-MM-DDTHH:mm:ss)
            if (val.expirationDate) {
                val.expirationDate = `${val.expirationDate}T23:59:59`;
            }
            this.dialogRef.close(val);
        }
    }
}
