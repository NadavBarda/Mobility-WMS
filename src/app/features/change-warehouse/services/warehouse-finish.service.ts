import { inject, Injectable } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { WarehouseFinishData } from '../components/warehouse-finish/warehouse-finish-form/warehouse-finish-form.component';
import { translateDateForSQLServer } from '@utils/date_functions/SQL_ISO_adapter';
import { StoreService } from '@services/store.service';
import {
  CountSetting,
  MainTableItem,
  MoveStatus,
  ScanTableItem,
  SubTableItem,
  WarehousePayloadItem,
} from '@interfaces/warehouse-move';
import { NewWarehouseMoveLikutRow } from '@interfaces/SQL-morning-responses';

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

  buildPayLoad(warehouseFinishData: WarehouseFinishData) {
    const payload: WarehousePayloadItem[] = [
      this.createTaskBody(warehouseFinishData, CountSetting.New, MoveStatus.Ready),
      ...this.buildSubTableArray(),
      ...this.createScanTableArray(),
    ];
    return payload;
  }

  private createTaskBody(
    warehouseFinishData: WarehouseFinishData,
    count: CountSetting,
    moveStatus: MoveStatus
  ): MainTableItem {
    const { remarks, signature } = warehouseFinishData;
    const data = this.likutService.likutWarehouseMove.main;

    const formattedDate = translateDateForSQLServer(new Date()).toISOString();

    return {
      table: 'main',
      docType: data.DocType.num,
      moveCreatedDate: formattedDate,
      userId: this.storeService.AgentIdConnected,
      warehouseId: data.WarehouseID,
      status: moveStatus,
      printStatus: null,
      count,
      clientId: data.ClientId,
      remarks,
      signature,
    };
  }

  private buildSubTableArray() {
    const { rows, DocType } = this.likutService.likutWarehouseMove.main;
    return rows.map((likut) =>
      this.convertWarehouseMoveLikutRowToWarehouseRowItem(likut, DocType.num, 1)
    );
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

  private convertWarehouseMoveLikutRowToWarehouseRowItem(
    item: NewWarehouseMoveLikutRow,
    docType: number,
    count: 1 | -1
  ): SubTableItem {
    return {
      ItemStatus: '5',
      table: 'sub',
      MoveId: item.MoveId,
      LineNum: item.LineNum,
      MoveNum: item.MoveNum,
      DocType: docType,
      ProductId: item.ProductId,
      Extra1: item.Extra1,
      Extra2: item.Extra2,
      Reference: '',
      QTY: item.QTY,
      PackQTY: item.PackQTY,
      WarehouseFromID: item.WarehouseFromID,
      WarehouseToID: item.WarehouseToID,
      EiturFrom: item.EiturFrom,
      EiturTo: item.EiturTo,
      Count: count,
    };
  }
}
