import { inject, Injectable } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { WarehouseFinishData } from '../components/warehouse-finish/warehouse-finish-form/warehouse-finish-form.component';
import { translateDateForSQLServer } from '@utils/date_functions/SQL_ISO_adapter';
import { StoreService } from '@services/store.service';
import { MainTableItem, ScanTableItem, WarehousePayloadItem } from '@interfaces/warehouse-move';

@Injectable()
export class WarehouseFinishService {
  private likutScanService = inject(LikutScanService);
  private likutService = inject(LikutService);
  private storeService = inject(StoreService);

  public totalQuantities: number;
  public totalPacks: number;
  public totalProducts: number;

  constructor() {
    const scannedTotals = this.likutScanService.likutBarcodeScans$.value.reduce(
      (totals, item) => {
        totals.qty += +(item.qty || 0);
        totals.packs += +(item.packQty || 0);
        return totals;
      },
      { qty: 0, packs: 0 }
    );
    const staticTotals = this.likutService.likutWarehouseMove.main.rows.reduce(
      (totals, item) => {
        totals.qty += item.QTY;
        totals.packs += item.PackQTY;
        return totals;
      },
      { qty: 0, packs: 0 }
    );
    this.totalQuantities = scannedTotals.qty + staticTotals.qty;
    this.totalPacks = scannedTotals.packs + staticTotals.packs;
    this.totalProducts = this.likutService.likutWarehouseMove.main.rows.length;
  }

  buildPayLoad({ name, remarks, signature }: WarehouseFinishData) {
    const { rows } = this.likutService.likutWarehouseMove.main;
    const payload: WarehousePayloadItem[] = [
      this.createTaskBody({ name, remarks, signature }),
      ...rows.map((likut) => ({
        table: 'sub' as const,
        ...likut,
        ItemStatus: '5' as const,
      })),
      ...this.createScanTableArray(),
    ];
    return payload;
  }

  private createTaskBody({ remarks, signature }: WarehouseFinishData): MainTableItem {
    const data = this.likutService.likutWarehouseMove.main;

    const formattedDate = translateDateForSQLServer(new Date()).toISOString();

    return {
      table: 'main',
      docType: data.DocType.num,
      moveCreatedDate: formattedDate,
      userId: this.storeService.AgentIdConnected,
      warehouseId: data.WarehouseID,
      status: 2,
      printStatus: null,
      count: 1,
      clientId: data.ClientId,
      remarks,
      signature,
    };
  }

  private createScanTableArray() {
    const scans = this.likutScanService.likutBarcodeScans$.value;
    const scanTable: ScanTableItem[] = scans.map((scan) => {
      const {
        productId,
        qty,
        packQty,
        tokef,
        packageSug,
        packId,
        rowId,
        eitur,
        teudanum,
        scanNum,
        timestamp,
        originalBarcode,
        source,
      } = scan;

      return {
        table: 'scans',
        DocId: teudanum,
        PackageSug: packageSug,
        ProductId: productId,
        RowId: String(rowId),
        Tokef: tokef,
        PackQTY: packQty,
        QTY: qty,
        ScanNum: scanNum,
        ScanTime: translateDateForSQLServer(new Date(timestamp)),
        PackID: packId,
        TeudaNum: teudanum,
        TeudaType: 1,
        Eitur: eitur,
        Source: source,
        OriginalBarcode: originalBarcode,
      };
    });
    return scanTable;
  }
}
