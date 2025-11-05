import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  HostBinding,
} from '@angular/core';

// --- Helper Interfaces (Good Practice) ---
export interface ProductListItemText {
  teudaNum: string;
  ordered: string;
}

export type LikutProduct = any;

@Component({
  selector: 'app-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrls: ['./product-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListItemComponent {
  // --- INPUTS ---

  @Input() product: LikutProduct;
  @Input() text: ProductListItemText;
  @Input() isMobile: boolean = false;

  // --- OUTPUTS ---

  /** Emits the product when the image is clicked */
  @Output() readonly openPopup = new EventEmitter<LikutProduct>();

  // --- HOST BINDINGS ---
  // These apply classes to the component's root element <app-product-list-item>

  @HostBinding('class.order-product__item')
  readonly baseClass = true; // Always apply the base class

  @HostBinding('class.order-product__item-opened')
  get isOpened() {
    return this.product.opened;
  }

  @HostBinding('class.order-product__item-matches-search')
  get matchesSearch() {
    return this.product.matchesSearch;
  }

  @HostBinding('class.order-product__item-with-quantities')
  get hasQuantities() {
    return this.product.truckTask?.PODQuantity || this.product.truckTask?.PODPackQTY;
  }
}
