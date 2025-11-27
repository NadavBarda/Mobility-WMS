import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { Observable } from 'rxjs';

// Define a generic type for your product
export type Product = any; // <-- Use your actual product interface here

@Component({
  selector: 'app-product-search-popup',
  templateUrl: './product-search-popup.component.html',
  styleUrls: ['./product-search-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductSearchPopupComponent {
  // --- INPUTS (Data from parent) ---

  /** The form control for the search input */
  @Input() control: FormControl;

  /** The observable stream of products to display in the autocomplete */
  @Input() productSearch$: Observable<Product[]>;

  /** The function to display the product name in the input after selection */
  @Input() displayFn: (product: Product) => string;

  // --- OUTPUTS (Events to parent) ---

  /** Emits when the popup should be closed */
  // eslint-disable-next-line @angular-eslint/no-output-native
  @Output() close = new EventEmitter<void>();

  /** Emits when a product is selected from the list */
  @Output() productSelected = new EventEmitter<MatAutocompleteSelectedEvent>();

  /** Emits when the scanner button is clicked */
  @Output() openScanner = new EventEmitter<MouseEvent>();
}
