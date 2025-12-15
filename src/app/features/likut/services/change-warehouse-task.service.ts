import { inject, Injectable } from '@angular/core';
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
  private httpService = inject(HttpService);
  private likutService = inject(LikutService);
  public isOldTask$ = new BehaviorSubject<boolean>(false);

  private _subTaskList$ = new BehaviorSubject<{ recordset: WarehouseSubTask[] }>({
    recordset: [],
  });
  public subTaskList$ = this._subTaskList$.asObservable();

  public getSubTaskList(moveNum: string): Observable<{ recordset: WarehouseSubTask[] }> {
    this.isOldTask$.next(true);
    const body = { MoveNum: moveNum };
    return this.httpService.post<{ recordset: WarehouseSubTask[] }>(
      '/mobil/likut/get-all-sub-for-wmove',
      body
    );
  }

  public loadSubTaskList(moveNum: string): void {
    this.getSubTaskList(moveNum).subscribe((res) => {
      this._subTaskList$.next(res);
    });
  }

  public transformTasksToDisplayItems(
    recordset: WarehouseSubTask[],
    allProducts: Record<string, AllProducts>
  ): NewLikutMekabelDisplay[] {
    return recordset
      .map((task) => this.mapSingleTaskToDisplay(task, allProducts))
      .filter((item): item is NewLikutMekabelDisplay => item !== null);
  }

  private mapSingleTaskToDisplay(
    task: WarehouseSubTask,
    allProducts: Record<string, AllProducts>
  ): NewLikutMekabelDisplay | null {
    const product = allProducts[task.ProductId];
    if (!product) return null;

    const baseLikut = this.createBaseLikutRow(product);
    const hydratedLikut = this.hydrateLikutWithTaskData(baseLikut, task);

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
    task: WarehouseSubTask
  ): NewWarehouseMoveLikutRow {
    const extendedLikut = likut as any;

    extendedLikut.LikutQty = task.QTY;
    extendedLikut.LikutPackQty = task.PackQTY;
    extendedLikut.TeudaQuantity = task.QTYOrder;
    extendedLikut.TeudaPackQuantity = task.PackQTYOrder;
    extendedLikut.LineNum = task.LineNum;
    extendedLikut.TeudaLineNum = task.LineNum;
    extendedLikut.Status = task.Status;

    return extendedLikut;
  }

  private createDisplayItem(likutRow: NewWarehouseMoveLikutRow): NewLikutMekabelDisplay {
    const identifier = this.likutService.getLineIdentifier(likutRow as any);
    console.log(likutRow);

    return {
      opened: true,
      likut: likutRow,
      taskIdentifier: identifier,
    };
  }
}
