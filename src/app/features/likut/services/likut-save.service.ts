import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  LikutBarcodeScanItem,
  LikutFinishNewRoutesPossibleEndpointsMode,
  LikutSavedScanResult,
  LikutSavedScanResultPayload,
  LikutStatus,
  scanHistoryOriginSource,
} from '@interfaces/likut';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { v4 } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class LikutSaveService {
  private http = inject(HttpClient);
  private _ss = inject(StoreService);
  private scanService = inject(LikutScanService);

  private _likut = inject(LikutService);

  public fetchSavedScans(teudaNum: string) {
    const url = `${this._ss.CustomerInformation.CustServer}/mobil/likut/subscantemp/${teudaNum}`;
    this.http
      .get<LikutSavedScanResultPayload>(url)
      .subscribe({ next: this.processSavedScans, error: (err) => console.log(err) });
  }

  public save() {
    const taskStatus = this._likut.likutOpenedNewRoutesState.task.status;
    const signaturePadMock = { toDataURL: () => '' } as any;
    let body = this._likut.buildLikutFinishWithoutScansPayloadBody(
      { name: '', remarks: '' },
      signaturePadMock,
      taskStatus as LikutStatus
    );
    body = this.scanService.extendLikutFinishBodyWithScanTable(body);

    console.log(body);

    return this.http.post(
      `${this._ss.CustomerInformation.CustServer}/mobil/likut/save-task-as-melaket-scans-table`,
      body
    );
  }

  private processSavedScans = ({ recordset }: LikutSavedScanResultPayload) => {
    const scansToProductsMap = new Map<string, LikutSavedScanResult[]>();
    recordset.forEach((scan) => {
      scansToProductsMap.set(scan.ProductId, [
        ...(scansToProductsMap.get(scan.ProductId) || []),
        scan,
      ]);
    });
    const productsScansMap = this.mapToValidScans(scansToProductsMap);
    this.scanService.setSavedScans(productsScansMap);
  };

  private mapToValidScans(scansToProductsMap: Map<string, LikutSavedScanResult[]>) {
    const validScansMap = new Map<string, LikutBarcodeScanItem[]>();
    scansToProductsMap.forEach((scans, productId) => {
      const validScans: LikutBarcodeScanItem[] = scans.map((scan) => ({
        uuid: v4(),
        timestamp: new Date(scan.ScanTime).getTime(),
        rowId: scan.RowId,
        scanNum: scan.ScanNum,
        productId: scan.ProductId,
        teudanum: scan.DocId,
        qty: scan.QTY,
        tokef: scan.Tokef,
        packId: scan.PackID,
        packQty: scan.PackQTY,
        packageSug: scan.PackageSug,
        eitur: scan.Eitur,
        source: scanHistoryOriginSource.mainScreen_BarcodeStream,
        originalBarcode: '',
        needsManualQTY: false,
      }));
      validScansMap.set(productId, validScans);
    });
    return validScansMap;
  }
}
