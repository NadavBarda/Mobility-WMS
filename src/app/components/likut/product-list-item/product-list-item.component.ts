import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  HostBinding,
  inject,
  OnInit,
} from '@angular/core';
import { LikutScanService } from '@services/likut-scan.service';
import { map, Observable, startWith } from 'rxjs'; // Import Observable & map

// --- Helper Interfaces ---
export interface ProductListItemText {
  ordered: string;
}

// Ideally, define a real interface for your product instead of 'any'
export type LikutProduct = any;

@Component({
  selector: 'app-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrls: ['./product-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListItemComponent implements OnInit {
  // --- INPUTS ---
  @Input() product: LikutProduct;
  @Input() text: ProductListItemText;
  @Input() isMobile: boolean = false;

  // --- OUTPUTS ---
  @Output() readonly openPopup = new EventEmitter<LikutProduct>();

  // --- HOST BINDINGS ---
  @HostBinding('class.order-product__item') readonly baseClass = true;
  @HostBinding('class.order-product__item-opened') get isOpened() {
    return this.product.opened;
  }
  @HostBinding('class.order-product__item-matches-search') get matchesSearch() {
    return this.product.matchesSearch;
  }
  @HostBinding('class.order-product__item-with-quantities') get hasQuantities() {
    return this.product.truckTask?.PODQuantity || this.product.truckTask?.PODPackQTY;
  }

  private likutScanService = inject(LikutScanService);

  // Define an observable that will hold our calculated totals
  // It will emit an object: { packQty: number, qty: number }
  scanTotals$: Observable<{ packQty: number; qty: number }>;

  ngOnInit(): void {
    // Create a derived observable specifically for THIS product.
    // It will automatically update whenever the main map changes.
    this.scanTotals$ = this.likutScanService.productScanMap$.pipe(
      map((scanMap) => {
        // 1. Get scans for this specific product safely (default to empty array)
        const scans = scanMap[this.product.likut.ProductId] || [];

        // 2. Calculate totals
        const [totalPacks, totalQty] = scans.reduce(
          ([packs, qty], currentScan) => [packs + currentScan.packQty, qty + currentScan.qty],
          [0, 0]
        );

        // 3. Return the result object
        return { packQty: totalPacks, qty: totalQty };
      }),
      startWith({ packQty: 0, qty: 0 })
    );
  }
}
