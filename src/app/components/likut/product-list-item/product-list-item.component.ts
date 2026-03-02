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
import { WarehouseItem } from '@interfaces/SQL-morning-responses';
import { LikutScanService } from '@services/likut-scan.service';
import { map, Observable, of } from 'rxjs'; // Import Observable & map
export interface ProductListItemText {
  ordered: string;
  lukat: string;
}

interface PopupData {
  product: WarehouseItem;
  isPencil: boolean;
}

@Component({
  selector: 'app-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrls: ['./product-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListItemComponent implements OnChanges {
  @Input() product: WarehouseItem;

  @Input() isOldTask: boolean = true;

  @Output() readonly openPopup = new EventEmitter<PopupData>();

  @HostBinding('class.order-product__item') readonly baseClass = true;
  @HostBinding('class.order-product__item-opened') get isOpened() {
    return this.product.opened;
  }

  private likutScanService = inject(LikutScanService);
  scanTotals$: Observable<{ packQty: number; qty: number }> = of({ packQty: 0, qty: 0 });

  ngOnChanges(): void {
    console.log(this.product);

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

  handleOpenPopup(product: WarehouseItem, isPencil: boolean = false) {
    this.openPopup.emit({ product, isPencil });
  }
}
