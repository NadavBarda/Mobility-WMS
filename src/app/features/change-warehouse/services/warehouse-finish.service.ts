import { Injectable, inject } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { WarehouseFinishData } from '../components/warehouse-finish/warehouse-finish-form/warehouse-finish-form.component';
import { translateDateForSQLServer } from '@utils/date_functions/SQL_ISO_adapter';
import { StoreService } from '@services/store.service';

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
    const data = this.likutService.likutWarehouseMove.main;

    const teudotArray = Object.values(data.rows);

    const body = teudotArray.map((likut) => ({
      table: 'sub',
      ...likut,
      ItemStatus: '5',
    }));

    const taskBody = this.createTaskBody({ name, remarks, signature });
  }

  private createTaskBody({ name, remarks, signature }: WarehouseFinishData) {
    const data = this.likutService.likutWarehouseMove.main;

    console.log(data);

    const formattedDate = translateDateForSQLServer(new Date()).toISOString();
    return {
      table: 'main',
      TeudaNum: '1',
      TeudaType: 56,
      DATAString: JSON.stringify(data),
      // ImageFileName: this.likutMekabelOpenedState.extras.image,
      MekabelId: this.storeService.AgentIdConnected,
      MekabelName: name || this.storeService.UserNameConnected,
      Remark: remarks,
      SignatureString: signature,
      TeudaKabalaDate: formattedDate,
      TeudaStatus: '5',
      // dont have clientId in data
      // Client_Id: clientid,
      Client_Name: data.clientName,
      Currency: '',
      Extra1: '',
      Extra2: '',
      Extra3: '',
      Extra4: '',
      Extra5: '',
      PrintStatus: 0,
      Rate: 0,
      StringNum: '',
      TeudaAgent: this.storeService.AgentIdConnected,
      TeudaCompany: 1,
      TeudaDate: formattedDate,
      TeudaErpErr: '',
      TeudaErpNum: '',
      TotalLines: data.rows.length,
      Warehouse: data.WarehouseID,
      Warehouse2: data.WarehouseID,
      // ID: rowID,
    };
  }
}
