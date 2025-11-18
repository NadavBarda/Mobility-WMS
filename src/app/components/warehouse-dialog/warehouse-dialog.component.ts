import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog'; // Import MatDialogRef
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { compress, decompress } from 'lz-string';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { StoreService } from '@services/store.service';
import { SQLResponse } from '@interfaces/SQL-interfaces';
import { TextService } from '@services/text.service';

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

  private _likut = inject(LikutService);
  private _fb = inject(FormBuilder);
  private _ss = inject(StoreService);
  private suppliers: any[];

  private dialogRef = inject(MatDialogRef<WarehouseDialogComponent>);

  public textService = inject(TextService);

  form = this._fb.group({
    warehouse: [null as MekabelWarehouse | null, Validators.required],
  });

  warehouses = this.getCachedWarehouses();

  ngOnInit() {
    void this.fetchWarehouses();
    // this.loadClientData();
  }

  // 2. Create the Submit Function
  submit() {
    if (!this.form.valid) return;
    this.dialogRef.close(this.form.value);
  }

  // 3. Create the Cancel Function
  cancel() {
    this.dialogRef.close(null);
  }

  private getCachedWarehouses(): MekabelWarehouse[] {
    const cachedData = localStorage.getItem('LikutMekabelWarehouses');
    if (!cachedData) return [];
    try {
      return JSON.parse(decompress(cachedData)) as MekabelWarehouse[];
    } catch (e) {
      console.error('Failed to parse cached warehouses:', e);
      return [];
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

  // will help to get clientData
  // private loadClientData() {
  //   const clients = localStorage.getItem('AllClients');
  //   if (!clients) {
  //     alert('יש לעדכן נתונים כדי להציג לקוחות');
  //     this.cancel();
  //   }
  //   this.suppliers = JSON.parse(decompress(clients));
  // }
}
