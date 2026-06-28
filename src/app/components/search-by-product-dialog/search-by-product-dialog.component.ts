import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ProductsService } from '@services/products.service';
import { AllProductsLikut } from '@interfaces/SQL-morning-responses';

@Component({
  selector: 'app-search-by-product-dialog',
  templateUrl: './search-by-product-dialog.component.html',
  styleUrls: ['./search-by-product-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatButtonModule,
  ],
})
export class SearchByProductDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<SearchByProductDialogComponent>);
  private productsService = inject(ProductsService);
  private fb = inject(FormBuilder);

  public products: AllProductsLikut[] = [];
  public filteredProducts$!: Observable<AllProductsLikut[]>;
  public loading = false;

  form = this.fb.group({
    product: [null as AllProductsLikut | null, Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
  });

  async ngOnInit() {
    this.loading = true;
    try {
      this.products = await this.productsService.getProductsWithoutAgent('likut');
    } catch (e) {
      console.error('Failed to load products for search', e);
    } finally {
      this.loading = false;
    }

    this.filteredProducts$ = this.form.controls.product.valueChanges.pipe(
      startWith(''),
      map((value) => {
        const str = typeof value === 'string' ? value : value?.Product_Name || '';
        return str ? this._filter(str) : this.products.slice(0, 100); // Limit initial slice for performance
      })
    );
  }

  private _filter(value: string): AllProductsLikut[] {
    const filterValue = value.toLowerCase();
    return this.products.filter(
      (product) =>
        product.ProductId.toLowerCase().includes(filterValue) ||
        product.Product_Name.toLowerCase().includes(filterValue)
    );
  }

  displayProduct(product: AllProductsLikut | null): string {
    return product ? `${product.ProductId} - ${product.Product_Name}` : '';
  }

  submit() {
    if (this.form.invalid) return;
    const val = this.form.value;
    this.dialogRef.close({
      ProductId: val.product?.ProductId,
      start: val.startDate,
      end: val.endDate,
    });
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
