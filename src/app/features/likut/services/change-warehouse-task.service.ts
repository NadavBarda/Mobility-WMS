import { inject, Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';
import { LikutService } from '@services/likut.service';
import { WarehouseSubTask } from '@interfaces/warehouse-move';
import {
  AllProducts,
  NewLikutMekabelDisplay,
  NewWarehouseMoveLikutRow,
} from '@interfaces/SQL-morning-responses';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseTaskService {
  public reset(): void {
    this.subTaskList$.next([]);
    this.isOldTask$.next(false);
  }
  private httpService = inject(HttpService);
  private likutService = inject(LikutService);
  public isOldTask$ = new BehaviorSubject<boolean>(false);

  public subTaskList$ = new BehaviorSubject<NewLikutMekabelDisplay[]>([]);

  public fetchSubTaskList(MoveNum: string): Observable<{ recordset: WarehouseSubTask[] }> {
    this.isOldTask$.next(true);
    return this.httpService.post<{ recordset: WarehouseSubTask[] }>(
      '/mobil/likut/get-all-sub-for-wmove',
      { MoveNum }
    );
  }

  public loadSubTaskList(moveNum: string, allProducts: Record<string, AllProducts>): void {
    this.fetchSubTaskList(moveNum).subscribe((res) => {
      const transformedTasks = this.transformTasksToDisplayItems(res.recordset, allProducts);
      this.subTaskList$.next(transformedTasks);
    });
  }

  public transformTasksToDisplayItems(
    rawProducts: WarehouseSubTask[],
    allProducts: Record<string, AllProducts>
  ): NewLikutMekabelDisplay[] {
    return rawProducts
      .map((rawProduct) => this.mapSingleTaskToDisplay(rawProduct, allProducts))
      .filter((item) => item !== null);
  }

  private mapSingleTaskToDisplay(
    rawProduct: WarehouseSubTask,
    allProducts: Record<string, AllProducts>
  ): NewLikutMekabelDisplay | null {
    const product = allProducts[rawProduct.ProductId];
    if (!product) return null;

    const baseLikut = this.createBaseLikutRow(product);
    const hydratedLikut = this.hydrateLikutWithTaskData(baseLikut, rawProduct);

    return this.createDisplayItem(hydratedLikut);
  }

  private createBaseLikutRow(product: AllProducts): NewWarehouseMoveLikutRow {
    const mainRef = this.likutService.likutWarehouseMove.main;

    return {
      Barcode: product.ItemBarcode,
      ProductId: product.ProductId,
      ProductName: product.Product_Name,
      Price: product.Price,
      MoveNum: mainRef.MoveNum,
      TeudaNum: mainRef.refrenceNumber,
      WarehouseFromID: mainRef.WarehouseID,
      MoveId: '',
      Extra1: '',
      Extra2: '',
      LineNum: 0, // Placeholder, will be overwritten
      TeudaLineNum: 0, // Placeholder, will be overwritten
      TeudaType: 123,
      WarehouseToID: null,
      QTY: 0,
      PackQTY: 0,
      Status: '',
      EiturFrom: '',
      EiturTo: '',
    };
  }

  private hydrateLikutWithTaskData(
    likut: NewWarehouseMoveLikutRow,
    rawProduct: WarehouseSubTask
  ): NewWarehouseMoveLikutRow {
    console.log(rawProduct);

    return {
      ...likut,
      QTY: rawProduct.QTY ?? 0,
      PackQTY: rawProduct.PackQTY ?? 0,
      OrderQty: rawProduct.QTYOrder ?? 0,
      OrderPackQty: rawProduct.PackQTYOrder ?? 0,
      LineNum: rawProduct.LineNum,
      TeudaLineNum: rawProduct.LineNum,
      Status: rawProduct.Status,
      MoveNum: rawProduct.MoveNum,
      EiturFrom: rawProduct.EiturFrom,
      WarehouseToID: rawProduct.WarehouseToID,
      Tokef: rawProduct.Tokef,
    };
  }

  private createDisplayItem(likutRow: NewWarehouseMoveLikutRow): NewLikutMekabelDisplay {
    return {
      opened: false,
      likut: likutRow,
      taskIdentifier: `${likutRow.MoveNum}-${likutRow.LineNum}`,
    };
  }
}
