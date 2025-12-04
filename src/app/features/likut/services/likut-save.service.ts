import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  LikutBarcodeScanItem,
  LikutFinishNewRoutesPossibleEndpointsMode,
  LikutSavedScanResult,
  LikutSavedScanResultPayload,
  LikutSaveStatus,
  LikutStatus,
  scanHistoryOriginSource,
} from '@interfaces/likut';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { of, map, catchError } from 'rxjs';
import { v4 } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class LikutSaveService {
  private http = inject(HttpClient);
  private _ss = inject(StoreService);
  private scanService = inject(LikutScanService);
  private hasSaveFeature = true;

  private _likut = inject(LikutService);

  public fetchSavedScans(teudaNum: string) {
    const url = `${this._ss.CustomerInformation.CustServer}/mobil/likut/subscantemp/${teudaNum}`;
    this.http
      .get<LikutSavedScanResultPayload>(url)
      .subscribe({ next: this.processSavedScans, error: (err) => (this.hasSaveFeature = false) });
  }

  public save() {
    if (!this.hasSaveFeature) {
      return of(LikutSaveStatus.notSupported);
    }

    const body = this.buildSavePayload();

    return this.http
      .post(
        `${this._ss.CustomerInformation.CustServer}/mobil/likut/save-task-as-melaket-scans-table`,
        body
      )
      .pipe(
        map(() => LikutSaveStatus.success),
        catchError(() => of(LikutSaveStatus.failed))
      );
  }

  private buildSavePayload() {
    const taskStatus = this._likut.likutOpenedNewRoutesState.task.status;
    const signaturePadMock = { toDataURL: () => '' } as any;
    let body = this._likut.buildLikutFinishWithoutScansPayloadBody(
      { name: '', remarks: '' },
      signaturePadMock,
      taskStatus as LikutStatus
    );
    body = this.scanService.extendLikutFinishBodyWithScanTable(body);
    return body;
  }

  private processSavedScans = ({ recordset }: LikutSavedScanResultPayload) => {
    this.hasSaveFeature = true;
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

  private getOriginalBarcode(productId: string) {
    let originalBarcode =
      this._likut.likutOpenedNewRoutesState.sub.find((p) => p.ProductId === productId)?.Barcode ||
      '';
    if (!originalBarcode) {
      originalBarcode =
        this.scanService.barcodeToProducts$.value.find((p) => p.ProductId === productId)
          ?.IdFromBarcode || '';
    }
    return originalBarcode;
  }

  private mapToValidScans(scansToProductsMap: Map<string, LikutSavedScanResult[]>) {
    const validScansMap = new Map<string, LikutBarcodeScanItem[]>();
    scansToProductsMap.forEach((scans, productId) => {
      const validScans: LikutBarcodeScanItem[] = scans.map((scan) => {
        const originalBarcode = this.getOriginalBarcode(scan.ProductId);

        return {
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
          originalBarcode: originalBarcode,
          needsManualQTY: false,
        };
      });
      validScansMap.set(productId, validScans);
    });
    return validScansMap;
  }
}
