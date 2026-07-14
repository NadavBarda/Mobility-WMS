import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpService } from '../../../shared/services/http.service';
import { StoreService } from '@services/store.service';
import { Product } from 'src/app/Interfaces/product';
import { ProductImageUploadModalComponent } from '../product-image-upload-modal/product-image-upload-modal.component';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { compress, decompress } from 'lz-string';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { SideBarComponent } from 'src/app/shared/components/side-bar/side-bar.component';
import { MenuButtonComponent } from 'src/app/components/menu-button/menu-button.component';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ScrollingModule,
    SideBarComponent,
    MenuButtonComponent,
    ProductCardComponent,
  ],
  templateUrl: './product-grid.component.html',
  styleUrls: ['./product-grid.component.scss'],
})
export class ProductGridComponent implements OnInit {
  private httpService = inject(HttpService);
  private storeService = inject(StoreService);
  private dialog = inject(MatDialog);

  products: Product[] = [];
  productRows: Product[][] = [];
  isLoading = true;
  imageDomain = '';
  columnsCount = 5;
  searchTerm = '';

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.updateColumnsCount();
  }

  ngOnInit(): void {
    this.imageDomain = this.storeService.CustomerInformation?.CustImageDomain || '';
    this.updateColumnsCount();
    this.fetchProducts();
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

    if (newCount !== this.columnsCount) {
      this.columnsCount = newCount;
      if (this.products.length) {
        this.chunkProducts();
      }
    }
  }

  fetchProducts(): void {
    this.isLoading = true;

    // 1. Try StoreService memory cache
    if (this.storeService.AllProductsFromLocalStorage?.length) {
      this.products = this.storeService.AllProductsFromLocalStorage;
      this.chunkProducts();
      this.isLoading = false;
      return;
    }

    // 2. Try LocalStorage cache
    const stored = localStorage.getItem('AllProducts');
    if (stored) {
      try {
        const decompressed = decompress(stored);
        if (decompressed) {
          const parsed = JSON.parse(decompressed);
          if (parsed?.length) {
            this.products = parsed;
            this.storeService.AllProductsFromLocalStorage = parsed;
            this.chunkProducts();
            this.isLoading = false;
            return;
          }
        }
      } catch (e) {
        console.error('Error parsing cached AllProducts:', e);
      }
    }

    // 3. Fallback to API call using HttpService
    const agentId = this.storeService.AgentIdConnected || '';
    this.httpService
      .get<any>(`mobil/user/allproducts/${agentId}`)
      .pipe(
        catchError((err) => {
          console.error('Error fetching products:', err);
          this.isLoading = false;
          return of({ recordset: [] });
        })
      )
      .subscribe((res) => {
        this.isLoading = false;
        let fetchedProducts: Product[] = [];
        if (res && res.recordset) {
          fetchedProducts = res.recordset;
        } else if (Array.isArray(res)) {
          fetchedProducts = res;
        }

        if (fetchedProducts.length) {
          this.products = fetchedProducts;
          this.storeService.AllProductsFromLocalStorage = fetchedProducts;
          localStorage.setItem('AllProducts', compress(JSON.stringify(fetchedProducts)));
          this.chunkProducts();
        }
      });
  }

  chunkProducts(): void {
    let filtered = this.products;
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = this.products.filter(
        (p) =>
          p.ProductId.toLowerCase().includes(term) ||
          (p.Product_Name && p.Product_Name.toLowerCase().includes(term))
      );
    }

    const chunkSize = this.columnsCount;
    const rows: Product[][] = [];
    for (let i = 0; i < filtered.length; i += chunkSize) {
      rows.push(filtered.slice(i, i + chunkSize));
    }
    this.productRows = rows;
  }

  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.chunkProducts();
  }

  get filteredProductsCount(): number {
    if (!this.searchTerm.trim()) {
      return this.products.length;
    }
    const term = this.searchTerm.toLowerCase().trim();
    return this.products.filter(
      (p) =>
        p.ProductId.toLowerCase().includes(term) ||
        (p.Product_Name && p.Product_Name.toLowerCase().includes(term))
    ).length;
  }

  trackByRowIndex(index: number, row: Product[]): string {
    return index.toString();
  }

  getProductImageUrl(product: Product): string {
    const lookup = this.storeService.CustomerInformation?.ImageFilenameLookup;
    let filename = '';

    switch (lookup) {
      case '0':
      case undefined:
      case null:
        filename = product.ItemPicName;
        break;
      case '1':
        filename = product.ProductId;
        break;
      case '2':
        filename = product.ItemBarcode;
        break;
      default:
        filename = product.ItemPicName;
    }

    if (!filename) {
      return 'assets/images/placeholder.png';
    }

    if (filename.includes('/') || filename.includes('http')) {
      return filename;
    }

    return `${this.imageDomain}/${encodeURI(filename)}.jpg`;
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/placeholder.png';
  }

  openUploadModal(product: Product): void {
    const dialogRef = this.dialog.open(ProductImageUploadModalComponent, {
      width: '450px',
      data: product,
      panelClass: 'custom-dialog-container',
    });

    dialogRef.afterClosed().subscribe((uploaded) => {
      if (uploaded) {
        this.fetchProducts();
      }
    });
  }

  trackByProductId(index: number, product: Product): string {
    return product.ProductId;
  }
}
