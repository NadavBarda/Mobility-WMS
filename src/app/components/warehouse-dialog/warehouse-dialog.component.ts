import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MekabelWarehouse } from '@interfaces/likut';
import { LikutService } from '@services/likut.service';
import { compress, decompress } from 'lz-string';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs'; // Removed unused RxJS imports
import { StoreService } from '@services/store.service';
import { SQLResponse } from '@interfaces/SQL-interfaces';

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
  loading = false;
  private dialogRef = inject(MatDialogRef<WarehouseDialogComponent>);
  private _likut = inject(LikutService);
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _ss = inject(StoreService);

  form = this._fb.group({
    warehouse: [null as MekabelWarehouse | null, Validators.required],
  });

  // Load initial data from the helper function
  warehouses = this.getCachedWarehouses();

  ngOnInit() {
    void this.fetchWarehouses();
  }

  /**
   * Helper function to safely parse warehouses from localStorage.
   */
  private getCachedWarehouses(): MekabelWarehouse[] {
    const cachedData = localStorage.getItem('LikutMekabelWarehouses');
    if (!cachedData) {
      return [];
    }
    try {
      // Safely parse, as localStorage data can be corrupted
      return JSON.parse(decompress(cachedData)) as MekabelWarehouse[];
    } catch (e) {
      console.error('Failed to parse cached warehouses:', e);
      return []; // Return empty on error
    }
  }

  goToChangeWarehouse() {
    this.closeDialog();
    // Removed commented-out code block
    void this._router.navigate(['/change-warehouse'], {
      queryParams: { warehouse: this.form.value.warehouse },
    });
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

  closeDialog() {
    console.log('closing');
    this.dialogRef.close();
  }
}
