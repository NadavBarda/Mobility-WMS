import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { compress, decompress } from 'lz-string';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { firstValueFrom, Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { StoreService } from '@services/store.service';
import { SQLResponse } from '@interfaces/SQL-interfaces';
import { TextService } from '@services/text.service';
import { autocompleteObjectValidator } from '../../validators/autocomplete-object.validator';

export interface WarehouseDialogResult {
  warehouse: MekabelWarehouse;
  client: any;
}

@Component({
  selector: 'app-warehouse-dialog',
  templateUrl: './warehouse-dialog.component.html',
  styleUrls: ['./warehouse-dialog.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatButtonModule,
    CommonModule,
  ],
})
export class WarehouseDialogComponent implements OnInit {
  public loading = false;
  filteredWarehouses$: Observable<MekabelWarehouse[]> | undefined;

  private _ss = inject(StoreService);
  private _fb = inject(FormBuilder);
  private _likut = inject(LikutService);
  public textService = inject(TextService);
  private dialogRef = inject(MatDialogRef<WarehouseDialogComponent>);

  form = this._fb.group({
    warehouse: [
      null as MekabelWarehouse | null,
      [Validators.required, autocompleteObjectValidator()],
    ],
  });

  warehouses: MekabelWarehouse[] = [];

  ngOnInit() {
    this.getWarehouses();

    this.filteredWarehouses$ = this.form.controls.warehouse.valueChanges.pipe(
      startWith(''),
      map((value) => {
        const name = typeof value === 'string' ? value : value?.WarehouseName;
        return name ? this._filter(name as string) : this.warehouses.slice();
      })
    );
  }

  private _filter(name: string): MekabelWarehouse[] {
    const filterValue = name.toLowerCase();
    return this.warehouses.filter((option) =>
      option.WarehouseName.toLowerCase().includes(filterValue)
    );
  }

  submit() {
    if (!this.form.valid) return;
    console.log(this.form.value);
    this.dialogRef.close(this.form.value);
  }
  cancel() {
    this.dialogRef.close(null);
  }

  private getWarehouses() {
    const cachedData = localStorage.getItem('LikutMekabelWarehouses');
    if (cachedData) {
      try {
        this.warehouses = JSON.parse(decompress(cachedData)) as MekabelWarehouse[];
        this.form.controls.warehouse.updateValueAndValidity({ onlySelf: true, emitEvent: true });
      } catch (e) {
        console.error('Failed to parse cached warehouses:', e);
      }
    }

    if (navigator.onLine || !cachedData) {
      void this.fetchWarehouses();
    }
  }

  async fetchWarehouses() {
    this.loading = true;
    try {
      const data$ = this._ss.getLikutMekabelWarehouses();
      const data = (await firstValueFrom(data$)) as SQLResponse<MekabelWarehouse>;

      this._likut.likutMekabelWarehouses$.next(data.recordset);
      localStorage.setItem('LikutMekabelWarehouses', compress(JSON.stringify(data.recordset)));
      this.warehouses = data.recordset;
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      this.loading = false;
    }
  }

  displayWarehouse(warehouse: any): string {
    return warehouse && warehouse.WarehouseName ? warehouse.WarehouseName : '';
  }
}
