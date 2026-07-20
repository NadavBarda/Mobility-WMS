import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ProductGridService } from '../product-grid/product-grid.service';
import { Product } from 'src/app/Interfaces/product';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-product-image-upload-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './product-image-upload-modal.component.html',
  styleUrls: ['./product-image-upload-modal.component.scss'],
})
export class ProductImageUploadModalComponent {
  private productGridService = inject(ProductGridService);
  public dialogRef = inject(MatDialogRef<ProductImageUploadModalComponent>);

  isUploading = false;
  uploadSuccess: boolean | null = null;
  errorMessage = '';

  constructor(@Inject(MAT_DIALOG_DATA) public product: Product) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    this.isUploading = true;
    this.uploadSuccess = null;
    this.errorMessage = '';

    this.productGridService
      .uploadProductImage(this.product.ProductId, file)
      .pipe(
        catchError((err) => {
          this.isUploading = false;
          this.uploadSuccess = false;
          this.errorMessage = err?.message || 'Failed to upload image. Please try again.';
          return of(null);
        })
      )
      .subscribe((res) => {
        if (res !== null) {
          this.isUploading = false;
          this.uploadSuccess = true;
          setTimeout(() => {
            this.dialogRef.close(true);
          }, 1500);
        }
      });
  }

  closeModal(): void {
    this.dialogRef.close(false);
  }
}
