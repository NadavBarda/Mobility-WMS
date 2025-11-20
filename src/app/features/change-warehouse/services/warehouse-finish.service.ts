import { inject, Injectable } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { WarehouseFinishData } from '@interfaces/warehouse-move';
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

const ITEM_STATUS_READY = '5';

@Injectable()
export class WarehouseFinishService {
  private likutScanService = inject(LikutScanService);
  private likutService = inject(LikutService);
  private storeService = inject(StoreService);

  // -- Public Getters (Always Fresh Data) --

  public get totalQuantities(): number {
    return this.scannedTotals.qty + this.staticTotals.qty;
  }

  public get totalPacks(): number {
    return this.scannedTotals.packs + this.staticTotals.packs;
  }

  public get totalProducts(): number {
    return this.likutService.likutWarehouseMove.main.rows.length;
  }

  // -- Internal Helpers for Calculation --

  private get scannedTotals() {
    return this.likutScanService.likutBarcodeScans$.value.reduce(
      (totals, item) => {
        totals.qty += +(item.qty || 0);
        totals.packs += +(item.packQty || 0);
        return totals;
      },
      { qty: 0, packs: 0 }
    );
  }

  private get staticTotals() {
    return this.likutService.likutWarehouseMove.main.rows.reduce(
      (totals, item) => {
        totals.qty += item.QTY;
        totals.packs += item.PackQTY;
        return totals;
      },
      { qty: 0, packs: 0 }
    );
  }

  // -- Payload Building --

  buildPayLoad(warehouseFinishData: WarehouseFinishData): WarehousePayloadItem[] {
    return [
      this.createTaskBody(warehouseFinishData, CountSetting.New, MoveStatus.Ready),
      ...this.buildSubTableArray(),
      ...this.createScanTableArray(),
    ];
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
      moveNum: data.MoveNum,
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

  private buildSubTableArray(): SubTableItem[] {
    const { rows, DocType } = this.likutService.likutWarehouseMove.main;
    return rows.map((likut) =>
      this.convertWarehouseMoveLikutRowToWarehouseRowItem(likut, DocType.num, 1)
    );
  }

  private createScanTableArray(): ScanTableItem[] {
    const scans = this.likutScanService.likutBarcodeScans$.value;

    return scans.map((scan) => ({
      table: 'scans',
      DocId: scan.teudanum,
      PackageSug: scan.packageSug,
      ProductId: scan.productId,
      RowId: String(scan.rowId),
      Tokef: scan.tokef,
      PackQTY: scan.packQty,
      QTY: scan.qty,
      ScanNum: scan.scanNum,
      ScanTime: translateDateForSQLServer(new Date(scan.timestamp)),
      PackID: scan.packId,
      TeudaNum: scan.teudanum,
      TeudaType: 1,
      Eitur: scan.eitur,
      Source: scan.source,
      OriginalBarcode: scan.originalBarcode,
    }));
  }

  private convertWarehouseMoveLikutRowToWarehouseRowItem(
    item: NewWarehouseMoveLikutRow,
    docType: number,
    count: 1 | -1
  ): SubTableItem {
    return {
      ItemStatus: ITEM_STATUS_READY,
      table: 'sub',
      MoveId: item.MoveId,
      LineNum: item.LineNum,
      MoveNum: this.likutService.likutWarehouseMove.main.MoveNum,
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
