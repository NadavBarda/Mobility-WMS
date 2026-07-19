import { Component, OnInit, inject, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Product } from 'src/app/Interfaces/product';
import { ProductImageUploadModalComponent } from '../product-image-upload-modal/product-image-upload-modal.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Router } from '@angular/router';
import { ProductCardComponent } from '../product-card/product-card.component';
import { ProductGridService, ProductGridViewModel } from './product-grid.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [CommonModule, MatDialogModule, ScrollingModule, ProductCardComponent],
  templateUrl: './product-grid.component.html',
  styleUrls: ['./product-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGridComponent implements OnInit {
  public productGridService = inject(ProductGridService);
  public vm$: Observable<ProductGridViewModel> = this.productGridService.vm$;
  private dialog = inject(MatDialog);
  private router = inject(Router);

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.updateColumnsCount();
  }

  ngOnInit(): void {
    this.updateColumnsCount();
    this.productGridService.fetchProducts();
  }

  goToHome(): void {
    this.router.navigate(['/home']);
  }

  updateColumnsCount(): void {
    const width = window.innerWidth;
    let newCount = 5;
    if (width < 600) {
      newCount = 2;
    } else if (width < 1024) {
      newCount = 3;
    } else {
      newCount = 5;
    }
    this.productGridService.updateColumnsCount(newCount);
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value;
    this.productGridService.updateSearchTerm(term);
  }

  trackByRowIndex(index: number, row: Product[]): string {
    return index.toString();
  }

  trackByProductId(index: number, product: Product): string {
    return product.ProductId;
  }

  openUploadModal(product: Product): void {
    const dialogRef = this.dialog.open(ProductImageUploadModalComponent, {
      width: '450px',
      data: product,
      panelClass: 'custom-dialog-container',
    });

    dialogRef.afterClosed().subscribe((uploaded) => {
      if (uploaded) {
        this.productGridService.fetchProducts();
      }
    });
  }
}
