import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { AllProducts, Product } from '@interfaces/SQL-morning-responses';
import { Product2 } from '@interfaces/all-products';

@Component({
  selector: 'app-add-item-popup',
  templateUrl: './add-item-popup.component.html',
  styleUrls: ['./add-item-popup.component.scss'],
  standalone: true,
  imports: [
    MatInputModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    CommonModule,
  ],
})
export class AddItemPopupComponent implements OnInit {
  ngOnInit(): void {
    this.addProductFormControl.valueChanges.subscribe((name) => this.filterProductQuery.next(name));
  }
  addProductFormControl = new FormControl('');

  @Input() sortedProducts: Product2[];
  @Output() readonly filterProductQuery = new EventEmitter<string>();
  @Output() readonly popupEvent = new EventEmitter<boolean>();
  @Output() readonly addProductEvent = new EventEmitter<Product2>();

  closePopup() {
    this.popupEvent.emit(false);
  }

  displayFnProduct(input: AllProducts): string {
    return input?.Product_Name || '';
  }

  openScannerForAddNewProductPopup(e: Event) {
    e.stopPropagation();
  }
}
