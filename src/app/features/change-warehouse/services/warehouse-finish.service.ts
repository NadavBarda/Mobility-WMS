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
import { BehaviorSubject, lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

const ITEM_STATUS_READY = '5';

@Injectable()
export class WarehouseFinishService {
  private http = inject(HttpClient);
  private likutService = inject(LikutService);
  private storeService = inject(StoreService);
  private likutScanService = inject(LikutScanService);

  // 1. Define the state
  private _isSendingData$ = new BehaviorSubject<boolean>(false);

  // 2. Expose as public Observable for the Component
  public isSendingData$ = this._isSendingData$.asObservable();

  public async sendData(warehouseFinishData: WarehouseFinishData) {
    // 3. Prevent double-clicks: If already loading, do nothing
    if (this._isSendingData$.value) {
      return undefined;
    }

    try {
      // 4. Start Loading
      this._isSendingData$.next(true);

      const payload = this.buildPayLoad(warehouseFinishData);

      const baseUrl = this.storeService.CustomerInformation.CustServer;
      const path = 'mobil/likut/finish-task-as-wmove-new-task';
      const url = `${baseUrl}/${path}`;

      return await lastValueFrom(this.http.post(url, payload, { responseType: 'text' }));
    } finally {
      this._isSendingData$.next(false);
    }
  }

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

  public buildPayLoad(warehouseFinishData: WarehouseFinishData): WarehousePayloadItem[] {
    return [
      this.createTaskBody(warehouseFinishData, CountSetting.Origin, MoveStatus.Ready),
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
      MoveNum: data.MoveNum,
      DocType: data.DocType.num,
      MoveCreateDate: formattedDate,
      UserId: this.storeService.AgentIdConnected,
      WarehouseID: data.WarehouseID,
      Status: moveStatus,
      PrintStatus: null,
      Count: count,
      ClientId: data.ClientId,
      Remarks: remarks,
      Signature: signature,
    };
  }

  private buildSubTableArray(): SubTableItem[] {
    const { rows, DocType } = this.likutService.likutWarehouseMove.main;
    return rows.map((likut) =>
      this.convertWarehouseMoveLikutRowToWarehouseRowItem(likut, DocType.num, -1)
    );
  }

  private createScanTableArray(): ScanTableItem[] {
    const scans = this.likutScanService.likutBarcodeScans$.value;

    console.log(scans[0]);

    return scans.map((scan) => ({
      table: 'scans',
      DocId: this.likutService.likutWarehouseMove.main.MoveNum,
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
    const scans = this.likutScanService.likutBarcodeScans$.value;
    const matchingScans = scans.filter((scan) => scan.productId === item.ProductId);

    const scannedQty = matchingScans.reduce((acc, scan) => acc + scan.qty, 0);
    const scannedPackQty = matchingScans.reduce((acc, scan) => acc + scan.packQty, 0);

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
      QTY: item.QTY + scannedQty,
      PackQTY: item.PackQTY + scannedPackQty,
      WarehouseFromID: item.WarehouseFromID,
      WarehouseToID: item.WarehouseToID,
      EiturFrom: item.EiturFrom,
      EiturTo: item.EiturTo,
      Count: count,
    };
  }

  public resetMoveState(): void {
    this.likutScanService.resetMoveState();
  }
}
