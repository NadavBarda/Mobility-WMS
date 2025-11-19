import { inject, Injectable } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { WarehouseFinishData } from '../components/warehouse-finish/warehouse-finish-form/warehouse-finish-form.component';
import { translateDateForSQLServer } from '@utils/date_functions/SQL_ISO_adapter';
import { StoreService } from '@services/store.service';
import { NewWarehouseMoveLikutRow } from '@interfaces/SQL-morning-responses';

interface MainTable {
  table: 'main';
  docType: number;
  moveCreatedDate: string;
  userId: string;
  warehouseId: string;
  status: number;
  printStatus: any;
  count: 1 | -1;
  clientId: string;
  signature?: string;
  remarks?: string;
}

export interface SubTable extends NewWarehouseMoveLikutRow {
  table: 'sub';
  ItemStatus: '5';
}

type WarehousePayloadItem = MainTable | SubTable;

@Injectable() // Provided at the component level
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

  setWarehouseOrigin() {
    this.likutService.likutWarehouseMove.main.rows.forEach(
      (row) => (row.WarehouseFromID = this.likutService.likutWarehouseMove.main.WarehouseID)
    );
  }

  print() {
    console.log(this.likutService.likutWarehouseMove.main);
    console.log(this.likutService.likutWarehouseMove.main.rows);
    console.log(this.likutScanService.likutBarcodeScans$.value);
  }

  buildPayLoad({ name, remarks, signature }: WarehouseFinishData) {
    const { rows } = this.likutService.likutWarehouseMove.main;

    const payload: WarehousePayloadItem[] = [
      this.createTaskBody({ name, remarks, signature }),
      ...rows.map((likut) => ({
        table: 'sub' as const, // 'as const' locks the type to the specific string 'sub'
        ...likut,
        ItemStatus: '5' as const, // 'as const' locks this to '5' (not string)
      })),
    ];

    console.log(payload);
    return payload;
  }

  private createTaskBody({ remarks, signature }: WarehouseFinishData): MainTable {
    const data = this.likutService.likutWarehouseMove.main;

    console.log(data);

    // mybe need to be formed diffrent way
    const formattedDate = translateDateForSQLServer(new Date()).toISOString();
    // userName
    // console.log(this.storeService.UserNameConnected);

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
    const scans = this.likutBarcodeScans$.value;
    const scanTable = scans.map((scan): T => {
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
        DocId: teudanum,
        PackageSug: packageSug,
        ProductId: productId,
        RowId: String(rowId),
        Tokef: tokef,
        PackQTY: packQty,
        QTY: qty,
        ScanNum: scanNum,
        ScanTime: translateDateForSQLServer(new Date(timestamp)),
        table: 'scans',
        PackID: packId,
        TeudaNum: teudanum,
        TeudaType: 1, // garbage value, unimportant for now
        Eitur: eitur,
        Source: source,
        OriginalBarcode: originalBarcode,
      } as T;
    });
  }
}
