import { Injectable, inject } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';

@Injectable() // Provided at the component level
export class WarehouseFinishService {
  private _likutScanService = inject(LikutScanService);
  private _likutService = inject(LikutService);

  public totalQuantities: number;
  public totalPacks: number;
  public totalProducts: number;

  constructor() {
    const scannedTotals = this._likutScanService.likutBarcodeScans$.value.reduce(
      (totals, item) => {
        totals.qty += +(item.qty || 0);
        totals.packs += +(item.packQty || 0);
        return totals;
      },
      { qty: 0, packs: 0 }
    );
    const staticTotals = this._likutService.likutWarehouseMove.main.rows.reduce(
      (totals, item) => {
        totals.qty += item.QTY;
        totals.packs += item.PackQTY;
        return totals;
      },
      { qty: 0, packs: 0 }
    );
    this.totalQuantities = scannedTotals.qty + staticTotals.qty;
    this.totalPacks = scannedTotals.packs + staticTotals.packs;
    this.totalProducts = this._likutService.likutWarehouseMove.main.rows.length;
  }

  setWarehouseOrigin() {
    this._likutService.likutWarehouseMove.main.rows.forEach(
      (row) => (row.WarehouseFromID = this._likutService.likutWarehouseMove.main.WarehouseID)
    );
  }

  print() {
    console.log(this._likutService.likutWarehouseMove.main);
    console.log(this._likutService.likutWarehouseMove.main.rows);
    console.log(this._likutScanService.likutBarcodeScans$.value);
  }
}
