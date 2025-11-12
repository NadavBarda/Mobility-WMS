import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  HostBinding,
  inject,
  OnChanges,
} from '@angular/core';
import { LikutScanService } from '@services/likut-scan.service';
import { map, Observable, of, startWith } from 'rxjs'; // Import Observable & map
export interface ProductListItemText {
  ordered: string;
}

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
export class ProductListItemComponent implements OnChanges {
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
  scanTotals$: Observable<{ packQty: number; qty: number }> = of({ packQty: 0, qty: 0 });

  ngOnChanges(): void {
    this.scanTotals$ = this.likutScanService.productScanMap$.pipe(
      map((scanMap) => {
        const scans = scanMap[this.product.likut.ProductId] || [];
        const [totalPacks, totalQty] = scans.reduce(
          ([packs, qty], currentScan) => [packs + currentScan.packQty, qty + currentScan.qty],
          [0, 0]
        );
        return { packQty: totalPacks, qty: totalQty };
      })
    );
  }

  handleOpenPopup(product: ProductItem, isPencil: boolean = false) {
    this.openPopup.emit({ product, isPencil });
  }
}
