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
export type ProductItem = any;
interface PopupData {
  product: ProductItem;
  isPencil: boolean;
}

@Component({
  selector: 'app-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrls: ['./product-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListItemComponent implements OnInit {
  // --- INPUTS ---
  @Input() product: ProductItem;
  @Input() text: ProductListItemText;
  @Input() isMobile: boolean = false;

  // --- OUTPUTS ---
  @Output() readonly openPopup = new EventEmitter<PopupData>();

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
  scanTotals$: Observable<{ packQty: number; qty: number }>;

  ngOnInit(): void {
    this.scanTotals$ = this.likutScanService.productScanMap$.pipe(
      map((scanMap) => {
        const scans = scanMap[this.product.likut.ProductId] || [];
        console.log(scans);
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

  handleOpenPopup(product: ProductItem, isPencil: boolean = false) {
    this.openPopup.emit({ product, isPencil });
  }
}
