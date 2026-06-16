import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { HttpService } from 'src/app/shared/services/http.service';
import { LikutBarcodeScanItem } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';

@Injectable({
  providedIn: 'root',
})
export class LikutTaskService {
  private readonly http = inject(HttpService);
  private readonly _likut = inject(LikutService);
  private readonly _likutScan = inject(LikutScanService);

  /**
   * Fetches raw scan data from the server.
   */
  public fetchScans(teudaNum: string, lineNum: number): Observable<any> {
    const body = {
      TeudaNum: teudaNum,
      TeudaLineNum: lineNum,
    };
    return this.http.post('/mobil/likut/get-sub-scans', body);
  }

  /**
   * Fetches scans and maps them to standard LikutBarcodeScanItem items.
   */
  public fetchAndProcessScans(
    teudaNum: string,
    lineNum: number
  ): Observable<LikutBarcodeScanItem[]> {
    return this.fetchScans(teudaNum, lineNum).pipe(
      map((res: any) => {
        if (!res?.data) return [];
        return res.data.map((scan: any) => this.mapToScanItem(scan));
      })
    );
  }

  /**
   * Maps raw API data into the strongly-typed LikutBarcodeScanItem structure.
   */
  private mapToScanItem(scan: any): LikutBarcodeScanItem {
    return {
      uuid: scan.uuid || uuidv4(),
      timestamp: new Date(scan.ScanTime).getTime(),
      rowId: String(scan.RowId),
      scanNum: scan.ScanNum,
      productId: scan.ProductId,
      teudanum: scan.DocId,
      qty: scan.QTY,
      tokef: scan.Tokef,
      packId: scan.PackID,
      packQty: scan.PackQTY,
      packageSug: scan.PackageSug,
      eitur: scan.Eitur,
      source: scan.source || 0,
      originalBarcode: this.resolveBarcode(scan.ProductId),
      needsManualQTY: false,
    };
  }

  /**
   * Resolves the barcode based on product ID from active state or fallback scan state.
   */
  private resolveBarcode(productId: any): string {
    // 1. Try finding it in the primary active routes state
    const routeProduct = this._likut.likutOpenedNewRoutesState?.sub?.find(
      (p: any) => p.ProductId === productId
    );
    if (routeProduct?.Barcode) {
      return routeProduct.Barcode;
    }

    // 2. Fall back to finding it in the barcode-to-products stream
    const scanProduct = this._likutScan.barcodeToProducts$.value?.find(
      (p: any) => p.ProductId === productId
    );
    return scanProduct?.IdFromBarcode || '';
  }
}
