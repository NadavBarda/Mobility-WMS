import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { decompress, compress } from 'lz-string';
import { BehaviorSubject, Observable, firstValueFrom, combineLatest } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { autocompleteObjectValidator } from '../../validators/autocomplete-object.validator';
import { SQLResponse } from '@interfaces/SQL-interfaces';

export interface WarehouseTransferResult {
  originWarehouse: MekabelWarehouse;
  destWarehouse: MekabelWarehouse;
}

@Component({
  selector: 'app-warehouse-transfer-popup',
  templateUrl: './warehouse-transfer-popup.component.html',
  styleUrls: ['./warehouse-transfer-popup.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatButtonModule,
  ],
})
export class WarehouseTransferPopupComponent implements OnInit {
  private _fb = inject(FormBuilder);
  private _ss = inject(StoreService);
  private _likut = inject(LikutService);
  private dialogRef = inject(MatDialogRef<WarehouseTransferPopupComponent>);

  form = this._fb.group({
    originWarehouse: [
      null as MekabelWarehouse | null,
      [Validators.required, autocompleteObjectValidator()],
    ],
    destWarehouse: [
      null as MekabelWarehouse | null,
      [Validators.required, autocompleteObjectValidator()],
    ],
  });

  public warehouses: MekabelWarehouse[] = [];
  public warehouses$ = new BehaviorSubject<MekabelWarehouse[]>([]);
  public filteredOriginWarehouses$!: Observable<MekabelWarehouse[]>;
  public filteredDestWarehouses$!: Observable<MekabelWarehouse[]>;

  ngOnInit() {
    this.setupFilters();
    this.getWarehouses();
  }

  setupFilters() {
    this.filteredOriginWarehouses$ = combineLatest([
      this.form.controls.originWarehouse.valueChanges.pipe(startWith('')),
      this.warehouses$,
    ]).pipe(
      map(([value, warehouses]) => {
        const name = typeof value === 'string' ? value : value?.WarehouseName;
        return name ? this._filter(name, warehouses) : warehouses;
      })
    );

    this.filteredDestWarehouses$ = combineLatest([
      this.form.controls.destWarehouse.valueChanges.pipe(startWith('')),
      this.warehouses$,
    ]).pipe(
      map(([value, warehouses]) => {
        const name = typeof value === 'string' ? value : value?.WarehouseName;
        return name ? this._filter(name, warehouses) : warehouses;
      })
    );
  }

  private _filter(name: string, warehouses: MekabelWarehouse[]): MekabelWarehouse[] {
    const filterValue = name.toLowerCase();
    return warehouses.filter((option) => option.WarehouseName.toLowerCase().includes(filterValue));
  }

  private getWarehouses() {
    const cachedData = localStorage.getItem('LikutMekabelWarehouses');
    if (cachedData) {
      try {
        this.warehouses = JSON.parse(decompress(cachedData)) as MekabelWarehouse[];
        this.warehouses$.next(this.warehouses);
      } catch (e) {
        console.error('Failed to parse cached warehouses:', e);
      }
    }

    if (navigator.onLine || !cachedData) {
      void this.fetchWarehouses();
    }
  }

  async fetchWarehouses() {
    try {
      const data$ = this._ss.getLikutMekabelWarehouses();
      const data = (await firstValueFrom(data$)) as SQLResponse<MekabelWarehouse>;
      this.warehouses = data.recordset;
      this.warehouses$.next(this.warehouses);
      localStorage.setItem('LikutMekabelWarehouses', compress(JSON.stringify(data.recordset)));
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  }

  displayWarehouse(warehouse: MekabelWarehouse | null): string {
    return warehouse?.WarehouseName || '';
  }

  submit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
